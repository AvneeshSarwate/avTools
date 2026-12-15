import type {SketchLifetime} from './td-timing.ts';
import {CanvasPath2D, canvasMatrix, replayCanvasPath, roundedRect, type CanvasMatrix, type CanvasRadii} from './td-canvas-path.ts';
import {CanvasImageData, pixelRect} from './td-canvas-pixels.ts';
import {parseCanvasFilter, type CanvasFilter} from './td-canvas-filter.ts';
import {parseCanvasColor,serializeCanvasColor} from './td-canvas-color.ts';

interface GraphiteSurface {
  fillRect(x:number,y:number,width:number,height:number,paint:Paint):void;
  clearRect(x:number,y:number,width:number,height:number):void;
  save():void;
  restore():void;
  reset():void;
  setTransform(...matrix:Matrix):void;
  beginPath():void;
  moveTo(x:number,y:number):void;
  lineTo(x:number,y:number):void;
  quadraticCurveTo(x1:number,y1:number,x:number,y:number):void;
  bezierCurveTo(x1:number,y1:number,x2:number,y2:number,x:number,y:number):void;
  closePath():void;
  ellipse(x:number,y:number,rx:number,ry:number,rotation:number,start:number,sweep:number):void;
  arcTo(x1:number,y1:number,x2:number,y2:number,radius:number):void;
  svgPath(value:string):void;
  roundRect(values:number[],counterclockwise:boolean):void;
  pushPath():void;
  popPath():void;
  fill(paint:Paint,evenOdd:boolean):void;
  stroke(style:StrokeStyle):void;
  strokeRect(x:number,y:number,w:number,h:number,style:StrokeStyle):void;
  clip(evenOdd:boolean):void;
  isPointInPath(x:number,y:number,evenOdd:boolean):boolean;
  isPointInStroke(x:number,y:number,style:StrokeStyle):boolean;
  readPixels(x:number,y:number,w:number,h:number):Uint8Array;
  writePixels(x:number,y:number,w:number,h:number,data:Uint8Array):void;
  drawImage(texture:GPUTexture,args:number[],premultiplied:boolean,sampling:number,effects:Effects,tint?:number[]):void;
  addFont(name:string,bytes:Uint8Array):void;
  measureText(text:string,font:TextStyle):TextMetrics|undefined;
  drawText(text:string,font:TextStyle,position:number[],paint:Paint|StrokeStyle,stroke:boolean):void;
  flush():void;
  dispose():void;
}
type GraphiteConstructor={
  new(device:GPUDevice,texture:GPUTexture,preserve?:boolean):GraphiteSurface;
  namedColor(name:string):number|undefined;
  decodeImage(bytes:Uint8Array):{width:number;height:number;bytes:Uint8Array<ArrayBuffer>};
};

type Matrix=CanvasMatrix;
type GradientDescriptor=[number,number[],Matrix,number[]];
type PatternDescriptor=[3,GPUTexture,Matrix,number[]];
type Effects=[CanvasFilter[],number[],number];
type Paint=[number|GradientDescriptor|PatternDescriptor,number,number,Effects];
type StrokeStyle=[Paint,number,number,number,number,Float32Array,number];
type TextStyle=[string,number,boolean,boolean,number,number,number];
type FillRule='nonzero'|'evenodd';
type ImageSource=GPUTexture|{texture:GPUTexture;premultiplied?:boolean}|{flush():GPUTexture};
const identity:Matrix=[1,0,0,1,0,0];
const finite=(...values:number[])=>values.every(Number.isFinite);
const caps=['butt','round','square'] as const;
const joins=['miter','round','bevel'] as const;
const textAlignments=['start','end','left','right','center'] as const;
const textBaselines=['alphabetic','top','hanging','middle','ideographic','bottom'] as const;
const directions=['inherit','ltr','rtl'] as const;
const smoothingQualities=['low','medium','high'] as const;
const fullTurn=2*Math.PI;
const positive=(value:number)=>Number.isFinite(Math.fround(value))&&value>0;
const composites:Readonly<Record<string,number>>=Object.freeze({
  'source-over':3,'destination-over':4,'source-in':5,'destination-in':6,
  'source-out':7,'destination-out':8,'source-atop':9,'destination-atop':10,
  xor:11,lighter:12,copy:1,screen:14,overlay:15,darken:16,lighten:17,
  'color-dodge':18,'color-burn':19,'hard-light':20,'soft-light':21,difference:22,
  exclusion:23,multiply:24,hue:25,saturation:26,color:27,luminosity:28,
});

