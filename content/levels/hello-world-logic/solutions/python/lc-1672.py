"""1672. Richest Customer Wealth (LeetCode)
Time: O(m * n) | Space: O(1)
"""
from __future__ import annotations


def solve(accounts: list[list[int]]) -> int:
    return max(sum(row) for row in accounts)
