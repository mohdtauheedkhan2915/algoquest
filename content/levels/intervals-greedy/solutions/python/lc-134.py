"""134. Gas Station (LeetCode) — Boss Fight
Time: O(n) | Space: O(1)
"""
from __future__ import annotations


def solve(gas: list[int], cost: list[int]) -> int:
    total = 0
    tank = 0
    start = 0
    for i, (g, c) in enumerate(zip(gas, cost)):
        diff = g - c
        total += diff
        tank += diff
        if tank < 0:
            tank = 0
            start = i + 1
    return start if total >= 0 else -1
