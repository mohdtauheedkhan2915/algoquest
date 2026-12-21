"""121. Best Time to Buy and Sell Stock (LeetCode)
Time: O(n) | Space: O(1)
"""
from __future__ import annotations


def solve(prices: list[int]) -> int:
    if not prices:
        return 0
    min_price = prices[0]
    best = 0
    for price in prices[1:]:
        if price < min_price:
            min_price = price
        else:
            profit = price - min_price
            if profit > best:
                best = profit
    return best
