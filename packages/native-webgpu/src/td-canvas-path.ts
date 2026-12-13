export type CanvasMatrix = [number, number, number, number, number, number];
export type CanvasRadii = number | DOMPointInit | Iterable<number | DOMPointInit>;

export interface PathCommands {
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  quadraticCurveTo(x1: number, y1: number, x: number, y: number): void;
  bezierCurveTo(x1: number, y1: number, x2: number, y2: number, x: number, y: number): void;
  rect(x: number, y: number, width: number, height: number): void;
  roundRect(x:number,y:number,width:number,height:number,radii?:CanvasRadii):void;
  closePath(): void;
  ellipse(x: number, y: number, rx: number, ry: number, rotation: number,
          start: number, end: number, counterclockwise?: boolean): void;
  arcTo(x1: number, y1: number, x2: number, y2: number, radius: number): void;
}

interface PathSink extends PathCommands {
  save(): void;
  restore(): void;
  transform(...matrix: CanvasMatrix): void;
  svg(value: string): void;
}

type Command = (sink: PathSink) => void;
const records = new WeakMap<CanvasPath2D, Command[]>();
export const allFinite = (...values: number[]) => values.every(Number.isFinite);

export function roundedRect(x:number,y:number,width:number,height:number,input:CanvasRadii=0) {
  if (!allFinite(x,y,width,height)) return;
  const list=typeof input==='object'&&Symbol.iterator in input?
    Array.from(input as Iterable<number|DOMPointInit>):[input as number|DOMPointInit];
  if (!list.length || list.length>4) throw new RangeError('Expected one to four corner radii');
  const corners=list.map(radius=>typeof radius==='number'?[radius,radius]:[radius.x??0,radius.y??0]);
  if(corners.some(([rx,ry])=>rx<0||ry<0))throw new RangeError('Negative corner radius');
  if(corners.some(radius=>!allFinite(...radius)))return;
  let [a,b=a,c=a,d=b]=corners;
  if(corners.length===3)d=b;
  const flipX=width<0;
  if(flipX){x+=width;width=-width;[a,b,c,d]=[b,a,d,c];}
  const flipY=height<0;
  if(flipY){y+=height;height=-height;[a,b,c,d]=[d,c,b,a];}
  return {values:[x,y,width,height,...a,...b,...c,...d],counterclockwise:flipX!==flipY};
}

export function canvasMatrix(input: DOMMatrix2DInit = {}): CanvasMatrix {
  const read = (primary: number | undefined, alias: number | undefined, fallback: number) => {
    if (primary !== undefined && alias !== undefined && primary !== alias) {
      throw new TypeError('Conflicting matrix aliases');
    }
    return primary ?? alias ?? fallback;
  };
  return [read(input.a, input.m11, 1), read(input.b, input.m12, 0),
    read(input.c, input.m21, 0), read(input.d, input.m22, 1),
    read(input.e, input.m41, 0), read(input.f, input.m42, 0)];
}

export class CanvasPath2D implements PathCommands {
  constructor(path?: CanvasPath2D | string) {
    records.set(this, path instanceof CanvasPath2D ? records.get(path)!.slice() : []);
    if (typeof path === 'string') this.record(sink => sink.svg(path));
  }

  private record(command: Command) { records.get(this)!.push(command); }

  addPath(path: CanvasPath2D, transform?: DOMMatrix2DInit) {
    const matrix = canvasMatrix(transform);
    if (!allFinite(...matrix)) return;
    const commands = records.get(path);
    if (!commands) throw new TypeError('Expected Path2D');
    const snapshot = commands.slice();
    this.record(sink => {
      sink.save();
      try {
        sink.transform(...matrix);
        for (const command of snapshot) command(sink);
      } finally {
        sink.restore();
      }
    });
  }

  moveTo(x: number, y: number) { this.record(sink => sink.moveTo(x, y)); }
  lineTo(x: number, y: number) { this.record(sink => sink.lineTo(x, y)); }
  quadraticCurveTo(x1: number, y1: number, x: number, y: number) {
    this.record(sink => sink.quadraticCurveTo(x1, y1, x, y));
  }
  bezierCurveTo(x1: number, y1: number, x2: number, y2: number, x: number, y: number) {
    this.record(sink => sink.bezierCurveTo(x1, y1, x2, y2, x, y));
  }
  rect(x: number, y: number, width: number, height: number) {
    this.record(sink => sink.rect(x, y, width, height));
  }
  roundRect(x:number,y:number,width:number,height:number,radii:CanvasRadii=0){
    // Snapshot iterables and radius dictionaries at path construction.
    const values=typeof radii==='object'&&Symbol.iterator in radii?
      Array.from(radii as Iterable<number|DOMPointInit>):[radii as number|DOMPointInit];
    const snapshot=values.map(radius=>typeof radius==='number'?radius:{x:radius.x,y:radius.y});
    if(!roundedRect(x,y,width,height,snapshot))return;
    this.record(sink=>sink.roundRect(x,y,width,height,snapshot));
  }
  closePath() { this.record(sink => sink.closePath()); }
  arcTo(x1: number, y1: number, x2: number, y2: number, radius: number) {
    if (!allFinite(x1,y1,x2,y2,radius)) return;
    if (radius < 0) throw new RangeError('Negative arcTo radius');
    this.record(sink => sink.arcTo(x1, y1, x2, y2, radius));
  }
  ellipse(x: number, y: number, rx: number, ry: number, rotation: number,
          start: number, end: number, counterclockwise = false) {
    if (!allFinite(x,y,rx,ry,rotation,start,end)) return;
    if (rx < 0 || ry < 0) throw new RangeError('Negative ellipse radius');
    this.record(sink => sink.ellipse(x, y, rx, ry, rotation, start, end, counterclockwise));
  }
  arc(x: number, y: number, radius: number, start: number, end: number, counterclockwise = false) {
    this.ellipse(x, y, radius, radius, 0, start, end, counterclockwise);
  }
}

export function replayCanvasPath(path: CanvasPath2D, sink: PathSink) {
  for (const command of records.get(path)!) command(sink);
}
