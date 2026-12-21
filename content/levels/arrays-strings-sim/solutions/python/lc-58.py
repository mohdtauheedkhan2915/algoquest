"""58. Length of Last Word (LeetCode)
Time: O(n) | Space: O(1)
"""
from __future__ import annotations


def solve(s: str) -> int:
    i = len(s) - 1
    while i >= 0 and s[i] == " ":
        i -= 1
    length = 0
    while i >= 0 and s[i] != " ":
        length += 1
        i -= 1
    return length
