#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""collector 可靠性回归测试（零网络依赖）。"""

import io
import json
import os
import pathlib
import sys
import tempfile
import unittest
from unittest import mock

COLLECTOR_DIR = pathlib.Path(__file__).resolve().parent
if str(COLLECTOR_DIR) not in sys.path:
    sys.path.insert(0, str(COLLECTOR_DIR))

import collect  # noqa: E402
import triage  # noqa: E402


class FakeResponse(io.BytesIO):
    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc, tb):
        return False


class CollectorReliabilityTests(unittest.TestCase):
    def test_collect_llm_reason_empty_model_falls_back(self):
        captured = {}

        def fake_urlopen(req, timeout=30):
            captured["body"] = json.loads(req.data.decode("utf-8"))
            payload = {"choices": [{"message": {"content": "适合在家低成本复现"}}]}
            return FakeResponse(json.dumps(payload).encode("utf-8"))

        item = {"title": "Test", "source": "hn", "summary": "summary"}
        env = {"PS_LLM_KEY": "dummy", "PS_LLM_BASE": "", "PS_LLM_MODEL": ""}
        with mock.patch.dict(os.environ, env, clear=False), \
             mock.patch.object(collect.urllib.request, "urlopen", side_effect=fake_urlopen):
            res = collect.llm_reason(item)

        self.assertEqual(res, "适合在家低成本复现")
        self.assertEqual(captured["body"]["model"], "deepseek-chat")

    def test_collect_all_sources_fail_preserves_existing_feed(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            cfg_path = root / "sources.json"
            cfg_path.write_text(json.dumps({"hn": {"enabled": True}}), encoding="utf-8")
            feed_dir = root / "feed"
            inbox_dir = root / "inbox"
            feed_dir.mkdir()
            inbox_dir.mkdir()
            old_feed = '{"date": "2026-12-28", "count": 1, "items": [{"id": "old"}]}\n'
            (feed_dir / "latest.json").write_text(old_feed, encoding="utf-8")
            seen_path = root / "seen.json"
            seen_path.write_text("{}\n", encoding="utf-8")

            with mock.patch.object(collect, "CONFIG_PATH", cfg_path), \
                 mock.patch.object(collect, "FEED_DIR", feed_dir), \
                 mock.patch.object(collect, "INBOX_DIR", inbox_dir), \
                 mock.patch.object(collect, "SEEN_PATH", seen_path), \
                 mock.patch.object(collect, "collect_hn", side_effect=RuntimeError("network down")), \
                 mock.patch.object(sys, "argv", ["collect.py", "--no-llm"]):
                with self.assertRaises(SystemExit) as ctx:
                    collect.main()

            self.assertEqual(ctx.exception.code, 1)
            self.assertEqual((feed_dir / "latest.json").read_text(encoding="utf-8"), old_feed)

    def test_collect_zero_kept_preserves_existing_feed(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            cfg_path = root / "sources.json"
            cfg_path.write_text(json.dumps({"hn": {"enabled": True}}), encoding="utf-8")
            feed_dir = root / "feed"
            inbox_dir = root / "inbox"
            feed_dir.mkdir()
            inbox_dir.mkdir()
            old_feed = '{"date": "2026-12-28", "count": 2, "items": [{"id": "keep"}]}\n'
            (feed_dir / "latest.json").write_text(old_feed, encoding="utf-8")
            seen_path = root / "seen.json"
            seen_path.write_text("{}\n", encoding="utf-8")

            with mock.patch.object(collect, "CONFIG_PATH", cfg_path), \
                 mock.patch.object(collect, "FEED_DIR", feed_dir), \
                 mock.patch.object(collect, "INBOX_DIR", inbox_dir), \
                 mock.patch.object(collect, "SEEN_PATH", seen_path), \
                 mock.patch.object(collect, "collect_hn", return_value=[]), \
                 mock.patch.object(sys, "argv", ["collect.py", "--no-llm"]):
                collect.main()

            self.assertEqual((feed_dir / "latest.json").read_text(encoding="utf-8"), old_feed)

    def test_triage_call_llm_raises_on_length_truncation(self):
        payload = {
            "choices": [{
                "finish_reason": "length",
                "message": {"content": "# 今日候选（半截"},
            }]
        }
        with mock.patch.object(
            triage.urllib.request,
            "urlopen",
            return_value=FakeResponse(json.dumps(payload).encode("utf-8")),
        ):
            with self.assertRaises(RuntimeError) as ctx:
                triage.call_llm("prompt", "dummy", "https://example.com/v1", "deepseek-chat")
        self.assertIn("finish_reason=length", str(ctx.exception))


if __name__ == "__main__":
    unittest.main()
