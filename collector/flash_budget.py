"""Reserve one daily Flash allowance before inference. No refunds on failure."""
import json
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import HTTPRedirectHandler, build_opener

BASE = "https://api.deepseek.com"
MODEL = "deepseek-flash"
# Micro-CNY. 08:00 billing reset can span 32 calendar dates (14.72 CNY).
DAILY = 460_000
STAMP = Path(__file__).with_name("flash-day.txt")
CST = timezone(timedelta(hours=8))


def window():
    now = datetime.now(CST)
    # Keep a margin at midnight. Project billing resets at 08:00 on the 1st.
    if now.hour == 23:
        return None
    return now.date().isoformat()


def reserve(stamp, wallet):
    day = window()
    if not day or (stamp.exists() and stamp.read_text().strip() >= day):
        return False
    stamp.write_text(day + "\n")
    with wallet.open("x") as f:
        json.dump({"day": day, "left": DAILY}, f)
    return True


class BudgetExhausted(RuntimeError):
    pass


def debit(wallet, body):
    # One sequential workflow. Use UTF-8 bytes as an upper bound on text
    # tokens plus 2048 for chat framing. Peak uncached prices (2026-12-30):
    # https://api-docs.deepseek.com/zh-cn/quick_start/pricing
    state = json.loads(wallet.read_text())
    if not state["day"] or state["day"] != window():
        raise RuntimeError("AI 预算日期失效")
    data = json.loads(body)
    limit = data["max_tokens"]
    if type(limit) is not int or not 0 < limit <= 2600:
        raise ValueError("无效输出上限")
    cost = 2 * (len(body) + 2048) + 8 * limit
    if not cost <= state["left"] <= DAILY:
        raise BudgetExhausted("AI 日预算不足，停止调用")
    state["left"] -= cost
    wallet.write_text(json.dumps(state))
    print(f'AI 预扣 {cost} 微元，今日剩余 {state["left"]} 微元')


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def send(req, timeout, fallback):
    if not os.getenv("PS_FLASH_WALLET") and not os.getenv("GITHUB_ACTIONS"):
        with fallback(req, timeout=timeout) as response:
            return json.load(response)
    data = json.loads(req.data)
    if req.full_url != BASE + "/chat/completions" or data["model"] != MODEL:
        raise RuntimeError("未批准的 AI 服务或模型")
    data["thinking"] = {"type": "disabled"}
    req.data = json.dumps(data, ensure_ascii=False).encode()
    debit(Path(os.environ["PS_FLASH_WALLET"]), req.data)
    try:
        with build_opener(NoRedirect).open(req, timeout=timeout) as response:
            result = json.load(response)
    except HTTPError as exc:
        # Never log a supplied response, prompt, URL or authorization header.
        hint = {401: "鉴权失败", 402: "余额不足", 403: "访问被拒绝",
                429: "限流"}.get(exc.code, "服务异常")
        raise RuntimeError(f"Flash HTTP {exc.code} {hint}") from None
    choice = result["choices"][0]
    if choice.get("finish_reason") != "stop" or not choice["message"]["content"].strip():
        raise RuntimeError("Flash 未正常完成或返回空内容")
    return result


if __name__ == "__main__":
    if reserve(STAMP, Path(os.environ["PS_FLASH_WALLET"])):
        print("reserved")
    else:
        print("skip")
