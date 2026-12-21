"""881. Boats to Save People (LeetCode)
Time: O(n log n) | Space: O(n)
"""
from __future__ import annotations


def solve(people: list[int], limit: int) -> int:
    w = sorted(people)
    l, r = 0, len(w) - 1
    boats = 0
    while l <= r:
        if w[l] + w[r] <= limit:
            l += 1
        r -= 1
        boats += 1
    return boats
