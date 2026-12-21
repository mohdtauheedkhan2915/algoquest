# Linked Lists — 1-Page Mental Model

Linked list bugs are almost never conceptual—they happen when you **overwrite `.next` before saving it** or forget the edge case where `head` itself is removed. Keep pointer manipulation mechanical and boring.

:::diagram logic-budget

## The Four Universal Primitives

1. **Dummy Sentinel Head:** `dummy = ListNode(0, head)` lets you treat removing/inserting at index 0 identically to any middle node.
2. **In-Place Reversal (3 pointers):** Save `nxt = cur.next`, redirect `cur.next = prev`, advance `prev, cur = cur, nxt`.
3. **Fast & Slow (Floyd):** `slow = slow.next`, `fast = fast.next.next`. Finds the exact midpoint (for *Reorder List*) or detects cycles in `O(1)` space (*Linked List Cycle*).
4. **Hash Map + Doubly Linked List (`LRU Cache`):** Hash map gives `O(1)` lookup by key; doubly linked list with dummy `head`/`tail` sentinels gives `O(1)` move-to-front and tail eviction.

> [!TIP]
> **Python Interview Note:** In *LRU Cache*, knowing `collections.OrderedDict` is great to mention as a follow-up—always implement the doubly linked list + dict manually first when interviewers test design fundamentals.