const gradients=new WeakMap<CanvasGradient,GradientDescriptor>();
class CanvasGradient {
  constructor(kind:number,geometry:number[],matrix:Matrix,private readonly parse:(text:string)=>number|undefined){
    gradients.set(this,[kind,geometry,matrix,[]]);
  }
  addColorStop(offset:number,value:string){
    if(!Number.isFinite(offset)||offset<0||offset>1)throw new RangeError('Invalid gradient offset');
    const argb=this.parse(value);
    if(argb===undefined)throw new SyntaxError('Invalid gradient color');
    const stops=gradients.get(this)![3];
    let index=0;
    while(index<stops.length&&stops[index]<=offset)index+=2;
    stops.splice(index,0,offset,argb);
  }
}

const patterns=new WeakMap<CanvasPattern,PatternDescriptor>();
class CanvasPattern {
  constructor(texture:GPUTexture,premultiplied:boolean,x:boolean,y:boolean){
    patterns.set(this,[3,texture,identity,[Number(premultiplied),Number(x),Number(y),1]]);
  }
  setTransform(matrix?:DOMMatrix2DInit){
    const values=canvasMatrix(matrix);
    if(finite(...values))patterns.get(this)![2]=values;
  }
}
type Style=string|CanvasGradient|CanvasPattern;

function multiply([i,j,k,l,m,n]:Matrix,[a,b,c,d,e,f]:Matrix):Matrix{
  return [i*a+k*b,j*a+l*b,i*c+k*d,j*c+l*d,i*e+k*f+m,j*e+l*f+n];
}

