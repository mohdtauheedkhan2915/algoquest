"""Missing Number (CSES 1083) — Boss Fight
Time: O(n) | Space: O(1) auxiliary
"""
from __future__ import annotations
import sys


def solve(n: int, nums: list[int]) -> int:
    expected = n * (n + 1) // 2
    return expected - sum(nums)


if __name__ == "__main__":
    data = list(map(int, sys.stdin.buffer.read().split()))
    print(solve(data[0], data[1:]))
