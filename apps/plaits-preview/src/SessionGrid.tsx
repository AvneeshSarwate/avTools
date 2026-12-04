// The session grid, after Ableton Live's Session View: a column per Plaits
// instance, a row per scene, clip slots in between, a scene launcher on the
// right and clip stop buttons along the bottom.
//
// Mouse:   click a clip to select it (Shift-click extends the area from the
//          anchor; dragging out from an empty slot selects an area); the ▶ on
//          a clip launches it, the ■ in an empty slot or under a column stops
//          that column; double-click an empty slot to create a clip, a clip's
//          name to rename it; drag clips to move them (Alt-drag copies).
// Keys (grid focused): arrows move the selection (Shift extends), Enter
//          launches the focused clip, Delete deletes the selected clips,
//          Cmd-C / X / V copy, cut, paste, Cmd-D duplicates below, Cmd-R
//          renames, Cmd-I inserts a scene below the selection.
import { countRender } from "./renderCount";
import { useEffect, useRef, useState } from "react";
import { useSnapshot } from "valtio";
import { launchClip, launchScene, launchStates, type SlotState, stopAllClips, stopInstance } from "./launch";
import { clipColor, clipLabel, doc, ui } from "./model";
import { type Area, areaOf, type Cell, inArea, selectArea, selectCell, selectedClips, session } from "./session";
import {
  blockOf,
  type ClipBlock,
  createClip,
  deleteClips,
  deleteScenes,
  duplicateArea,
  insertScene,
  moveArea,
  pasteBlock,
  renameClip,
  renameScene,
} from "./store";

/** What the grid shows of the players, refreshed per frame only when it changes. */
function useLaunchView() {
  const [view, setView] = useState(() => launchStates());
  useEffect(() => {
    let frame = 0;
    let last = "";
    const loop = () => {
      frame = requestAnimationFrame(loop);
      const next = launchStates();
      const key = JSON.stringify([[...next.clips], [...next.stopping]]);
      if (key !== last) {
        last = key;
        setView(next);
      }
    };
    loop();
    return () => cancelAnimationFrame(frame);
  }, []);
  return view;
}

let clipboard: { block: ClipBlock; sourceCol: number } | null = null;

const cellOf = (target: Element | null | undefined): Cell | null => {
  const el = target?.closest<HTMLElement>("[data-col][data-row]");
  return el ? { col: Number(el.dataset.col), row: Number(el.dataset.row) } : null;
};
/** The slot under a point (for drags, which leave the slot they began on). */
const cellAt = (x: number, y: number): Cell | null => cellOf(document.elementFromPoint(x, y));

/** The corner of the selected area opposite the anchor (what Shift-arrows move). */
function movingCorner(): Cell | null {
  const { area, anchor } = session;
  if (!area || !anchor) return null;
  return { col: anchor.col === area.c0 ? area.c1 : area.c0, row: anchor.row === area.r0 ? area.r1 : area.r0 };
}