function fontSettings(font:string){
  const match=font.trim().match(/^(.*?)\b(\d*\.?\d+)(px|pt)\s+(.+)$/i);
  if(!match)return;
  const size=Number(match[2])*(match[3]==='pt'?4/3:1);
  if(!positive(size)||size>16384)return;
  const traits=match[1].trim().toLowerCase().split(/\s+/).filter(Boolean);
  if(traits.some(value=>!['normal','italic','oblique','bold','bolder','lighter'].includes(value)&&!/^\d{3}$/.test(value)))return;
  let family=match[4].split(',')[0].trim().replace(/^['"]|['"]$/g,'');
  if(!family)return;
  const generic:Record<string,string>={serif:'Times', 'sans-serif':'Helvetica', monospace:'Menlo',
    'system-ui':'Helvetica', cursive:'Apple Chancery', fantasy:'Papyrus'};
  if(Object.hasOwn(generic,family.toLowerCase()))family=generic[family.toLowerCase()];
  return {font,family,fontSize:size,bold:traits.some(value=>value==='bold'||value==='bolder'||Number(value)>=600),
    italic:traits.includes('italic')||traits.includes('oblique')};
}

function useEvenOdd(rule:FillRule):boolean {
  if(rule!=='nonzero'&&rule!=='evenodd')throw new TypeError('Invalid Canvas fill rule');
  return rule==='evenodd';
}

const lossStates = new WeakMap<GPUDevice,{lost:boolean}>();
function deviceState(device:GPUDevice){
  const current=lossStates.get(device);
  if(current)return current;
  const state={lost:false};
  lossStates.set(device,state);
  device.lost.then(()=>{state.lost=true});
  return state;
}
function disposeCanvas(canvas:{dispose():void}){canvas.dispose();}
function destroyTexture(texture:GPUTexture){texture.destroy();}

// Mutable drawImage sources stay valid until a conflicting write. Multiple
// draws from the same unchanged layer can share one Graphite recording.
const readers=new WeakMap<GPUTexture,Set<WeakRef<()=>void>>>();
export function beforeTextureWrite(texture:GPUTexture){
  const pending=readers.get(texture);
  if(!pending)return;
  readers.delete(texture);
  for(const ref of pending)ref.deref()?.();
}

export function canvas2DBinding(
  device:GPUDevice, life:SketchLifetime, Surface:GraphiteConstructor,
  defaultWidth?:number, defaultHeight?:number, borrowed?:GPUTexture,owner?:{readonly width:number;readonly height:number;flush():GPUTexture},
){
  const status=deviceState(device);
  return (width=defaultWidth!,height=defaultHeight!) => life.run(()=>{
    const limit=device.limits.maxTextureDimension2D;
    if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>limit||height>limit){
      throw new RangeError('Canvas dimensions must be positive integers within the device limit');
    }
    const texture=borrowed??device.createTexture({
      label:'Canvas 2D',size:[width,height],format:'rgba8unorm',
      usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_SRC|GPUTextureUsage.COPY_DST,
    });
    let surface:GraphiteSurface;
    try{surface=new Surface(device,texture,!!borrowed);}catch(error){if(!borrowed)texture.destroy();throw error;}
    let closed=false;
    const sources=new Set<GPUTexture>();
    const detach=()=>{
      for(const input of sources)readers.get(input)?.delete(reader);
      sources.clear();
    };
    let dirty=true;
    const flush=()=>{
      if(closed)throw Error('Disposed canvas');
      if(!dirty)return;
      detach();
      surface.flush();
      dirty=false;
    };
    const reader=new WeakRef(flush);
    const dispose=()=>{
      if(closed)return;
      detach();
      beforeTextureWrite(texture);
      closed=true;
      life.forget(canvas);
      surface.dispose();
      if(!borrowed)texture.destroy();
    };
    const parseColor=(text:string)=>parseCanvasColor(text,value=>Surface.namedColor(value));
    const initialState=()=>({fillStyle:'#000000' as Style,argb:0xff000000,strokeStyle:'#000000' as Style,strokeArgb:0xff000000,
      alpha:1,matrix:identity,lineWidth:1,lineCap:0,lineJoin:0,miterLimit:10,
      dash:new Float32Array(0),dashOffset:0,smoothing:true,composite:'source-over',
      ...fontSettings('10px sans-serif')!,textAlign:0,textBaseline:0,direction:0,
      shadowColor:'rgba(0, 0, 0, 0)',shadowArgb:0,shadowBlur:0,shadowX:0,shadowY:0,
      filter:'none',filters:[] as CanvasFilter[],smoothingQuality:0});
    let state=initialState();
    const stack:typeof state[]=[];
    const point=(x:number,y:number):[number,number]=>{
      const [a,b,c,d,e,f]=state.matrix;
      return [a*x+c*y+e,b*x+d*y+f];
    };
    const setTransform=(...matrix:Matrix)=>{
      if(!matrix.every(value=>Number.isFinite(Math.fround(value))))return;
      surface.setTransform(...matrix);
      state.matrix=matrix;
    };
    const transform=(...matrix:Matrix)=>setTransform(...multiply(state.matrix,matrix));
    const effects=():Effects=>[state.filters,[state.shadowX,state.shadowY,state.shadowBlur,0],state.shadowArgb];
    const sampling=()=>state.smoothing?(state.smoothingQuality===2?2:1):0;
    const paint=(style=state.fillStyle,argb=state.argb):Paint=>{
      let source:Paint[0]=argb;
      if(style instanceof CanvasGradient)source=gradients.get(style)!;
      else if(style instanceof CanvasPattern){
        const [,image,matrix,flags]=patterns.get(style)!;
        source=[3,image,multiply(state.matrix,matrix),[...flags.slice(0,3),sampling()]];
      }
      return [source,state.alpha,composites[state.composite],effects()];
    };
    const strokePaint=():StrokeStyle=>[paint(state.strokeStyle,state.strokeArgb),state.lineWidth,state.lineCap,
      state.lineJoin,state.miterLimit,state.dash,state.dashOffset];
    const textStyle=():TextStyle=>{
      const rtl=state.direction===2;
      const alignment=[rtl?1:0,rtl?0:1,0,1,0.5][state.textAlign];
      return [state.family,state.fontSize,state.bold,state.italic,alignment,state.textBaseline,rtl?1:0];
    };
    const textValue=(value:string)=>String(value).replace(/[\t\n\f\r]/g,' ');
    const imageSource=(source:ImageSource)=>{
      if(!source||typeof source!=='object')throw new TypeError('Expected a Canvas or GPU texture');
      const texture='flush' in source?source.flush():'texture' in source?source.texture:source;
      if(typeof texture?.createView!=='function')throw new TypeError('Expected a Canvas or GPU texture');
      const premultiplied='flush' in source||('premultiplied' in source&&source.premultiplied===true);
      return {texture:life.unwrap(texture),premultiplied};
    };
    const withPath=<T>(path:CanvasPath2D|undefined, run:()=>T):T=>{
      if(!path)return run();
      surface.pushPath();
      try {
        replayCanvasPath(path,{...context,svg:value=>surface.svgPath(value)});
        return run();
      } finally {surface.popPath();}
    };
    const context={
      get canvas(){return owner??canvas;},
      getContextAttributes(){return {alpha:true,colorSpace:'srgb',colorType:'unorm8',
        desynchronized:false,willReadFrequently:false};},
      isContextLost(){return status.lost;},
      get fillStyle(){return state.fillStyle;},
      set fillStyle(value:Style){
        if(value instanceof CanvasGradient||value instanceof CanvasPattern){state.fillStyle=value;return;}
        const argb=parseColor(value);
        if(argb===undefined)return;
        state.fillStyle=serializeCanvasColor(argb);
        state.argb=argb;
      },
      get strokeStyle(){return state.strokeStyle;},
      set strokeStyle(value:Style){
        if(value instanceof CanvasGradient||value instanceof CanvasPattern){state.strokeStyle=value;return;}
        const argb=parseColor(value);
        if(argb!==undefined){state.strokeStyle=serializeCanvasColor(argb);state.strokeArgb=argb;}
      },
      get lineWidth(){return state.lineWidth;},
      set lineWidth(value:number){if(positive(value))state.lineWidth=value;},
      get lineCap(){return caps[state.lineCap];},
      set lineCap(value:typeof caps[number]){const i=caps.indexOf(value);if(i>=0)state.lineCap=i;},
      get lineJoin(){return joins[state.lineJoin];},
      set lineJoin(value:typeof joins[number]){const i=joins.indexOf(value);if(i>=0)state.lineJoin=i;},
      get miterLimit(){return state.miterLimit;},
      set miterLimit(value:number){if(positive(value))state.miterLimit=value;},
      get lineDashOffset(){return state.dashOffset;},
      set lineDashOffset(value:number){if(Number.isFinite(Math.fround(value)))state.dashOffset=value;},
      setLineDash(segments:Iterable<number>){
        const dash=Array.from(segments);
        if(dash.some(value=>!Number.isFinite(Math.fround(value))||value<0))return;
        state.dash=new Float32Array(dash.length%2?dash.concat(dash):dash);
      },
      getLineDash(){return Array.from(state.dash);},
      get imageSmoothingEnabled(){return state.smoothing;},
      set imageSmoothingEnabled(value:boolean){state.smoothing=Boolean(value);},
      get imageSmoothingQuality(){return smoothingQualities[state.smoothingQuality];},
      set imageSmoothingQuality(value:typeof smoothingQualities[number]){
        const i=smoothingQualities.indexOf(value);if(i>=0)state.smoothingQuality=i;
      },
      get font(){return state.font;},
      set font(value:string){
        const style=typeof value==='string'&&fontSettings(value);
        if(style)Object.assign(state,style);
      },
      get textAlign(){return textAlignments[state.textAlign];},
      set textAlign(value:typeof textAlignments[number]){
        const i=textAlignments.indexOf(value);if(i>=0)state.textAlign=i;
      },
      get textBaseline(){return textBaselines[state.textBaseline];},
      set textBaseline(value:typeof textBaselines[number]){
        const i=textBaselines.indexOf(value);if(i>=0)state.textBaseline=i;
      },
      get direction(){return directions[state.direction];},
      set direction(value:typeof directions[number]){
        const i=directions.indexOf(value);if(i>=0)state.direction=i;
      },
      measureText(text:string){
        const result=surface.measureText(textValue(text),textStyle());
        if(!result)throw new Error('Could not shape Canvas text');
        return result;
      },
      fillText(text:string,x:number,y:number,maxWidth?:number){
        if(!finite(x,y)||maxWidth!==undefined&&!positive(maxWidth))return;
        surface.drawText(textValue(text),textStyle(),[x,y,maxWidth??0],paint(),false);
      },
      strokeText(text:string,x:number,y:number,maxWidth?:number){
        if(!finite(x,y)||maxWidth!==undefined&&!positive(maxWidth))return;
        surface.drawText(textValue(text),textStyle(),[x,y,maxWidth??0],strokePaint(),true);
      },
      get globalAlpha(){return state.alpha;},
      set globalAlpha(value:number){if(Number.isFinite(value)&&value>=0&&value<=1)state.alpha=value;},
      get globalCompositeOperation(){return state.composite;},
      set globalCompositeOperation(value:string){if(Object.hasOwn(composites,value))state.composite=value;},
      get shadowBlur(){return state.shadowBlur;},
      set shadowBlur(value:number){if(value>=0&&Number.isFinite(Math.fround(value)))state.shadowBlur=value;},
      get shadowOffsetX(){return state.shadowX;},
      set shadowOffsetX(value:number){if(Number.isFinite(Math.fround(value)))state.shadowX=value;},
      get shadowOffsetY(){return state.shadowY;},
      set shadowOffsetY(value:number){if(Number.isFinite(Math.fround(value)))state.shadowY=value;},
      get shadowColor(){return state.shadowColor;},
      set shadowColor(value:string){
        const argb=parseColor(value);
        if(argb!==undefined){state.shadowColor=serializeCanvasColor(argb);state.shadowArgb=argb;}
      },
      get filter(){return state.filter;},
      set filter(value:string){
        if(typeof value!=='string')return;
        const parsed=parseCanvasFilter(value);
        if(parsed){state.filter=value;state.filters=parsed;}
      },
      createLinearGradient(x0:number,y0:number,x1:number,y1:number){
        if(!finite(x0,y0,x1,y1))throw new TypeError('Expected finite gradient coordinates');
        return new CanvasGradient(0,[x0,y0,x1,y1,0,0],state.matrix,parseColor);
      },
      createRadialGradient(x0:number,y0:number,r0:number,x1:number,y1:number,r1:number){
        if(!finite(x0,y0,r0,x1,y1,r1))throw new TypeError('Expected finite gradient coordinates');
        if(r0<0||r1<0)throw new RangeError('Negative gradient radius');
        return new CanvasGradient(1,[x0,y0,r0,x1,y1,r1],state.matrix,parseColor);
      },
      createConicGradient(start:number,x:number,y:number){
        if(!finite(start,x,y))throw new TypeError('Expected finite gradient coordinates');
        return new CanvasGradient(2,[x,y,start%fullTurn,0,0,0],state.matrix,parseColor);
      },
      createPattern(source:ImageSource,repetition:string|null='repeat'){
        repetition=repetition||'repeat';
        if(!['repeat','repeat-x','repeat-y','no-repeat'].includes(repetition))throw new SyntaxError('Invalid pattern repetition');
        const {texture,premultiplied}=imageSource(source);
        if(!(texture.usage&GPUTextureUsage.COPY_SRC))throw new TypeError('Pattern source requires COPY_SRC usage');
        const size=[texture.width,texture.height];
        const snapshot=device.createTexture({size,format:texture.format,
          usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});
        try {
          const encoder=device.createCommandEncoder();
          encoder.copyTextureToTexture({texture},{texture:snapshot},size);
          device.queue.submit([encoder.finish()]);
        } catch(error){snapshot.destroy();throw error;}
        life.trackResource(snapshot,destroyTexture);
        return new CanvasPattern(snapshot,premultiplied,repetition==='repeat'||repetition==='repeat-x',
          repetition==='repeat'||repetition==='repeat-y');
      },
      save(){surface.save();stack.push({...state});},
      restore(){const saved=stack.pop();if(saved){surface.restore();state=saved;}},
      reset(){surface.reset();stack.length=0;state=initialState();},
      getTransform(){
        const [a,b,c,d,e,f]=state.matrix;
        return {a,b,c,d,e,f,m11:a,m12:b,m21:c,m22:d,m41:e,m42:f,is2D:true,
          isIdentity:a===1&&b===0&&c===0&&d===1&&e===0&&f===0};
      },
      setTransform(...args:Matrix|[DOMMatrix2DInit?]){
        if(args.length===6)setTransform(...args);
        else setTransform(...canvasMatrix(args[0]));
      },
      resetTransform(){setTransform(...identity);},
      transform,
      translate(x:number,y:number){transform(1,0,0,1,x,y);},
      scale(x:number,y:number){transform(x,0,0,y,0,0);},
      rotate(radians:number){
        const c=Math.cos(radians),s=Math.sin(radians);
        transform(c,s,-s,c,0,0);
      },
      beginPath(){surface.beginPath();},
      moveTo(x:number,y:number){surface.moveTo(...point(x,y));},
      lineTo(x:number,y:number){surface.lineTo(...point(x,y));},
      quadraticCurveTo(x1:number,y1:number,x:number,y:number){
        surface.quadraticCurveTo(...point(x1,y1),...point(x,y));
      },
      bezierCurveTo(x1:number,y1:number,x2:number,y2:number,x:number,y:number){
        surface.bezierCurveTo(...point(x1,y1),...point(x2,y2),...point(x,y));
      },
      closePath(){surface.closePath();},
      ellipse(x:number,y:number,rx:number,ry:number,rotation:number,start:number,end:number,ccw=false){
        if(!finite(x,y,rx,ry,rotation,start,end))return;
        if(rx<0||ry<0)throw new RangeError('Negative ellipse radius');
        let sweep=end-start;
        if(!ccw&&sweep>=fullTurn)sweep=fullTurn;
        else if(ccw&&sweep<=-fullTurn)sweep=-fullTurn;
        else if(ccw&&sweep>0)sweep=sweep%fullTurn===0?-fullTurn:sweep%fullTurn-fullTurn;
        else if(!ccw&&sweep<0)sweep=sweep%fullTurn===0?fullTurn:sweep%fullTurn+fullTurn;
        surface.ellipse(x,y,rx,ry,rotation%fullTurn,start%fullTurn,sweep);
      },
      arc(x:number,y:number,radius:number,start:number,end:number,ccw=false){
        context.ellipse(x,y,radius,radius,0,start,end,ccw);
      },
      arcTo(x1:number,y1:number,x2:number,y2:number,radius:number){
        if(!finite(x1,y1,x2,y2,radius))return;
        if(radius<0)throw new RangeError('Negative arcTo radius');
        surface.arcTo(x1,y1,x2,y2,radius);
      },
      rect(x:number,y:number,w:number,h:number){
        if(!finite(x,y,w,h))return;
        surface.moveTo(...point(x,y));
        surface.lineTo(...point(x+w,y));
        surface.lineTo(...point(x+w,y+h));
        surface.lineTo(...point(x,y+h));
        surface.closePath();
      },
      roundRect(x:number,y:number,w:number,h:number,radii?:CanvasRadii){
        const rounded=roundedRect(x,y,w,h,radii);
        if(rounded)surface.roundRect(rounded.values,rounded.counterclockwise);
      },
      fill(pathOrRule:CanvasPath2D|FillRule='nonzero',rule:FillRule='nonzero'){
        const path=pathOrRule instanceof CanvasPath2D?pathOrRule:undefined;
        const evenOdd=useEvenOdd(typeof pathOrRule==='string'?pathOrRule:rule);
        withPath(path,()=>surface.fill(paint(),evenOdd));
      },
      stroke(path?:CanvasPath2D){withPath(path,()=>surface.stroke(strokePaint()));},
      clip(pathOrRule:CanvasPath2D|FillRule='nonzero',rule:FillRule='nonzero'){
        const path=pathOrRule instanceof CanvasPath2D?pathOrRule:undefined;
        const evenOdd=useEvenOdd(typeof pathOrRule==='string'?pathOrRule:rule);
        withPath(path,()=>surface.clip(evenOdd));
      },
      isPointInPath(...args:[number,number,FillRule?]|[CanvasPath2D,number,number,FillRule?]):boolean{
        if(typeof args[0]==='number')return surface.isPointInPath(args[0],args[1],useEvenOdd((args[2]??'nonzero') as FillRule));
        const [path,x,y,rule='nonzero']=args as [CanvasPath2D,number,number,FillRule?];
        return withPath(path,()=>surface.isPointInPath(x,y,useEvenOdd(rule)));
      },
      isPointInStroke(...args:[number,number]|[CanvasPath2D,number,number]):boolean{
        if(typeof args[0]==='number')return surface.isPointInStroke(args[0],args[1],strokePaint());
        const [path,x,y]=args as [CanvasPath2D,number,number];
        return withPath(path,()=>surface.isPointInStroke(x,y,strokePaint()));
      },
      strokeRect(x:number,y:number,w:number,h:number){surface.strokeRect(x,y,w,h,strokePaint());},
      fillRect(x:number,y:number,w:number,h:number){surface.fillRect(x,y,w,h,paint());},
      clearRect(x:number,y:number,w:number,h:number){surface.clearRect(x,y,w,h);},
      createImageData(a:number|CanvasImageData,b?:number,settings?:ImageDataSettings){
        if(a instanceof CanvasImageData)return new CanvasImageData(a.width,a.height);
        return new CanvasImageData(Math.abs(Math.trunc(a)),Math.abs(Math.trunc(b!)),settings);
      },
      getImageData(x:number,y:number,w:number,h:number,settings?:ImageDataSettings){
        const rect=pixelRect(x,y,w,h);
        const image=new CanvasImageData(rect.width,rect.height,settings);
        const left=Math.max(0,rect.x),top=Math.max(0,rect.y);
        const right=Math.min(width,rect.x+rect.width),bottom=Math.min(height,rect.y+rect.height);
        if(right<=left||bottom<=top)return image;
        const rowBytes=(right-left)*4;
        const data=surface.readPixels(left,top,right-left,bottom-top);
        for(let row=top;row<bottom;row++){
          const src=(row-top)*rowBytes;
          const offset=((row-rect.y)*rect.width+left-rect.x)*4;
          image.data.set(data.subarray(src,src+rowBytes),offset);
        }
        return image;
      },
      putImageData(image:CanvasImageData,x:number,y:number,dirtyX=0,dirtyY=0,dirtyW=image.width,dirtyH=image.height){
        if(!(image instanceof CanvasImageData))throw new TypeError('Expected ImageData');
        if(!finite(x,y))return;
        x=Math.trunc(x);y=Math.trunc(y);
        const dirty=pixelRect(dirtyX,dirtyY,dirtyW,dirtyH);
        const left=Math.max(0,dirty.x,-x),top=Math.max(0,dirty.y,-y);
        const right=Math.min(image.width,dirty.x+dirty.width,width-x);
        const bottom=Math.min(image.height,dirty.y+dirty.height,height-y);
        if(right<=left||bottom<=top)return;
        const rowBytes=(right-left)*4;
        const bytes=new Uint8Array(rowBytes*(bottom-top));
        for(let row=top;row<bottom;row++){
          const offset=(row*image.width+left)*4;
          bytes.set(image.data.subarray(offset,offset+rowBytes),(row-top)*rowBytes);
        }
        surface.writePixels(x+left,y+top,right-left,bottom-top,bytes);
      },
      _tint:undefined as number[]|undefined,
      drawImage(source:ImageSource,...args:[number,number]|[number,number,number,number]|
        [number,number,number,number,number,number,number,number]){
        const {texture:sourceTexture,premultiplied}=imageSource(source);
        if(!finite(...args))return;
        const iw=sourceTexture.width,ih=sourceTexture.height;
        let [sx,sy,sw,sh,dx,dy,dw,dh]=args.length===8?args:
          [0,0,iw,ih,args[0],args[1],args[2]??iw,args[3]??ih];
        if(sw<0){sx+=sw;sw=-sw;} if(sh<0){sy+=sh;sh=-sh;}
        if(dw<0){dx+=dw;dw=-dw;} if(dh<0){dy+=dh;dh=-dh;}
        if(!sw||!sh||!dw||!dh)return;
        const left=Math.max(0,sx),top=Math.max(0,sy);
        const right=Math.min(iw,sx+sw),bottom=Math.min(ih,sy+sh);
        if(right<=left||bottom<=top)return;
        surface.drawImage(sourceTexture,[left,top,right-left,bottom-top,
          dx+(left-sx)*dw/sw,dy+(top-sy)*dh/sh,(right-left)*dw/sw,(bottom-top)*dh/sh,state.alpha,
          composites[state.composite]],
        premultiplied,sampling(),effects(),context._tint);
        if('flush' in source && sourceTexture!==texture){
          let pending=readers.get(sourceTexture);
          if(!pending)readers.set(sourceTexture,pending=new Set());
          pending.add(reader);
          sources.add(sourceTexture);
        }
      },
    };
    // Drain dependent canvases before the first mutation, including self-copies.
    for(const key of ['reset','clearRect','fillRect','strokeRect','fill','stroke','drawImage','fillText','strokeText','putImageData'] as const){
      const paint=context[key];
      Object.defineProperty(context,key,{configurable:true,writable:true,value:(...args:unknown[])=>{
        beforeTextureWrite(texture);
        dirty=true;
        try{return Reflect.apply(paint,context,args);}
        finally{dirty=true;}
      }});
    }
    const canvas={
      dispose, addFont(name:string,bytes:Uint8Array){surface.addFont(name,bytes);},
      width,height,
      getContext(kind:string){return kind==='2d'?context:null;},
      flush(){flush();return texture;},
    };
    life.trackResource(canvas,disposeCanvas);
    return borrowed?canvas:life.guard(canvas);
  });
}

export function canvasImageDecoder(device:GPUDevice,life:SketchLifetime,Surface:GraphiteConstructor,temporary=false){
  return (encoded:Uint8Array)=>life.run(()=>{
    const {width,height,bytes}=Surface.decodeImage(encoded);
    if(width>device.limits.maxTextureDimension2D||height>device.limits.maxTextureDimension2D){
      throw new RangeError('Decoded image exceeds the device texture limit');
    }
    const texture=device.createTexture({size:[width,height],format:'rgba8unorm',
      usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.COPY_SRC});
    try{device.queue.writeTexture({texture},bytes,{bytesPerRow:width*4},[width,height]);}
    catch(error){texture.destroy();throw error;}
    if(!temporary)life.trackResource(texture,destroyTexture);
    return life.guard({texture,width,height,premultiplied:true});
  });
}
