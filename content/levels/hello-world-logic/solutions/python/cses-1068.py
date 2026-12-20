"""Weird Algorithm (CSES 1068)
Time: O(steps) | Space: O(steps)
"""
from __future__ import annotations


def solve(n: int) -> list[int]:
    seq = [n]
    while n != 1:
        if n % 2 == 0:
            n //= 2
        else:
            n = 3 * n + 1
        seq.append(n)
    return seq


if __name__ == "__main__":
    print(*solve(int(input().strip())))
