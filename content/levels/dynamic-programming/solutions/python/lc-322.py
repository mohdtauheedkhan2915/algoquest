"""322. Coin Change (LeetCode)
Time: O(amount * len(coins)) | Space: O(amount)
"""
from __future__ import annotations


def solve(coins: list[int], amount: int) -> int:
    sentinel = amount + 1
    dp = [sentinel] * (amount + 1)
    dp[0] = 0
    for c in coins:
        for a in range(c, amount + 1):
            cand = dp[a - c] + 1
            if cand < dp[a]:
                dp[a] = cand
    return -1 if dp[amount] == sentinel else dp[amount]
