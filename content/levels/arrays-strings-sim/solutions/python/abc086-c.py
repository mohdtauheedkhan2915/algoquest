"""ABC086C — Traveling (AtCoder) — Boss Fight
Time: O(n) | Space: O(1)
"""
from __future__ import annotations


def solve(plans: list[tuple[int, int, int]]) -> bool:
    pt = px = py = 0
    for t, x, y in plans:
        dt = t - pt
        dist = abs(x - px) + abs(y - py)
        if dist > dt or (dt - dist) % 2 != 0:
            return False
        pt, px, py = t, x, y
    return True


if __name__ == "__main__":
    n = int(input())
    rows = [tuple(map(int, input().split())) for _ in range(n)]
    print("Yes" if solve(rows) else "No")
