"""2469. Convert the Temperature (LeetCode)
Time: O(1) | Space: O(1)
"""
from __future__ import annotations


def solve(celsius: float) -> list[float]:
    return [celsius + 273.15, celsius * 1.8 + 32.0]
