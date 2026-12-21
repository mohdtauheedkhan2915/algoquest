"""Palindrome Reorder (CSES 1755)
Time: O(n) | Space: O(n)
"""
from __future__ import annotations
from collections import Counter


def solve(s: str) -> str:
    counts = Counter(s)
    middle = ""
    left_parts: list[str] = []
    for ch, cnt in sorted(counts.items()):
        if cnt % 2 == 1:
            if middle:
                return "NO SOLUTION"
            middle = ch
        left_parts.append(ch * (cnt // 2))
    left = "".join(left_parts)
    return left + middle + left[::-1]


if __name__ == "__main__":
    print(solve(input().strip()))
