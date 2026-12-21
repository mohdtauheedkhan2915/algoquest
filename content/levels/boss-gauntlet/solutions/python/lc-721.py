"""721. Accounts Merge (LeetCode) — Boss Gauntlet Capstone
Time: O(E log E) | Space: O(E)
"""
from __future__ import annotations
from collections import defaultdict


def solve(accounts: list[list[str]]) -> list[list[str]]:
    n = len(accounts)
    parent = list(range(n))
    rank = [0] * n

    def find(x: int) -> int:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a: int, b: int) -> None:
        ra, rb = find(a), find(b)
        if ra == rb:
            return
        if rank[ra] < rank[rb]:
            ra, rb = rb, ra
        parent[rb] = ra
        if rank[ra] == rank[rb]:
            rank[ra] += 1

    email_owner: dict[str, int] = {}
    for i, acc in enumerate(accounts):
        for email in acc[1:]:
            prev = email_owner.get(email)
            if prev is None:
                email_owner[email] = i
            else:
                union(i, prev)

    groups: dict[int, list[str]] = defaultdict(list)
    for email, owner in email_owner.items():
        groups[find(owner)].append(email)

    merged: list[list[str]] = []
    for root, emails in groups.items():
        emails.sort()
        merged.append([accounts[root][0]] + emails)
    return merged
