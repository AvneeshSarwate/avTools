const numeric = /^([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)(%|deg|rad|grad|turn)?$/;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const byte = (x: number) => Math.round(clamp(x) * 255);
const argb = ([r, g, b]: number[], a: number) => (byte(a) << 24 | byte(r) << 16 | byte(g) << 8 | byte(b)) >>> 0;

function components(body: string, legacy: boolean) {
  const parts=body.split('/');
  if(parts.length>2)return;
  if(body.includes(',')){
    if(!legacy||parts.length>1)return;
    const values=body.split(',').map(value=>value.trim());
    if(values.length!==3&&values.length!==4)return;
    return {color:values.slice(0,3),alpha:values[3]??'1'};
  }
  const color=parts[0].trim().split(/\s+/);
  if(color.length!==3)return;
  return {color,alpha:parts[1]?.trim()??'1'};
}

function hueChannels(hue: number): number[] {
  const at=(offset:number)=>{
    const phase=(offset+hue*12)%12;
    return 1-clamp((Math.min(phase-3,9-phase)+1)/2);
  };
  return [at(0),at(8),at(4)];
}

export function parseCanvasColor(value:string,named:(name:string)=>number|undefined):number|undefined {
  if(typeof value!=='string')return;
  let text=value.trim().toLowerCase();
  if(text==='transparent')return 0;
  if(/^#[0-9a-f]{3,4}$/.test(text))text='#'+text.slice(1).split('').map(x=>x+x).join('');
  if(/^#[0-9a-f]{6}([0-9a-f]{2})?$/.test(text)){
    const rgb=parseInt(text.slice(1,7),16);
    const alpha=text.length===9?parseInt(text.slice(7),16):255;
    return (alpha<<24|rgb)>>>0;
  }
  const fn=text.match(/^(rgb|rgba|hsl|hsla|hwb|color)\(([^()]+)\)$/);
  if(!fn)return /^[a-z]+$/.test(text)?named(text):undefined;
  let [,kind,body]=fn;
  let space='srgb';
  if(kind==='color'){
    const qualified=body.trim().match(/^(srgb|srgb-linear)\s+(.+)$/);
    if(!qualified)return;
    [,space,body]=qualified;
  }
  const parts=components(body,/^(rgb|hsl)/.test(kind));
  if(!parts)return;
  const opacity=parts.alpha.match(numeric);
  if(!opacity||(opacity[2]&&opacity[2]!=='%'))return;
  const alpha=Number(opacity[1])/(opacity[2]?100:1);
  const parsed=parts.color.map(value=>value.match(numeric));
  if(!parsed[0]||!parsed[1]||!parsed[2])return;
  const values=parsed.map(value=>Number(value![1]));
  const units=parsed.map(value=>value![2]);
  if(!values.every(Number.isFinite)||!Number.isFinite(alpha))return;
  if(kind==='rgb'||kind==='rgba'||kind==='color'){
    if(units.some(unit=>unit&&unit!=='%'))return;
    let rgb=values.map((value,index)=>value/(units[index]?100:kind==='color'?1:255));
    if(space==='srgb-linear')rgb=rgb.map(value=>value<=0.0031308?12.92*value:1.055*Math.pow(value,1/2.4)-0.055);
    return argb(rgb,alpha);
  }
  if(units[0]==='%'||units[1]!=='%'||units[2]!=='%')return;
  const angle=values[0]/(units[0]==='turn'?1:units[0]==='rad'?Math.PI*2:units[0]==='grad'?400:360);
  const hue=((angle%1)+1)%1;
  const base=hueChannels(hue);
  const s=clamp(values[1]/100),l=clamp(values[2]/100);
  if(kind==='hwb'){
    if(s+l>=1)return argb([s/(s+l),s/(s+l),s/(s+l)],alpha);
    return argb(base.map(channel=>channel*(1-s-l)+s),alpha);
  }
  const chroma=(1-Math.abs(2*l-1))*s;
  return argb(base.map(channel=>(channel-0.5)*chroma+l),alpha);
}

export function serializeCanvasColor(packed:number):string {
  const rgb=(packed&0xffffff).toString(16).padStart(6,'0');
  if(packed>>>24===255)return '#'+rgb;
  const channels=[(packed>>>16)&255,(packed>>>8)&255,packed&255];
  const alpha=Number(((packed>>>24)/255).toFixed(3));
  return `rgba(${channels.join(', ')}, ${alpha})`;
}
