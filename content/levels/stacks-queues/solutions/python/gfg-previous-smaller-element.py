"""Previous Smaller Element (GeeksforGeeks)
Time: O(n) | Space: O(n)
"""
from __future__ import annotations


def solve(arr: list[int]) -> list[int]:
    stack: list[int] = []
    out: list[int] = []
    for x in arr:
        while stack and stack[-1] >= x:
            stack.pop()
        out.append(stack[-1] if stack else -1)
        stack.append(x)
    return out
