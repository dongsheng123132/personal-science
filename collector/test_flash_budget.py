"""Offline tests, including failed calls and repeated CI attempts."""
import io
import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from urllib.error import HTTPError
from urllib.request import Request

from collector import design, translate, triage
from collector import flash_budget as fb


class FlashBudgetTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.stamp = Path(tmp.name) / "stamp"
        self.wallet = Path(tmp.name) / "wallet"
        clock = patch.object(fb, "window", return_value="2026-12-30")
        self.day = clock.start()
        self.addCleanup(clock.stop)
        env = patch.dict(os.environ, PS_FLASH_WALLET=str(self.wallet))
        env.start()
        self.addCleanup(env.stop)
        self.assertTrue(fb.reserve(self.stamp, self.wallet))
        opener = patch.object(fb, "build_opener")
        self.http = opener.start().return_value.open
        self.addCleanup(opener.stop)

    def request(self, limit=120, model=fb.MODEL, base=fb.BASE):
        body = json.dumps(dict(model=model, max_tokens=limit, messages=[])).encode()
        return fb.send(Request(base + "/chat/completions", data=body), 15, None)

    def test_day_month_and_retry(self):
        self.assertLessEqual(fb.DAILY, 500_000)
        self.assertLessEqual(fb.DAILY * 32, 15_000_000)
        other = self.wallet.with_suffix(".new")
        self.assertFalse(fb.reserve(self.stamp, other))
        self.day.return_value = None
        self.assertFalse(fb.reserve(self.stamp, other))
        self.day.return_value = "2026-12-31"
        self.assertTrue(fb.reserve(self.stamp, other))
        with self.assertRaises(RuntimeError):
            self.request()
        self.http.assert_not_called()

    def test_unapproved_or_unbounded(self):
        for options in (dict(limit=0), dict(limit=2601), dict(model="other"),
                        dict(base="https://example.org")):
            with self.assertRaises((RuntimeError, ValueError)):
                self.request(**options)
        self.http.assert_not_called()

    def test_failure_consumes_budget_without_echo(self):
        self.http.side_effect = HTTPError("url", 403, "private", {}, io.BytesIO(b"private"))
        with self.assertRaisesRegex(RuntimeError, "^Flash HTTP 403 访问被拒绝$"):
            self.request()
        self.assertLess(json.loads(self.wallet.read_text())["left"], fb.DAILY)
        self.http.assert_called_once()

    def test_stop_before_network(self):
        self.wallet.write_text(json.dumps(dict(day=self.day.return_value, left=1)))
        with self.assertRaises(fb.BudgetExhausted):
            self.request()
        self.http.assert_not_called()

    def test_disabled_thinking_and_truncation(self):
        for finish in ["stop", "length"]:
            data = {"choices": [{"finish_reason": finish, "message": {"content": "ok"}}]}
            self.http.return_value = io.BytesIO(json.dumps(data).encode())
            if finish == "stop":
                self.assertEqual(self.request(), data)
            else:
                with self.assertRaises(RuntimeError):
                    self.request()
        self.assertEqual(json.loads(self.http.call_args.args[0].data)["thinking"]["type"], "disabled")

    def test_three_stages_share_one_wallet(self):
        def reply(req, timeout):
            self.assertEqual(req.full_url, fb.BASE + "/chat/completions")
            data = json.loads(req.data)
            self.assertEqual(data["thinking"], {"type": "disabled"})
            payload = {"choices": [{"finish_reason": "stop", "message": {"content": "ok"}}]}
            return io.BytesIO(json.dumps(payload).encode())

        self.http.side_effect = reply
        with patch.dict(os.environ, PS_LLM_BASE=fb.BASE, PS_LLM_MODEL=fb.MODEL,
                        PS_LLM_KEY="fixture", GITHUB_ACTIONS="true"):
            self.assertEqual(triage.call_llm("筛选", "fixture", fb.BASE, fb.MODEL), "ok")
            self.assertEqual(design.call_llm("设计", "fixture", fb.BASE, fb.MODEL), "ok")
            self.assertEqual(translate.llm("翻译"), "ok")
        bodies = [call.args[0].data for call in self.http.call_args_list]
        self.assertEqual([json.loads(b)["max_tokens"] for b in bodies], [2400, 2600, 2200])
        total = sum(2 * (len(b) + 2048) + 8 * json.loads(b)["max_tokens"] for b in bodies)
        self.assertEqual(json.loads(self.wallet.read_text())["left"], fb.DAILY - total)
