"""853. Car Fleet (LeetCode)
Time: O(n log n) | Space: O(n)
"""
from __future__ import annotations


def solve(target: int, position: list[int], speed: list[int]) -> int:
    cars = sorted(zip(position, speed), reverse=True)
    fleets = 0
    lead_time = 0.0
    for pos, spd in cars:
        arrival = (target - pos) / spd
        if arrival > lead_time:
            fleets += 1
            lead_time = arrival
    return fleets
