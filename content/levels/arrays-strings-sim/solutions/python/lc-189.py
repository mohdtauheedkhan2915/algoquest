"""189. Rotate Array (LeetCode) — Boss Fight
Time: O(n) | Space: O(1)
"""
from __future__ import annotations


def solve(nums: list[int], k: int) -> list[int]:
    n = len(nums)
    if n == 0:
        return nums
    k %= n
    if k == 0:
        return nums

    def rev(l: int, r: int) -> None:
        while l < r:
            nums[l], nums[r] = nums[r], nums[l]
            l += 1
            r -= 1

    rev(0, n - 1)
    rev(0, k - 1)
    rev(k, n - 1)
    return nums
