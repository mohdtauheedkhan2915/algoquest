"""49. Group Anagrams (LeetCode)
Time: O(N * K) | Space: O(N * K)
"""
from __future__ import annotations
from collections import defaultdict


def solve(strs: list[str]) -> list[list[str]]:
    groups: dict[tuple[int, ...], list[str]] = defaultdict(list)
    for word in strs:
        counts = [0] * 26
        for ch in word:
            counts[ord(ch) - 97] += 1
        groups[tuple(counts)].append(word)
    return list(groups.values())
