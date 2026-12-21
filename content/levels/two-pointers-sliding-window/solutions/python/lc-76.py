"""76. Minimum Window Substring (LeetCode) — Boss Fight
Time: O(|s| + |t|) | Space: O(|s| + |t|)
"""
from __future__ import annotations
from collections import Counter


def solve(s: str, t: str) -> str:
    if not s or not t or len(t) > len(s):
        return ""
    need = Counter(t)
    required = len(need)
    window: dict[str, int] = {}
    formed = 0
    left = 0
    best_len = len(s) + 1
    best_l = 0

    for right, ch in enumerate(s):
        window[ch] = window.get(ch, 0) + 1
        if ch in need and window[ch] == need[ch]:
            formed += 1

        while formed == required:
            cur_len = right - left + 1
            if cur_len < best_len:
                best_len = cur_len
                best_l = left
            drop = s[left]
            window[drop] -= 1
            if drop in need and window[drop] < need[drop]:
                formed -= 1
            left += 1

    return "" if best_len > len(s) else s[best_l : best_l + best_len]
