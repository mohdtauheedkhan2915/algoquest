"""ABC081B — Shift only (AtCoder)
Time: O(n log M) | Space: O(1)
"""
from __future__ import annotations


def solve(nums: list[int]) -> int:
    best: int | None = None
    for x in nums:
        halves = 0
        while x > 0 and x % 2 == 0:
            x //= 2
            halves += 1
        if best is None or halves < best:
            best = halves
    return 0 if best is None else best


if __name__ == "__main__":
    _ = int(input())
    arr = list(map(int, input().split()))
    print(solve(arr))
