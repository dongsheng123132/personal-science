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
import promote  # noqa: E402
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

    def test_collect_fetch_all_network_errors_aborts_without_overwriting(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            cfg_path = root / "sources.json"
            cfg_path.write_text(
                json.dumps({"hn": {"enabled": True, "queries": ["diy"], "min_points": 10}}),
                encoding="utf-8",
            )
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
                 mock.patch.object(collect.time, "sleep", return_value=None), \
                 mock.patch.object(collect.urllib.request, "urlopen", side_effect=OSError("timeout")), \
                 mock.patch.object(sys, "argv", ["collect.py", "--no-llm"]):
                with self.assertRaises(SystemExit) as ctx:
                    collect.main()

            self.assertEqual(ctx.exception.code, 1)
            self.assertEqual((feed_dir / "latest.json").read_text(encoding="utf-8"), old_feed)

    def test_collect_wide_present_but_all_filtered_preserves_feed_and_prefilter(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            cfg_path = root / "sources.json"
            cfg_path.write_text(json.dumps({"hn": {"enabled": True}}), encoding="utf-8")
            feed_dir = root / "feed"
            inbox_dir = root / "inbox"
            feed_dir.mkdir()
            inbox_dir.mkdir()
            old_js = "// old js\nwindow.PS_FEED = {};\n"
            old_pre = "# old prefilter\n"
            (feed_dir / "latest.js").write_text(old_js, encoding="utf-8")
            (inbox_dir / "prefilter.md").write_text(old_pre, encoding="utf-8")
            seen_path = root / "seen.json"
            seen_path.write_text("{}\n", encoding="utf-8")

            unmatched = [{
                "id": "hn-1",
                "title": "Unrelated topic without keywords",
                "url": "https://example.com/1",
                "source": "hn",
                "summary": "nothing matches",
                "published": "2026-12-29",
                "meta": {"points": 10},
            }]
            with mock.patch.object(collect, "CONFIG_PATH", cfg_path), \
                 mock.patch.object(collect, "FEED_DIR", feed_dir), \
                 mock.patch.object(collect, "INBOX_DIR", inbox_dir), \
                 mock.patch.object(collect, "SEEN_PATH", seen_path), \
                 mock.patch.object(collect, "collect_hn", return_value=unmatched), \
                 mock.patch.object(sys, "argv", ["collect.py", "--no-llm"]):
                collect.main()

            # raw.json 写入本轮新增，但历史 latest.js / prefilter.md 均被保留
            raw_data = json.loads((inbox_dir / "raw.json").read_text(encoding="utf-8"))
            self.assertEqual(raw_data["count"], 1)
            self.assertEqual((feed_dir / "latest.js").read_text(encoding="utf-8"), old_js)
            self.assertEqual((inbox_dir / "prefilter.md").read_text(encoding="utf-8"), old_pre)

    @mock.patch.dict(os.environ, {"PS_FLASH_WALLET": "", "GITHUB_ACTIONS": ""})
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

    def test_promote_push_to_main_rewrites_files_on_retry(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            push_attempts = {"n": 0}
            seen_exists = []

            def fake_run(cmd, check=True):
                if cmd[:2] == ["git", "checkout"]:
                    target = root / "reviews" / "demo.json"
                    if target.exists():
                        target.unlink()
                    return 0, ""
                if cmd[:2] == ["git", "add"]:
                    seen_exists.append((root / "reviews" / "demo.json").exists())
                    return 0, ""
                if cmd[:2] == ["git", "commit"]:
                    return 0, ""
                if cmd[:2] == ["git", "push"]:
                    push_attempts["n"] += 1
                    return (0, "") if push_attempts["n"] == 2 else (1, "rejected")
                return 0, ""

            with mock.patch.object(promote, "BASE", root), \
                 mock.patch.object(promote.time, "sleep", return_value=None), \
                 mock.patch.object(promote, "run", side_effect=fake_run):
                ok = promote.push_to_main(
                    ["reviews/demo.json"],
                    "review: demo",
                    contents={"reviews/demo.json": '{"status": "published"}\n'},
                )

            self.assertTrue(ok)
            self.assertEqual(seen_exists, [True, True])
            self.assertEqual(push_attempts["n"], 2)

    def test_promote_write_review_returns_push_status(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            draft_path = root / "inbox" / "designs" / "demo.md"
            draft_path.parent.mkdir(parents=True)
            draft_path.write_text("# demo\n", encoding="utf-8")

            with mock.patch.object(promote, "BASE", root), \
                 mock.patch.object(promote, "REVIEWS_DIR", root / "reviews"), \
                 mock.patch.object(promote, "push_to_main", return_value=False):
                rel, pushed = promote.write_review(
                    "demo",
                    {"path": draft_path, "title": "Demo", "quote": "q"},
                    [],
                    {"score": 9, "name_zh": "演示"},
                    {"risk_level": "low", "verdict": "approve"},
                    "published",
                    "https://github.com/org/repo/pull/1",
                )

            self.assertEqual(rel, "reviews/demo.json")
            self.assertFalse(pushed)


if __name__ == "__main__":
    unittest.main()
