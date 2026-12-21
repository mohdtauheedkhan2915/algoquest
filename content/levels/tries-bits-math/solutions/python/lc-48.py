"""48. Rotate Image (LeetCode)
Time: O(n^2) | Space: O(1) extra
"""
from __future__ import annotations


def solve(matrix: list[list[int]]) -> list[list[int]]:
    n = len(matrix)
    matrix.reverse()
    for r in range(n):
        for c in range(r + 1, n):
            matrix[r][c], matrix[c][r] = matrix[c][r], matrix[r][c]
    return matrix
