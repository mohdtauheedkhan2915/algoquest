"""9. Palindrome Number (LeetCode) — Boss Fight
Time: O(log10 n) | Space: O(1)
"""
from __future__ import annotations


def solve(x: int) -> bool:
    if x < 0 or (x % 10 == 0 and x != 0):
        return False
    rev = 0
    while x > rev:
        x, d = divmod(x, 10)
        rev = rev * 10 + d
    return x == rev or x == rev // 10
