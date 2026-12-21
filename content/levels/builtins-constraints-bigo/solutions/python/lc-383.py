"""383. Ransom Note (LeetCode)
Time: O(n + m) | Space: O(1) alphabet
"""
from __future__ import annotations
from collections import Counter


def solve(ransomNote: str, magazine: str) -> bool:
    if len(ransomNote) > len(magazine):
        return False
    return not (Counter(ransomNote) - Counter(magazine))
