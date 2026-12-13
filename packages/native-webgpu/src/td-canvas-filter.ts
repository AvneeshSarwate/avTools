export type ColorMatrix = number[];
export type CanvasFilter = [0, number] | [1, ColorMatrix];

export function parseCanvasFilter(value: string): CanvasFilter[] | undefined {
  if (value.trim().toLowerCase() === 'none') return [];
  const parts = [...value.matchAll(/([a-z-]+)\(\s*([^()]*)\s*\)/gi)];
  if (!parts.length || value.replace(/([a-z-]+)\(\s*([^()]*)\s*\)/gi, '').trim()) return;
  const filters: CanvasFilter[] = [];
  const diagonal = (r: number, g: number, b: number, a: number, offset = 0) =>
    [r,0,0,0,offset, 0,g,0,0,offset, 0,0,b,0,offset, 0,0,0,a,0];
  for (const [, name, argument] of parts) {
    const match = argument.trim().match(/^([-+]?(?:\d+\.?\d*|\.\d+))(%|px|deg|rad|turn|grad)?$/i);
    if (!match) return;
    const amount = Number(match[1]);
    const unit = match[2]?.toLowerCase();
    const ratio = amount / (unit === '%' ? 100 : 1);
    const clamped = Math.min(1, ratio);
    const kind = name.toLowerCase();
    if (!Number.isFinite(Math.fround(amount))) return;
    if (kind === 'blur') {
      if (amount < 0 || (unit !== 'px' && amount !== 0) || (unit && unit !== 'px')) return;
      filters.push([0, amount]);
      continue;
    }
    if (kind === 'hue-rotate') {
      if (!['deg', 'rad', 'turn', 'grad'].includes(unit ?? '') && (unit || amount !== 0)) return;
      const angle = amount * (unit === 'rad' ? 1 : unit === 'turn' ? 2*Math.PI :
        unit === 'grad' ? Math.PI/200 : Math.PI/180);
      const c = Math.cos(angle), s = Math.sin(angle);
      filters.push([1, [
        .213+.787*c-.213*s,.715-.715*c-.715*s,.072-.072*c+.928*s,0,0,
        .213-.213*c+.143*s,.715+.285*c+.140*s,.072-.072*c-.283*s,0,0,
        .213-.213*c-.787*s,.715-.715*c+.715*s,.072+.928*c+.072*s,0,0,
        0,0,0,1,0,
      ]]);
      continue;
    }
    if ((unit && unit !== '%') || ratio < 0) return;
    let matrix: ColorMatrix;
    switch (kind) {
      case 'brightness': matrix = diagonal(ratio,ratio,ratio,1); break;
      case 'contrast': matrix = diagonal(ratio,ratio,ratio,1,(1-ratio)/2); break;
      case 'opacity': matrix = diagonal(1,1,1,clamped); break;
      case 'invert': matrix = diagonal(1-2*clamped,1-2*clamped,1-2*clamped,1,clamped); break;
      case 'grayscale':
      case 'saturate': {
        const s = kind === 'saturate' ? ratio : 1-clamped;
        const r = .213*(1-s), g = .715*(1-s), b = .072*(1-s);
        matrix = [r+s,g,b,0,0, r,g+s,b,0,0, r,g,b+s,0,0, 0,0,0,1,0];
        break;
      }
      case 'sepia': {
        const p = clamped, q = 1-p;
        matrix = [q+.393*p,.769*p,.189*p,0,0, .349*p,q+.686*p,.168*p,0,0,
          .272*p,.534*p,q+.131*p,0,0, 0,0,0,1,0];
        break;
      }
      default: return;
    }
    filters.push([1, matrix]);
  }
  return filters;
}
