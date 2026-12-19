// Multi-clip editing (plaits-preview), after Ableton Live:
//   - the focused clip is the roll's own notes, drawn and edited as usual;
//   - every other clip's notes are drawn grey behind them, in the clip's
//     colour while that clip is hovered (its notes or its bar);
//   - a strip above the grid shows each clip's loop as a bar in its colour
//     (the focused one solid, the rest dimmed);
//   - clicking a background note or a bar focuses that clip.
import type { PianoRollState } from './state'
import type { ClipSummary } from './types'
import { isNoteVisible } from './utils'
import { noteAreaHeight } from './lanes'

export const CLIP_BAR_ROW = 7
export const CLIP_BAR_GAP = 2
export const CLIP_BAR_PAD = 3

const BACKGROUND_FILL = '#b9bcc2'
const BACKGROUND_ALPHA = 0.42
const BACKGROUND_EDGE = 'rgba(0, 0, 0, 0.85)'
const HOVER_ALPHA = 0.7

export function clipBarHeight(count: number): number {
  return count > 0 ? CLIP_BAR_PAD * 2 + count * CLIP_BAR_ROW + (count - 1) * CLIP_BAR_GAP : 0
}

function backgroundClips(state: PianoRollState): readonly ClipSummary[] {
  const { clips, focusedId } = state.multiClip
  return clips.filter((clip) => clip.id !== focusedId)
}

/** Background notes, on the ghost layer under the focused clip's notes. */
export function drawBackgroundClips(state: PianoRollState, ctx: CanvasRenderingContext2D) {
  const clips = backgroundClips(state)
  if (!state.stage || clips.length === 0) return
  const { scrollX, scrollY } = state.viewport
  const { quarterNoteWidth, noteHeight } = state.grid
  const gridHeight = noteAreaHeight(state)
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, state.stage.width(), gridHeight)
  ctx.clip()
  // The hovered clip last, so it sits on top of the others.
  const ordered = [...clips].sort((a, b) => Number(a.id === state.multiClip.hoverId) - Number(b.id === state.multiClip.hoverId))
  for (const clip of ordered) {
    const hovered = clip.id === state.multiClip.hoverId
    ctx.fillStyle = hovered ? clip.color : BACKGROUND_FILL
    ctx.lineWidth = 1
    for (const note of clip.notes) {
      if (!isNoteVisible(note, state)) continue
      const x = note.position * quarterNoteWidth - scrollX
      const y = (127 - note.pitch) * noteHeight - scrollY
      const w = Math.max(2, note.duration * quarterNoteWidth)
      ctx.globalAlpha = hovered ? HOVER_ALPHA : BACKGROUND_ALPHA
      ctx.fillRect(x, y + 1, w, noteHeight - 2)
      // A dark edge keeps a grey note readable on the lighter (root) rows.
      ctx.globalAlpha = 1
      ctx.strokeStyle = hovered ? clip.color : BACKGROUND_EDGE
      ctx.strokeRect(x + 0.5, y + 1.5, w - 1, noteHeight - 3)
    }
  }
  ctx.restore()
}

/** The background clip whose note is under a stage point (the topmost), or null. */
export function backgroundClipAt(state: PianoRollState, pos: { x: number; y: number }): string | null {
  const clips = backgroundClips(state)
  if (clips.length === 0 || pos.y >= noteAreaHeight(state)) return null
  const { scrollX, scrollY } = state.viewport
  const { quarterNoteWidth, noteHeight } = state.grid
  const beat = (pos.x + scrollX) / quarterNoteWidth
  const pitch = 127 - Math.floor((pos.y + scrollY) / noteHeight)
  for (let i = clips.length - 1; i >= 0; i -= 1) {
    const clip = clips[i]
    if (clip.notes.some((n) => n.pitch === pitch && beat >= n.position && beat <= n.position + Math.max(n.duration, 2 / quarterNoteWidth))) return clip.id
  }
  return null
}

export function setHoverClip(state: PianoRollState, id: string | null) {
  if (state.multiClip.hoverId === id) return
  state.multiClip.hoverId = id
  state.requestRedraw('ghosts')
}

/** The loop bars strip above the grid (its own canvas, scrolled with the grid). */
export function drawClipBar(state: PianoRollState, canvas: HTMLCanvasElement | null, width: number) {
  if (!canvas) return
  const { clips, focusedId, hoverId } = state.multiClip
  const height = clipBarHeight(clips.length)
  const dpr = window.devicePixelRatio || 1
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
  }
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, width, height)
  const { scrollX } = state.viewport
  const { quarterNoteWidth } = state.grid
  clips.forEach((clip, i) => {
    const y = CLIP_BAR_PAD + i * (CLIP_BAR_ROW + CLIP_BAR_GAP)
    const x0 = -scrollX
    const x1 = clip.loopLength * quarterNoteWidth - scrollX
    if (x1 < 0 || x0 > width) return
    const focused = clip.id === focusedId
    ctx.globalAlpha = focused ? 1 : clip.id === hoverId ? 0.8 : 0.35
    ctx.fillStyle = clip.color
    ctx.fillRect(Math.max(0, x0), y, Math.min(width, x1) - Math.max(0, x0), CLIP_BAR_ROW)
    if (focused) {
      ctx.globalAlpha = 1
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 1
      ctx.strokeRect(Math.max(0, x0) + 0.5, y + 0.5, Math.min(width, x1) - Math.max(0, x0) - 1, CLIP_BAR_ROW - 1)
    }
  })
  ctx.globalAlpha = 1
}

/** The clip whose bar is at a point of the strip, or null. */
export function clipBarAt(state: PianoRollState, x: number, y: number): string | null {
  const { clips } = state.multiClip
  const row = Math.floor((y - CLIP_BAR_PAD) / (CLIP_BAR_ROW + CLIP_BAR_GAP))
  const clip = clips[row]
  if (!clip) return null
  const within = y - CLIP_BAR_PAD - row * (CLIP_BAR_ROW + CLIP_BAR_GAP)
  if (within < -1 || within > CLIP_BAR_ROW + 1) return null
  const beat = (x + state.viewport.scrollX) / state.grid.quarterNoteWidth
  return beat >= 0 && beat <= clip.loopLength ? clip.id : null
}
