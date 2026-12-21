"""ABC085C — Otoshidama (AtCoder)
Time: O(n^2) | Space: O(1)
"""
from __future__ import annotations


def solve(n: int, y: int) -> tuple[int, int, int]:
    for a in range(n + 1):
        rem_n = n - a
        rem_y = y - 10000 * a
        if rem_y < 0:
            break
        for b in range(rem_n + 1):
            c = rem_n - b
            if 5000 * b + 1000 * c == rem_y:
                return (a, b, c)
    return (-1, -1, -1)


if __name__ == "__main__":
    n, y = map(int, input().split())
    print(*solve(n, y))
