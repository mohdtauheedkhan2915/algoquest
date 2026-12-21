"""410. Split Array Largest Sum (LeetCode) — Boss Fight
Time: O(n log(sum(nums))) | Space: O(1)
"""
from __future__ import annotations


def solve(nums: list[int], k: int) -> int:
    def can_split(limit: int) -> bool:
        parts = 1
        cur = 0
        for x in nums:
            if cur + x > limit:
                parts += 1
                cur = 0
                if parts > k:
                    return False
            cur += x
        return True

    lo, hi = max(nums), sum(nums)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if can_split(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo
