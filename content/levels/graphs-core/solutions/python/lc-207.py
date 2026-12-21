"""207. Course Schedule (LeetCode)
Time: O(V + E) | Space: O(V + E)
"""
from __future__ import annotations
from collections import deque


def solve(numCourses: int, prerequisites: list[list[int]]) -> bool:
    adj: list[list[int]] = [[] for _ in range(numCourses)]
    indegree = [0] * numCourses
    for course, pre in prerequisites:
        adj[pre].append(course)
        indegree[course] += 1

    q: deque[int] = deque(i for i in range(numCourses) if indegree[i] == 0)
    taken = 0
    while q:
        u = q.popleft()
        taken += 1
        for v in adj[u]:
            indegree[v] -= 1
            if indegree[v] == 0:
                q.append(v)
    return taken == numCourses
