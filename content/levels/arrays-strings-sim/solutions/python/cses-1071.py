"""Number Spiral (CSES 1071)
Time: O(1) per query | Space: O(1)
"""
from __future__ import annotations
import sys


def solve(y: int, x: int) -> int:
    k = max(y, x)
    sq = k * k
    prev_sq = (k - 1) * (k - 1)
    if k % 2 == 0:
        if y == k:
            return sq - x + 1
        return prev_sq + y
    if x == k:
        return sq - y + 1
    return prev_sq + x


if __name__ == "__main__":
    data = list(map(int, sys.stdin.buffer.read().split()))
    t = data[0]
    out = [str(solve(data[1 + 2 * i], data[2 + 2 * i])) for i in range(t)]
    sys.stdout.write("\n".join(out) + "\n")
