"""Factory Machines (CSES 1620)
Time: O(n log(min(machines) * target)) | Space: O(1)
"""
from __future__ import annotations
import sys


def solve(machines: list[int], target: int) -> int:
    def can_make(time: int) -> bool:
        made = 0
        for t in machines:
            made += time // t
            if made >= target:
                return True
        return False

    lo, hi = 1, min(machines) * target
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if can_make(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo


if __name__ == "__main__":
    data = list(map(int, sys.stdin.buffer.read().split()))
    n, target = data[0], data[1]
    print(solve(data[2 : 2 + n], target))
