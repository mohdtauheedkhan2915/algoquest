"""875. Koko Eating Bananas (LeetCode)
Time: O(n log(max(piles))) | Space: O(1)
"""
from __future__ import annotations


def solve(piles: list[int], h: int) -> int:
    def can_finish(speed: int) -> bool:
        hours = 0
        for p in piles:
            hours += (p + speed - 1) // speed
            if hours > h:
                return False
        return True

    lo, hi = 1, max(piles)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if can_finish(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo
