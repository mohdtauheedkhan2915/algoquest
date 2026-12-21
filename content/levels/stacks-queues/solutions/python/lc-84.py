"""84. Largest Rectangle in Histogram (LeetCode) — Boss Fight
Time: O(n) | Space: O(n)
"""
from __future__ import annotations


def solve(heights: list[int]) -> int:
    stack: list[int] = []
    best = 0
    n = len(heights)
    for i in range(n + 1):
        cur_h = heights[i] if i < n else 0
        while stack and cur_h < heights[stack[-1]]:
            h = heights[stack.pop()]
            width = i if not stack else i - stack[-1] - 1
            area = h * width
            if area > best:
                best = area
        stack.append(i)
    return best
