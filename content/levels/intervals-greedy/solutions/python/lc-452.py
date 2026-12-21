"""452. Minimum Number of Arrows to Burst Balloons (LeetCode)
Time: O(n log n) | Space: O(1) extra
"""
from __future__ import annotations


def solve(points: list[list[int]]) -> int:
    if not points:
        return 0
    ordered = sorted((e, s) for s, e in points)
    arrows = 1
    arrow_x = ordered[0][0]
    for e, s in ordered[1:]:
        if s > arrow_x:
            arrows += 1
            arrow_x = e
    return arrows
