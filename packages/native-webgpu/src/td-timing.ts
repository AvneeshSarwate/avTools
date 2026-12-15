import * as timing from '../../core-timing/mod.ts';
const g=globalThis as any;
// The embedding brands only lifetime proxies created here. Dawn reads the
// original WebIDL dictionaries and recognizes handles at interface conversion.
const guardGPU: <T extends object>(target: T, handler: ProxyHandler<T>) => T = g.__avGuardGPU;
delete g.__avGuardGPU;
// Array helpers intentionally update the caller's array in place.
const mutatesArray=new Set<PropertyKey>(['append','reverse','shorten','splice','arrayCopy','shuffle']);
const destroyResource=(object:{destroy():void})=>object.destroy();
const scopes=new Map<number,SketchLifetime>();
/** Ownership is propagated by V8 through promises; host callbacks capture it too. */
export class SketchLifetime {
  readonly id:number=g.__hostRegister();
  active=true;
  error='';
  private roots=new Set<timing.CancelablePromiseProxy<any>>();
  private cleanups: (()=>void)[]=[];
  // Keep user callbacks strong, but never make the lifetime registry the
  // owner of a GPU object. Dawn releases unreachable JS wrappers itself.
  private owners=new Map<WeakRef<object>,(owner:any)=>void>();
  private finalizers=new FinalizationRegistry<WeakRef<object>>(ref=>this.owners.delete(ref));
  private releases=new WeakMap<object,WeakRef<object>>();
  trackResource<T extends object>(owner:T,release:(owner:T)=>void){
    const ref=new WeakRef(owner);
    this.owners.set(ref,release);
    this.releases.set(owner,ref);
    this.finalizers.register(owner,ref,ref);
  }
  forget(owner:object){
    const ref=this.releases.get(owner);
    if(ref){this.finalizers.unregister(ref);this.owners.delete(ref);this.releases.delete(owner);}
  }
  alias(proxy:object,target:object){this.raw.set(proxy,target);}
  private shared?:GPUDevice;
  private copyExternal?:GPUQueue['copyExternalImageToTexture'];
  shareDevice(device:GPUDevice,copy:GPUQueue['copyExternalImageToTexture']){
    this.shared=device;
    this.copyExternal=copy;
    this.guard(device,'webgpu');
    this.guard(device.queue,'webgpu');
  }
  private async borrowDevice(descriptor:GPUDeviceDescriptor={}){
    const device=this.shared!;
    for(const feature of descriptor.requiredFeatures??[]){
      if(!device.features.has(feature))throw new TypeError('Unavailable shared device feature: '+feature);
    }
    for(const [key,value] of Object.entries(descriptor.requiredLimits??{})){
      if(value===undefined)continue;
      const limit=device.limits[key as keyof GPUSupportedLimits];
      if(typeof limit!=='number'||(key.startsWith('min')?value<limit:value>limit))
        throw new RangeError('Unavailable shared device limit: '+key);
    }
    return this.guard(device,'webgpu');
  }
  private disposing=false;
  /** Synchronous, reverse registration order; called before GPU resources expire. */
  onDispose(callback:()=>void){this.run(()=>{if(this.disposing)throw new Error('Sketch cleanup has already started');if(typeof callback!=='function')throw new TypeError('onDispose requires a function');this.cleanups.push(callback);});}
  constructor(){scopes.set(this.id,this);}
  run<T>(fn:()=>T):T {
    if(!this.active)throw new Error('Sketch generation has been disposed');
    const previous=g.__hostGeneration(this.id);
    try{return fn();}finally{g.__hostGeneration(previous);}
  }
  private track<T>(fn:()=>timing.CancelablePromiseProxy<T>){
    return this.run(()=>{
      const handle=fn();this.roots.add(handle);
      handle.then(()=>this.roots.delete(handle),error=>{
        this.roots.delete(handle);
        if(!handle.abortController.signal.aborted)this.fail(error);
      });
      return handle; // Preserve cancel(), cancelSafe(), handleCancel(), and context.
    });
  }
  readonly timing=Object.freeze({...timing,
    launch:((...args:Parameters<typeof timing.launch>)=>this.track(()=>timing.launch(...args))) as typeof timing.launch,
    launchBrowser:((...args:Parameters<typeof timing.launchBrowser>)=>this.track(()=>timing.launchBrowser(...args))) as typeof timing.launchBrowser,
    createAndLaunchContext:((...args:Parameters<typeof timing.createAndLaunchContext>)=>this.track(()=>timing.createAndLaunchContext(...args))) as typeof timing.createAndLaunchContext,
    cancelAllContexts:()=>this.cancelRoots(),
  });
  cancelRoots(){for(const root of [...this.roots])root.cancel();this.roots.clear();}
  fail(error:unknown){if(!this.active||this.error)return;this.error=String((error as any)?.stack??error);this.run(()=>this.cancelRoots());g.__hostInvalidate(this.id);g.__hostCancelFrames(this.id);}
  dispose(){
    if(!this.active)return;
    this.disposing=true;
    this.run(()=>this.cancelRoots());
    for(const cleanup of this.cleanups.splice(0).reverse()){
      try {const result:any=this.run(cleanup);if(result&&typeof result.then==='function'){result.catch(()=>{});throw new Error('onDispose callbacks must be synchronous');}}
      catch(error){console.error('Sketch cleanup failed:',String(error));}
    }
    for(const [ref,release] of Array.from(this.owners).reverse()){
      this.finalizers.unregister(ref);
      const owner=ref.deref();
      if(owner)try{release(owner);}catch(error){console.error('GPU cleanup failed:',String(error));}
    }
    this.owners.clear();

    g.__hostInvalidate(this.id);g.__hostCancelFrames(this.id);this.active=false;scopes.delete(this.id);
  }
  private wrapped=new WeakMap<object,any>();
  private raw=new WeakMap<object,any>();
  unwrap<T extends object>(value:T):T {return this.raw.get(value)??value;}
  /** Retained renderer/host functions fail before entering disposed native resources. */
  guard<T extends object>(value:T, api: 'webgpu' | 'default' = 'default'):T {
    const {wrapped,raw}=this;
    const unwrap=(value:any):any=>{
      if(!value||typeof value!=='object')return value;
      if(raw.has(value))return raw.get(value);
      if(api==='webgpu')return value;
      if(Array.isArray(value))return value.map(unwrap);
      if(Object.getPrototypeOf(value)===Object.prototype)return Object.fromEntries(Object.entries(value).map(([key,v])=>[key,unwrap(v)]));
      return value;
    };
    const wrap=(target:any):any=>{
      if(!target||typeof target!=='object'||ArrayBuffer.isView(target)||target instanceof ArrayBuffer)return target;
      if(target instanceof Promise)return target.then(wrap);
      if(raw.has(target))return target;
      if(wrapped.has(target))return wrapped.get(target);
      if(api!=='webgpu'&&this.shared&&target instanceof GPUTexture)return this.guard(target,'webgpu');
      const methods=new Map<PropertyKey,unknown>();
      const handler:ProxyHandler<any>={get:(object,key)=>{
        if(methods.has(key))return methods.get(key);
        // The host owns the one device until the generation is retired.
        if(this.shared&&api==='webgpu'){
          if(key==='requestDevice')return (desc?:GPUDeviceDescriptor)=>this.run(()=>this.borrowDevice(desc));
          if(object===this.shared && key==='destroy')return ()=>this.run(()=>{});
          if(key==='copyExternalImageToTexture' && object===this.shared.queue)
            return (...args:Parameters<GPUQueue['copyExternalImageToTexture']>)=>this.run(()=>this.copyExternal!(...args));
        }
        const result=this.run(()=>Reflect.get(object,key,object));
        if(typeof result!=='function')return wrap(result);
        if(!methods.has(key))methods.set(key,(...args:unknown[])=>this.run(()=>{
          if(api==='default'&&mutatesArray.has(key)&&!Array.isArray(object))return Reflect.apply(result,object,args);
          const value:any=Reflect.apply(result,object,args.length&&args.every(v=>typeof v!=='object')?args:args.map(unwrap));
          if((key==='createBuffer'||key==='createTexture')&&value&&typeof value.destroy==='function')this.trackResource(value,destroyResource);
          if(key==='destroy'){this.forget(object);}
          return wrap(value);
        }));
        return methods.get(key);
      },set:(object,key,value)=>this.run(()=>Reflect.set(object,key,unwrap(value),object))};
      const proxy=api==='webgpu' ? guardGPU(target,handler) : new Proxy(target,handler);
      wrapped.set(target,proxy);raw.set(proxy,target);return proxy;
    };
    return wrap(value);
  }

}
g.__hostError=(error:unknown,generation:number)=>{
  const scope=scopes.get(generation);
  if(scope)scope.fail(error);
  else if(generation===0){g.__avError=String((error as any)?.stack??error);g.__avBackgroundError=g.__avError;}
};
