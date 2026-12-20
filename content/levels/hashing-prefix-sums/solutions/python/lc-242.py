"""242. Valid Anagram (LeetCode)
Time: O(n) | Space: O(sigma)
"""
from __future__ import annotations
from collections import Counter


def solve(s: str, t: str) -> bool:
    if len(s) != len(t):
        return False
    return Counter(s) == Counter(t)
