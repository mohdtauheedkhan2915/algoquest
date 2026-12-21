"""Ferris Wheel (CSES 1090)
Time: O(n log n) | Space: O(n) for sorted copy
"""
from __future__ import annotations
import sys


def solve(weights: list[int], limit: int) -> int:
    w = sorted(weights)
    l, r = 0, len(w) - 1
    gondolas = 0
    while l <= r:
        if l < r and w[l] + w[r] <= limit:
            l += 1
        r -= 1
        gondolas += 1
    return gondolas


if __name__ == "__main__":
    data = list(map(int, sys.stdin.buffer.read().split()))
    n, x = data[0], data[1]
    print(solve(data[2 : 2 + n], x))
