"""ABC081A — Placing Marbles (AtCoder)
Time: O(len(s)) | Space: O(1)
"""
from __future__ import annotations


def solve(s: str) -> int:
    return s.count("1")


if __name__ == "__main__":
    print(solve(input().strip()))
