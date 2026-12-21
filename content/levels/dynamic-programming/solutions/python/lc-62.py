"""62. Unique Paths (LeetCode)
Time: O(m * n) | Space: O(n)
"""
from __future__ import annotations


def solve(m: int, n: int) -> int:
    row = [1] * n
    for _ in range(1, m):
        for c in range(1, n):
            row[c] += row[c - 1]
    return row[-1]
