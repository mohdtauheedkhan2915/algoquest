"""179. Largest Number (LeetCode) — Boss Fight
Time: O(n log n * k) | Space: O(n * k)
"""
from __future__ import annotations
from functools import cmp_to_key


def solve(nums: list[int]) -> str:
    parts = [str(x) for x in nums]

    def cmp(a: str, b: str) -> int:
        if a + b > b + a:
            return -1
        if a + b < b + a:
            return 1
        return 0

    parts.sort(key=cmp_to_key(cmp))
    if parts[0] == "0":
        return "0"
    return "".join(parts)
