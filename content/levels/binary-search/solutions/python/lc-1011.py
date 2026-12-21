"""1011. Capacity To Ship Packages Within D Days (LeetCode)
Time: O(n log(sum(weights))) | Space: O(1)
"""
from __future__ import annotations


def solve(weights: list[int], days: int) -> int:
    def can_ship(cap: int) -> bool:
        used = 1
        cur = 0
        for w in weights:
            if cur + w > cap:
                used += 1
                cur = 0
                if used > days:
                    return False
            cur += w
        return True

    lo, hi = max(weights), sum(weights)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if can_ship(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo
