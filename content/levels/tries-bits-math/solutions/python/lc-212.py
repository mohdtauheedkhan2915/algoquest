"""212. Word Search II (LeetCode) — Boss Fight
Time: O(m * n * 4 * 3^(L-1)) worst case | Space: O(total chars)
"""
from __future__ import annotations


class _TrieNode:
    __slots__ = ("children", "word")

    def __init__(self) -> None:
        self.children: dict[str, _TrieNode] = {}
        self.word: str | None = None


def solve(board: list[list[str]], words: list[str]) -> list[str]:
    root = _TrieNode()
    for w in words:
        node = root
        for ch in w:
            nxt = node.children.get(ch)
            if nxt is None:
                nxt = _TrieNode()
                node.children[ch] = nxt
            node = nxt
        node.word = w

    rows, cols = len(board), len(board[0])
    grid = [row[:] for row in board]
    found: list[str] = []

    def dfs(r: int, c: int, parent: _TrieNode) -> None:
        ch = grid[r][c]
        node = parent.children.get(ch)
        if node is None:
            return
        if node.word is not None:
            found.append(node.word)
            node.word = None

        grid[r][c] = "#"
        if r > 0 and grid[r - 1][c] in node.children:
            dfs(r - 1, c, node)
        if r + 1 < rows and grid[r + 1][c] in node.children:
            dfs(r + 1, c, node)
        if c > 0 and grid[r][c - 1] in node.children:
            dfs(r, c - 1, node)
        if c + 1 < cols and grid[r][c + 1] in node.children:
            dfs(r, c + 1, node)
        grid[r][c] = ch

        # Prune exhausted leaf nodes to stay fast on dense boards
        if not node.children:
            del parent.children[ch]

    for r in range(rows):
        for c in range(cols):
            if grid[r][c] in root.children:
                dfs(r, c, root)

    return found
