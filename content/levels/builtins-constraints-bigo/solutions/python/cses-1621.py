"""Distinct Numbers (CSES 1621)
Time: O(n log n) | Space: O(1) extra (anti-hash safe sorting approach)
"""
from __future__ import annotations
import sys


def solve(nums: list[int]) -> int:
    if not nums:
        return 0
    ordered = sorted(nums)
    distinct = 1
    for i in range(1, len(ordered)):
        if ordered[i] != ordered[i - 1]:
            distinct += 1
    return distinct


if __name__ == "__main__":
    data = list(map(int, sys.stdin.buffer.read().split()))
    print(solve(data[1:]))
