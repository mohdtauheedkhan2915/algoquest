"""ABC085B — Kagami Mochi (AtCoder)
Time: O(n) avg | Space: O(n)
"""
from __future__ import annotations


def solve(diameters: list[int]) -> int:
    return len(set(diameters))


if __name__ == "__main__":
    n = int(input())
    print(solve([int(input()) for _ in range(n)]))
