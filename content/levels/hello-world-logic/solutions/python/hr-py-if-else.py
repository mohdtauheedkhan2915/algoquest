"""Python If-Else (HackerRank)
Time: O(1) | Space: O(1)
"""
from __future__ import annotations


def solve(n: int) -> str:
    if n % 2 == 1 or 6 <= n <= 20:
        return "Weird"
    return "Not Weird"


if __name__ == "__main__":
    print(solve(int(input().strip())))
