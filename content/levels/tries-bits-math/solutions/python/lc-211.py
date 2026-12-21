"""211. Design Add and Search Words Data Structure (LeetCode)
Time: O(L) add, O(26^d * L) search | Space: O(total chars)
"""
from __future__ import annotations


class _TrieNode:
    __slots__ = ("children", "is_end")

    def __init__(self) -> None:
        self.children: dict[str, _TrieNode] = {}
        self.is_end = False


class WordDictionary:
    def __init__(self) -> None:
        self.root = _TrieNode()

    def addWord(self, word: str) -> None:
        node = self.root
        for ch in word:
            nxt = node.children.get(ch)
            if nxt is None:
                nxt = _TrieNode()
                node.children[ch] = nxt
            node = nxt
        node.is_end = True

    def search(self, word: str) -> bool:
        n = len(word)

        def dfs(idx: int, node: _TrieNode) -> bool:
            cur = node
            for i in range(idx, n):
                ch = word[i]
                if ch == ".":
                    return any(dfs(i + 1, child) for child in cur.children.values())
                nxt = cur.children.get(ch)
                if nxt is None:
                    return False
                cur = nxt
            return cur.is_end

        return dfs(0, self.root)
