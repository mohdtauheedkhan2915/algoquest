"""409. Longest Palindrome (LeetCode)
Time: O(n) | Space: O(1) alphabet
"""
from __future__ import annotations
from collections import Counter


def solve(s: str) -> int:
    length = sum((c // 2) * 2 for c in Counter(s).values())
    return length + 1 if length < len(s) else length
