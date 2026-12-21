"""127. Word Ladder (LeetCode) — Boss Fight
Time: O(N * L^2) | Space: O(N * L^2)
"""
from __future__ import annotations
from collections import defaultdict, deque


def solve(beginWord: str, endWord: str, wordList: list[str]) -> int:
    if endWord not in wordList:
        return 0
    word_len = len(beginWord)
    buckets: dict[str, list[str]] = defaultdict(list)
    for word in wordList:
        for i in range(word_len):
            buckets[word[:i] + "*" + word[i + 1 :]].append(word)

    visited: set[str] = {beginWord}
    q: deque[tuple[str, int]] = deque([(beginWord, 1)])
    while q:
        word, dist = q.popleft()
        for i in range(word_len):
            pat = word[:i] + "*" + word[i + 1 :]
            for nei in buckets[pat]:
                if nei == endWord:
                    return dist + 1
                if nei not in visited:
                    visited.add(nei)
                    q.append((nei, dist + 1))
            buckets[pat].clear()
    return 0
