---
name: visual-nodes-layout
description: Clean up where nodes sit in a running apps/visual-nodes graph (overlaps, backward wires, scattered or cramped nodes, comments in the wrong place). Use when asked to tidy, arrange, organise or lay out the node graph, or after adding several nodes by tool.
---

# Tidying a visual-nodes layout

Tools are the `visual-nodes` MCP server; without it,
`node apps/visual-nodes/tools/vn.mjs <tool> '<json>' [--out file.png]`. No
screenshot of the browser is needed: `layout_picture` draws the layout from
the document.

1. **Look.** `layout_picture`. With the image come each node's box (`nodes`)
   and `issues` (`overlap`, `backward-wire`, `covered-by-comment`). Grid labels
   are canvas coordinates, the same numbers `g.move` takes. A node is 200 wide
   and about 140 tall at 16:9.
2. **Tidy.** `graph_edit` with `g.tidy()` lays every node out left to right by
   what feeds what. It is deterministic and keeps the current top-to-bottom
   order within a column, so it is safe to run again. `g.tidy([ids])` tidies
   part of the graph.
3. **Look again**, and fix by hand what the tidy-up cannot judge, all in one
   `graph_edit` call so it is one undo step:
   - Comments are not laid out, only carried along with their nearest node.
     Move each beside or above what it describes, clear of nodes:
     `g.move("comment2", -300, 160)`; resize with
     `g.set("comment2", { width: 300, height: 120 })`.
   - A wire hidden behind an unrelated node: move that node up or down a row.
   - Groups that belong together (a feedback loop, a script node and its
     reader) should stay adjacent; leave 80 or more between columns.
4. **Stop when** `issues` is empty (a comment drawn fully around nodes, as a
   frame, is not an issue) and the picture reads left to right. Two or three
   passes is normal; if a pass makes it worse, `history_undo`.

Do not rename, rewire or delete nodes to make a layout neater.
