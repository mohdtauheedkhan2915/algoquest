"""ABC083B — Some Sums (AtCoder)
Time: O(n log10 n) | Space: O(1)
"""
from __future__ import annotations


def digit_sum(x: int) -> int:
    total = 0
    while x > 0:
        total += x % 10
        x //= 10
    return total


def solve(n: int, a: int, b: int) -> int:
    return sum(i for i in range(1, n + 1) if a <= digit_sum(i) <= b)


if __name__ == "__main__":
    n, a, b = map(int, input().split())
    print(solve(n, a, b))
