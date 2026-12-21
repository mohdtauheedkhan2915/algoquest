"""139. Word Break (LeetCode) — Boss Gauntlet
Time: O(n * L^2) | Space: O(n)
"""
from __future__ import annotations


def solve(s: str, wordDict: list[str]) -> bool:
    word_set = set(wordDict)
    if not word_set:
        return False
    n = len(s)
    lengths = {len(w) for w in word_set}
    dp = [False] * (n + 1)
    dp[0] = True

    for i in range(n):
        if not dp[i]:
            continue
        for ln in lengths:
            j = i + ln
            if j <= n and not dp[j] and s[i:j] in word_set:
                dp[j] = True
    return dp[n]
