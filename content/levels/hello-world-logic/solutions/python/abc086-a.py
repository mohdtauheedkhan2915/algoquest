"""ABC086A — Product (AtCoder)
Time: O(1) | Space: O(1)
"""
from __future__ import annotations


def solve(a: int, b: int) -> str:
    return "Even" if (a % 2 == 0 or b % 2 == 0) else "Odd"


if __name__ == "__main__":
    a, b = map(int, input().split())
    print(solve(a, b))
