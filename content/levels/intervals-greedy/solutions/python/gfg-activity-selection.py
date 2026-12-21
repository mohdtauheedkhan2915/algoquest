"""Activity Selection (GeeksforGeeks)
Time: O(n log n) | Space: O(n)
"""
from __future__ import annotations


def solve(start: list[int], finish: list[int]) -> int:
    if not start:
        return 0
    ordered = sorted(zip(finish, start))
    kept = 0
    last_finish = -1
    for f, s in ordered:
        if s > last_finish:
            kept += 1
            last_finish = f
    return kept
