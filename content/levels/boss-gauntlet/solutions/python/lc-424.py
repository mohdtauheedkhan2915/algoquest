"""424. Longest Repeating Character Replacement (LeetCode) — Boss Gauntlet
Time: O(n) | Space: O(1)
"""
from __future__ import annotations


def solve(s: str, k: int) -> int:
    counts = [0] * 26
    base = ord("A")
    left = 0
    max_freq = 0
    best = 0

    for right, ch in enumerate(s):
        idx = ord(ch) - base
        counts[idx] += 1
        if counts[idx] > max_freq:
            max_freq = counts[idx]
        while (right - left + 1) - max_freq > k:
            counts[ord(s[left]) - base] -= 1
            left += 1
        if right - left + 1 > best:
            best = right - left + 1
    return best
