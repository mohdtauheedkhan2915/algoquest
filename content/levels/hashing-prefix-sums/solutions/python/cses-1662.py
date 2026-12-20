"""Subarray Divisibility (CSES 1662)
Time: O(n) | Space: O(n)
"""
from __future__ import annotations
import sys


def solve(nums: list[int]) -> int:
    n = len(nums)
    if n == 0:
        return 0
    freq = [0] * n
    freq[0] = 1
    prefix_mod = 0
    ans = 0
    for x in nums:
        # In Python, % with positive n is always in [0, n - 1]
        prefix_mod = (prefix_mod + x) % n
        ans += freq[prefix_mod]
        freq[prefix_mod] += 1
    return ans


if __name__ == "__main__":
    data = list(map(int, sys.stdin.buffer.read().split()))
    n = data[0]
    print(solve(data[1 : 1 + n]))
