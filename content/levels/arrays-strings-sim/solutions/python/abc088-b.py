"""ABC088B — Card Game for Two (AtCoder)
Time: O(n log n) | Space: O(1) extra (copying to avoid caller mutation)
"""
from __future__ import annotations


def solve(cards: list[int]) -> int:
    ordered = sorted(cards, reverse=True)
    diff = 0
    for i, val in enumerate(ordered):
        if i % 2 == 0:
            diff += val
        else:
            diff -= val
    return diff


if __name__ == "__main__":
    _ = int(input())
    print(solve(list(map(int, input().split()))))
