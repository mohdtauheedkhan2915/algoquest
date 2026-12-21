"""20. Valid Parentheses (LeetCode)
Time: O(n) | Space: O(n)
"""
from __future__ import annotations


def solve(s: str) -> bool:
    pairs = {")": "(", "]": "[", "}": "{"}
    stack: list[str] = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return not stack
