"""Increasing Subsequence (CSES 1145)
Time: O(n log n) | Space: O(n)
"""
from __future__ import annotations
from bisect import bisect_left
import sys


def solve(nums: list[int]) -> int:
    tails: list[int] = []
    for x in nums:
        idx = bisect_left(tails, x)
        if idx == len(tails):
            tails.append(x)
        else:
            tails[idx] = x
    return len(tails)


if __name__ == "__main__":
    data = list(map(int, sys.stdin.buffer.read().split()))
    print(solve(data[1:]))
