"""647. Palindromic Substrings (LeetCode) — Boss Gauntlet
Time: O(n^2) | Space: O(1)
"""
from __future__ import annotations


def solve(s: str) -> int:
    n = len(s)

    def expand(l: int, r: int) -> int:
        cnt = 0
        while l >= 0 and r < n and s[l] == s[r]:
            cnt += 1
            l -= 1
            r += 1
        return cnt

    total = 0
    for i in range(n):
        total += expand(i, i) + expand(i, i + 1)
    return total
