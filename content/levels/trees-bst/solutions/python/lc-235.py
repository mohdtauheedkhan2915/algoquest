"""235. Lowest Common Ancestor of a Binary Search Tree (LeetCode)
Time: O(h) | Space: O(1)
"""
from __future__ import annotations
from dataclasses import dataclass


@dataclass
class TreeNode:
    val: int = 0
    left: TreeNode | None = None
    right: TreeNode | None = None


def solve(root: TreeNode | None, p_val: int, q_val: int) -> TreeNode | None:
    lo, hi = (p_val, q_val) if p_val <= q_val else (q_val, p_val)
    cur = root
    while cur is not None:
        if hi < cur.val:
            cur = cur.left
        elif lo > cur.val:
            cur = cur.right
        else:
            return cur
    return None
