"""91. Decode Ways (LeetCode) — Boss Gauntlet
Time: O(n) | Space: O(1)
"""
from __future__ import annotations


def solve(s: str) -> int:
    if not s or s[0] == "0":
        return 0
    prev2, prev1 = 1, 1
    for i in range(1, len(s)):
        cur = 0
        if s[i] != "0":
            cur += prev1
        two = int(s[i - 1 : i + 1])
        if 10 <= two <= 26:
            cur += prev2
        if cur == 0:
            return 0
        prev2, prev1 = prev1, cur
    return prev1
