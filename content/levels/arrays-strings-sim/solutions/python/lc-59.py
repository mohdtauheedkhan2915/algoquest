"""59. Spiral Matrix II (LeetCode)
Time: O(n^2) | Space: O(n^2)
"""
from __future__ import annotations


def solve(n: int) -> list[list[int]]:
    grid = [[0] * n for _ in range(n)]
    top, bottom, left, right = 0, n - 1, 0, n - 1
    val = 1

    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            grid[top][c] = val
            val += 1
        top += 1

        for r in range(top, bottom + 1):
            grid[r][right] = val
            val += 1
        right -= 1

        if top <= bottom:
            for c in range(right, left - 1, -1):
                grid[bottom][c] = val
                val += 1
            bottom -= 1

        if left <= right:
            for r in range(bottom, top - 1, -1):
                grid[r][left] = val
                val += 1
            left += 1

    return grid
