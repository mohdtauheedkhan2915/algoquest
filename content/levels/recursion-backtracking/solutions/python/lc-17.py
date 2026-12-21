"""17. Letter Combinations of a Phone Number (LeetCode)
Time: O(n * 4^n) | Space: O(n)
"""
from __future__ import annotations

KEYPAD = {
    "2": "abc", "3": "def", "4": "ghi", "5": "jkl",
    "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz",
}


def solve(digits: str) -> list[str]:
    if not digits:
        return []
    ans: list[str] = []
    path: list[str] = []

    def dfs(idx: int) -> None:
        if idx == len(digits):
            ans.append("".join(path))
            return
        for ch in KEYPAD[digits[idx]]:
            path.append(ch)
            dfs(idx + 1)
            path.pop()

    dfs(0)
    return ans
