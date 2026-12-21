"""763. Partition Labels (LeetCode)
Time: O(n) | Space: O(1) alphabet
"""
from __future__ import annotations


def solve(s: str) -> list[int]:
    last = {ch: i for i, ch in enumerate(s)}
    parts: list[int] = []
    start = end = 0
    for i, ch in enumerate(s):
        if last[ch] > end:
            end = last[ch]
        if i == end:
            parts.append(end - start + 1)
            start = i + 1
    return parts
