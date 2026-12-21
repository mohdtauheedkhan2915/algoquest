"""ABC049C — Daydream (AtCoder)
Time: O(n) | Space: O(1)
"""
from __future__ import annotations

WORDS = ("dream", "dreamer", "erase", "eraser")


def solve(s: str) -> bool:
    end = len(s)
    while end > 0:
        matched = False
        for word in WORDS:
            if s.endswith(word, 0, end):
                end -= len(word)
                matched = True
                break
        if not matched:
            return False
    return True


if __name__ == "__main__":
    print("YES" if solve(input().strip()) else "NO")
