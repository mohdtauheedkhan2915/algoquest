"""Array Division (CSES 1085) — Boss Fight
Time: O(n log(sum(nums))) | Space: O(1)
"""
from __future__ import annotations
import sys


def solve(nums: list[int], k: int) -> int:
    def can_split(limit: int) -> bool:
        parts = 1
        cur = 0
        for x in nums:
            if cur + x > limit:
                parts += 1
                cur = x
                if parts > k:
                    return False
            else:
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


if __name__ == "__main__":
    data = list(map(int, sys.stdin.buffer.read().split()))
    n, k = data[0], data[1]
    print(solve(data[2 : 2 + n], k))
