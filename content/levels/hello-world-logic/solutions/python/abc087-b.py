"""ABC087B — Coins (AtCoder)
Time: O(a * b) | Space: O(1)
"""
from __future__ import annotations


def solve(a: int, b: int, c: int, target: int) -> int:
    ways = 0
    for i in range(a + 1):
        rem_after_500 = target - 500 * i
        if rem_after_500 < 0:
            break
        for j in range(b + 1):
            rem = rem_after_500 - 100 * j
            if rem < 0:
                break
            if rem % 50 == 0 and rem // 50 <= c:
                ways += 1
    return ways


if __name__ == "__main__":
    a = int(input())
    b = int(input())
    c = int(input())
    x = int(input())
    print(solve(a, b, c, x))
