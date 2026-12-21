"""Repetitions (CSES 1069)
Time: O(n) | Space: O(1)
"""
from __future__ import annotations
import sys


def solve(s: str) -> int:
    if not s:
        return 0
    best = cur = 1
    for i in range(1, len(s)):
        if s[i] == s[i - 1]:
            cur += 1
            if cur > best:
                best = cur
        else:
            cur = 1
    return best


if __name__ == "__main__":
    print(solve(sys.stdin.readline().strip()))
