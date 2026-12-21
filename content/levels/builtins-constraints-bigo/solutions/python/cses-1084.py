"""Apartments (CSES 1084)
Time: O(n log n + m log m) | Space: O(n + m) for non-mutating sorted copies
"""
from __future__ import annotations
import sys


def solve(applicants: list[int], apartments: list[int], k: int) -> int:
    a = sorted(applicants)
    b = sorted(apartments)
    i = j = matched = 0
    while i < len(a) and j < len(b):
        if b[j] < a[i] - k:
            j += 1
        elif b[j] > a[i] + k:
            i += 1
        else:
            matched += 1
            i += 1
            j += 1
    return matched


if __name__ == "__main__":
    data = list(map(int, sys.stdin.buffer.read().split()))
    n, m, k = data[0], data[1], data[2]
    print(solve(data[3 : 3 + n], data[3 + n : 3 + n + m], k))
