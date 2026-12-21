"""Nearest Smaller Values (CSES 1645)
Time: O(n) | Space: O(n)
Returns 1-based position of nearest strictly smaller element to the left, or 0.
"""
from __future__ import annotations
import sys


def solve(nums: list[int]) -> list[int]:
    stack: list[tuple[int, int]] = []  # (value, 1-based index)
    out: list[int] = []
    for i, x in enumerate(nums, start=1):
        while stack and stack[-1][0] >= x:
            stack.pop()
        out.append(stack[-1][1] if stack else 0)
        stack.append((x, i))
    return out


if __name__ == "__main__":
    data = list(map(int, sys.stdin.buffer.read().split()))
    print(*solve(data[1:]))