export function SessionGrid() {
  countRender("SessionGrid");
  const snap = useSnapshot(doc);
  const sel = useSnapshot(session);
  const { playing } = useSnapshot(ui);
  const launch = useLaunchView();
  const gridRef = useRef<HTMLDivElement>(null);
  const [renaming, setRenaming] = useState<{ kind: "clip" | "scene"; id: string; row: number } | null>(null);
  const [draft, setDraft] = useState("");
  const [movePreview, setMovePreview] = useState<{ area: Area; copy: boolean } | null>(null);
  const area = sel.area as Area | null;

  const startRename = (kind: "clip" | "scene", id: string, row: number, current: string) => {
    setRenaming({ kind, id, row });
    setDraft(current);
  };
  const commitRename = () => {
    if (!renaming) return;
    if (renaming.kind === "clip") renameClip(renaming.id, draft.trim());
    else renameScene(renaming.row, draft.trim());
    setRenaming(null);
    gridRef.current?.focus();
  };

  // ------------------------------------------------------------ pointer

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.button !== 0) return;
    const target = event.target as HTMLElement;
    if (target.closest("input")) return;
    const cell = cellOf(target);
    if (!cell) return;
    gridRef.current?.focus({ preventScroll: true });
    const clip = doc.instances[cell.col]?.clips[cell.row];
    if (target.closest("[data-launch]")) {
      // As in Live, launching a clip also selects it.
      if (clip) {
        if (!inArea(session.area, cell.col, cell.row)) selectCell(cell);
        else session.focusedClip = clip.id;
        launchClip(clip.id);
      }
      return;
    }
    if (target.closest("[data-stop]")) {
      stopInstance(doc.instances[cell.col].id);
      return;
    }
    event.preventDefault();
    if (event.shiftKey) {
      selectArea(session.anchor ?? cell, cell, clip ? cell : undefined);
      return;
    }
    const wasInArea = inArea(session.area, cell.col, cell.row) &&
      !!session.area && (session.area.c0 !== session.area.c1 || session.area.r0 !== session.area.r1);
    if (clip) {
      // A clip inside a multi-slot selection keeps the area (to drag it), and
      // becomes the only selection on a click without a drag.
      if (wasInArea) session.focusedClip = clip.id;
      else selectCell(cell);
      dragFrom(event, cell, wasInArea);
    } else {
      selectCell(cell);
      rubberBand(event, cell);
    }
  };

  /** Drag out an area from an empty slot. */
  const rubberBand = (event: React.PointerEvent, anchor: Cell) => {
    const move = (e: PointerEvent) => {
      const cell = cellAt(e.clientX, e.clientY);
      if (cell) selectArea(anchor, cell);
    };
    const up = () => {
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", up, true);
    };
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", up, true);
    void event;
  };

  /** Drag clips to another place (Alt copies); a click without movement selects just that clip. */
  const dragFrom = (event: React.PointerEvent, from: Cell, wasInArea: boolean) => {
    const source = session.area ? { ...session.area } : areaOf(from, from);
    let offset = { col: 0, row: 0 };
    let copy = event.altKey;
    let shownCopy = copy;
    const move = (e: PointerEvent) => {
      copy = e.altKey;
      const cell = cellAt(e.clientX, e.clientY);
      if (!cell) return;
      const next = { col: cell.col - from.col, row: cell.row - from.row };
      // Re-render only when the target (or copy/move) changes, not per pointer move.
      if (next.col === offset.col && next.row === offset.row && copy === shownCopy) return;
      offset = next;
      shownCopy = copy;
      if (offset.col === 0 && offset.row === 0) setMovePreview(null);
      else {
        setMovePreview({
          area: { c0: source.c0 + offset.col, r0: source.r0 + offset.row, c1: source.c1 + offset.col, r1: source.r1 + offset.row },
          copy,
        });
      }
    };
    const up = () => {
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", up, true);
      setMovePreview(null);
      if (offset.col === 0 && offset.row === 0) {
        if (wasInArea) selectCell(from);
        return;
      }
      const focused = session.focusedClip;
      const moved = moveArea(source, offset.col, offset.row, copy);
      if (moved) {
        selectArea({ col: moved.c0, row: moved.r0 }, { col: moved.c1, row: moved.r1 }, { col: from.col + offset.col, row: from.row + offset.row });
        if (!copy && focused) session.focusedClip = focused;
      }
    };
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", up, true);
  };

  const onDoubleClick = (event: React.MouseEvent) => {
    const cell = cellOf(event.target as HTMLElement);
    if (!cell || (event.target as HTMLElement).closest("[data-launch], [data-stop], input")) return;
    const clip = doc.instances[cell.col]?.clips[cell.row];
    if (clip) {
      startRename("clip", clip.id, cell.row, clip.name);
      return;
    }
    const id = createClip(cell.col, cell.row);
    if (id) {
      selectCell(cell);
      session.focusedClip = id;
    }
  };

  // ------------------------------------------------------------ keys

  const onKeyDown = (event: React.KeyboardEvent) => {
    if ((event.target as HTMLElement).closest("input")) return;
    const mod = event.metaKey || event.ctrlKey;
    const key = event.key;
    const current = session.area;
    const arrows: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    if (key in arrows && !mod) {
      event.preventDefault();
      const [dc, dr] = arrows[key];
      if (event.shiftKey && session.anchor) {
        const corner = movingCorner()!;
        selectArea(session.anchor, { col: corner.col + dc, row: corner.row + dr });
      } else {
        const from = session.anchor ?? { col: 0, row: -1 };
        selectCell({ col: from.col + dc, row: from.row + dr });
      }
      return;
    }
    if (!current) return;
    const selected = () => selectedClips().map((entry) => entry.clip.id);
    if (key === "Enter" && !mod) {
      event.preventDefault();
      if (session.focusedClip) launchClip(session.focusedClip);
    } else if ((key === "Delete" || key === "Backspace") && !mod) {
      event.preventDefault();
      deleteClips(selected());
    } else if (mod && !event.altKey && key.toLowerCase() === "c") {
      event.preventDefault();
      clipboard = { block: blockOf(current), sourceCol: current.c0 };
    } else if (mod && !event.altKey && key.toLowerCase() === "x") {
      event.preventDefault();
      clipboard = { block: blockOf(current), sourceCol: current.c0 };
      deleteClips(selected());
    } else if (mod && !event.altKey && key.toLowerCase() === "v") {
      event.preventDefault();
      if (!clipboard) return;
      const pasted = pasteBlock(clipboard.block, current.c0, current.r0, clipboard.sourceCol);
      if (pasted) selectArea({ col: pasted.c0, row: pasted.r0 }, { col: pasted.c1, row: pasted.r1 });
    } else if (mod && !event.altKey && key.toLowerCase() === "d") {
      event.preventDefault();
      const out = duplicateArea(current);
      if (out) selectArea({ col: out.c0, row: out.r0 }, { col: out.c1, row: out.r1 });
    } else if (mod && !event.altKey && key.toLowerCase() === "r") {
      event.preventDefault();
      const found = selectedClips().find((entry) => entry.clip.id === session.focusedClip);
      if (found) startRename("clip", found.clip.id, found.row, found.clip.name);
    } else if (mod && !event.altKey && key.toLowerCase() === "i") {
      event.preventDefault();
      insertScene(current.r1 + 1);
      selectCell({ col: current.c0, row: current.r1 + 1 });
    }
  };

  // ------------------------------------------------------------ render

  const cols = snap.instances.length;
  const stateOf = (clipId: string): SlotState | undefined => launch.clips.get(clipId);
  return (
    <section className="session">
      <div
        ref={gridRef}
        className="session__grid"
        tabIndex={0}
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(120px, 200px)) 132px` }}
        onPointerDown={onPointerDown}
        onDoubleClick={onDoubleClick}
        onKeyDown={onKeyDown}
        aria-label="Session grid"
      >
        {snap.instances.map((instance) => (
          <div key={instance.id} className={`session__head${instance.id === snap.focused ? " is-focused" : ""}`}
            style={{ ["--col" as string]: instance.color }} onPointerDown={(e) => { e.stopPropagation(); doc.focused = instance.id; }}>
            <span className="tab__swatch" />
            {instance.name}
          </div>
        ))}
        <div className="session__head session__head--master">Scenes</div>

        {snap.scenes.map((scene, row) => (
          <Row key={scene.id}>
            {snap.instances.map((instance, col) => {
              const clip = instance.clips[row];
              const selected = inArea(area, col, row);
              const target = movePreview && inArea(movePreview.area, col, row);
              const classes = ["slot"];
              if (clip) classes.push("slot--clip");
              if (selected) classes.push("is-selected");
              if (clip && clip.id === sel.focusedClip) classes.push("is-focused");
              if (target) classes.push(movePreview!.copy ? "is-copy-target" : "is-move-target");
              const state = clip ? stateOf(clip.id) : undefined;
              if (state) classes.push(`is-${state}`);
              return (
                <div key={instance.id} className={classes.join(" ")} data-col={col} data-row={row}
                  style={clip ? { ["--clip" as string]: clipColor(instance.color, clip.shade) } : undefined}>
                  {clip ? (
                    <>
                      <button type="button" className="slot__launch" data-launch aria-label={`launch ${clipLabel(clip, row)}`} tabIndex={-1} />
                      {renaming?.kind === "clip" && renaming.id === clip.id ? (
                        <input className="slot__rename" autoFocus value={draft} placeholder={clipLabel(clip, row)}
                          onChange={(e) => setDraft(e.target.value)} onBlur={commitRename}
                          onKeyDown={(e) => { if (e.key === "Enter") commitRename(); if (e.key === "Escape") setRenaming(null); }} />
                      ) : (
                        <span className="slot__name">{clipLabel(clip, row)}</span>
                      )}
                    </>
                  ) : (
                    <button type="button" className="slot__stop" data-stop aria-label={`stop ${instance.name}`} tabIndex={-1} />
                  )}
                </div>
              );
            })}
            <div className="scene" data-scene={row}>
              <button type="button" className="scene__launch" aria-label={`launch scene ${row + 1}`} tabIndex={-1}
                onPointerDown={(e) => { e.stopPropagation(); launchScene(row); }} />
              {renaming?.kind === "scene" && renaming.row === row ? (
                <input className="slot__rename" autoFocus value={draft} placeholder={`${row + 1}`}
                  onChange={(e) => setDraft(e.target.value)} onBlur={commitRename}
                  onKeyDown={(e) => { if (e.key === "Enter") commitRename(); if (e.key === "Escape") setRenaming(null); }} />
              ) : (
                <span className="scene__name" title="click: select the row · double-click: rename"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    gridRef.current?.focus({ preventScroll: true });
                    selectArea({ col: 0, row }, { col: cols - 1, row });
                  }}
                  onDoubleClick={(e) => { e.stopPropagation(); startRename("scene", scene.id, row, scene.name); }}>
                  {scene.name || row + 1}
                </span>
              )}
              <span className="scene__tools">
                <button type="button" title="insert a scene below" tabIndex={-1}
                  onPointerDown={(e) => { e.stopPropagation(); insertScene(row + 1); }}>+</button>
                {snap.scenes.length > 1 ? (
                  <button type="button" title="delete this scene and its clips" tabIndex={-1}
                    onPointerDown={(e) => { e.stopPropagation(); deleteScenes(row, row); }}>×</button>
                ) : null}
              </span>
            </div>
          </Row>
        ))}

        {snap.instances.map((instance) => (
          <div key={instance.id} className={`session__foot${launch.stopping.has(instance.id) ? " is-stopping" : ""}`}>
            <button type="button" className="slot__stop slot__stop--column" tabIndex={-1} disabled={!playing}
              aria-label={`stop ${instance.name}`} title={`stop ${instance.name}'s clip`}
              onPointerDown={(e) => { e.stopPropagation(); stopInstance(instance.id); }} />
          </div>
        ))}
        <div className="session__foot session__foot--master">
          <button type="button" className="stop-all" tabIndex={-1} disabled={!playing}
            onPointerDown={(e) => { e.stopPropagation(); stopAllClips(); }}>Stop All Clips</button>
        </div>
      </div>
    </section>
  );
}

/** Children laid out as one grid row (the grid's cells are its direct children). */
function Row({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
