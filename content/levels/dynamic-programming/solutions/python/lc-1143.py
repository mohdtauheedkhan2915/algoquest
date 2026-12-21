"""1143. Longest Common Subsequence (LeetCode)
Time: O(m * n) | Space: O(m * n)
"""
from __future__ import annotations


def solve(text1: str, text2: str) -> int:
    m, n = len(text1), len(text2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        c1 = text1[i - 1]
        row = dp[i]
        prev_row = dp[i - 1]
        for j in range(1, n + 1):
            if c1 == text2[j - 1]:
                row[j] = prev_row[j - 1] + 1
            else:
                a, b = prev_row[j], row[j - 1]
                row[j] = a if a >= b else b
    return dp[m][n]
