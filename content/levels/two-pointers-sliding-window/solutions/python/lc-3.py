"""3. Longest Substring Without Repeating Characters (LeetCode)
Time: O(n) | Space: O(sigma)
"""
from __future__ import annotations


def solve(s: str) -> int:
    last_seen: dict[str, int] = {}
    left = best = 0
    for right, ch in enumerate(s):
        prev = last_seen.get(ch)
        if prev is not None and prev >= left:
            left = prev + 1
        last_seen[ch] = right
        length = right - left + 1
        if length > best:
            best = length
    return best
