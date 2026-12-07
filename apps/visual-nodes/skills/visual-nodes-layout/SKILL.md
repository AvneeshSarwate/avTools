---
name: visual-nodes-layout
description: Clean up where nodes sit in a running apps/visual-nodes graph (overlaps, backward wires, scattered or cramped nodes, comments in the wrong place). Use when asked to tidy, arrange, organise or lay out the node graph, or after adding several nodes by tool.
---

# Tidying a visual-nodes layout

The graph runs in a browser tab (`cd apps/visual-nodes && npm run dev`, then
open http://localhost:5195). Drive it with `node apps/visual-nodes/tools/vn.mjs
<tool> '<json>'`. No screenshot of the browser is needed: `layout_picture`
draws the layout from the document.

1. **Look.** `vn.mjs layout_picture '{}' --out <scratch>/layout.png`, then read
   the PNG. The JSON it prints has each node's box (`nodes`) and `issues`
   (`overlap`, `backward-wire`, `covered-by-comment`). Grid labels are canvas
   coordinates, the same numbers `node_move` takes. A node is 200 wide and
   about 140 tall at 16:9.
2. **Tidy.** `vn.mjs layout_tidy '{}'` lays every node out left to right by
   what feeds what, as one undo step. It is deterministic and keeps the
   current top-to-bottom order within a column, so it is safe to run again.
   `{"nodes":[...]}` tidies part of the graph; `{"dryRun":true}` only reports.
3. **Look again**, and fix by hand what the tidy-up cannot judge:
   - Comments are not laid out, only carried along with their nearest node.
     Move each beside or above what it describes, clear of nodes, with
     `node_move '{"moves":[{"id":"comment2","x":-300,"y":160}]}'`. Resize one
     with `param_set '{"node":"comment2","params":{"width":300,"height":120}}'`.
   - A wire hidden behind an unrelated node: move that node up or down a row.
   - Groups that belong together (a feedback loop, a script node and its
     reader) should stay adjacent; leave 80 or more between columns.
   Send all moves of one pass in a single `node_move` call so it is one undo
   step.
4. **Stop when** `issues` is empty (a comment drawn fully around nodes, as a
   frame, is not an issue) and the picture reads left to right. Two or three
   passes is normal; if a pass makes it worse, `history_undo`.

Do not rename, rewire or delete nodes to make a layout neater.
