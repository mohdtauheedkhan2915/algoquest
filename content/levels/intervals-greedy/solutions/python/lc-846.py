"""846. Hand of Straights (LeetCode)
Time: O(n log n) | Space: O(n)
"""
from __future__ import annotations
from collections import Counter


def solve(hand: list[int], groupSize: int) -> bool:
    if len(hand) % groupSize != 0:
        return False
    counts = Counter(hand)
    for card in sorted(counts):
        need = counts[card]
        if need == 0:
            continue
        for step in range(groupSize):
            cur = card + step
            if counts[cur] < need:
                return False
            counts[cur] -= need
    return True
