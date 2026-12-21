"""435. Non-overlapping Intervals (LeetCode)
Time: O(n log n) | Space: O(1) extra
"""
from __future__ import annotations


def solve(intervals: list[list[int]]) -> int:
    if not intervals:
        return 0
    ordered = sorted((e, s) for s, e in intervals)
    removed = 0
    prev_end = ordered[0][0]
    for e, s in ordered[1:]:
        if s < prev_end:
            removed += 1
        else:
            prev_end = e
    return removed
