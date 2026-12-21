"""438. Find All Anagrams in a String (LeetCode) — Boss Gauntlet
Time: O(n) | Space: O(1)
"""
from __future__ import annotations


def solve(s: str, p: str) -> list[int]:
    n, m = len(s), len(p)
    if m > n:
        return []
    base = ord("a")
    need = [0] * 26
    win = [0] * 26
    for ch in p:
        need[ord(ch) - base] += 1
    for i in range(m):
        win[ord(s[i]) - base] += 1

    out: list[int] = []
    if win == need:
        out.append(0)
    for i in range(m, n):
        win[ord(s[i]) - base] += 1
        win[ord(s[i - m]) - base] -= 1
        if win == need:
            out.append(i - m + 1)
    return out
