"""Loops (HackerRank)
Time: O(n) | Space: O(n) for returned list (O(1) when printed directly)
"""
from __future__ import annotations


def solve(n: int) -> list[int]:
    return [i * i for i in range(n)]


if __name__ == "__main__":
    for val in solve(int(input().strip())):
        print(val)
