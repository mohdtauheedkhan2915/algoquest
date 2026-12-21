"""131. Palindrome Partitioning (LeetCode)
Time: O(n * 2^n) | Space: O(n)
"""
from __future__ import annotations


def solve(s: str) -> list[list[str]]:
    ans: list[list[str]] = []
    path: list[str] = []
    n = len(s)

    def is_pal(l: int, r: int) -> bool:
        while l < r:
            if s[l] != s[r]:
                return False
            l += 1
            r -= 1
        return True

    def dfs(start: int) -> None:
        if start == n:
            ans.append(path.copy())
            return
        for end in range(start, n):
            if is_pal(start, end):
                path.append(s[start : end + 1])
                dfs(end + 1)
                path.pop()

    dfs(0)
    return ans
