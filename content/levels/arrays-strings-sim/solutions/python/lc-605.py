"""605. Can Place Flowers (LeetCode)
Time: O(n) | Space: O(n)
"""
from __future__ import annotations


def solve(flowerbed: list[int], n: int) -> bool:
    if n <= 0:
        return True
    bed = flowerbed[:]
    m = len(bed)
    for i in range(m):
        if (
            bed[i] == 0
            and (i == 0 or bed[i - 1] == 0)
            and (i == m - 1 or bed[i + 1] == 0)
        ):
            bed[i] = 1
            n -= 1
            if n == 0:
                return True
    return False
