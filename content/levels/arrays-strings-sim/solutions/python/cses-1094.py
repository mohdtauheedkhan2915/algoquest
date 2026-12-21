"""Increasing Array (CSES 1094)
Time: O(n) | Space: O(1)
"""
from __future__ import annotations
import sys


def solve(nums: list[int]) -> int:
    if not nums:
        return 0
    moves = 0
    prev = nums[0]
    for x in nums[1:]:
        if x < prev:
            moves += prev - x
        else:
            prev = x
    return moves


if __name__ == "__main__":
    data = list(map(int, sys.stdin.buffer.read().split()))
    print(solve(data[1:]))
