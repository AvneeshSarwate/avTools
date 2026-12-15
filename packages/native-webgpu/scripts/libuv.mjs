// Reproducible, static libuv. No Homebrew dependency in shipped plugins.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {prepareLibuv} from './pinned.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const {libuv:pin}=JSON.parse(readFileSync(resolve(root,'native-manifest.json'),'utf8'));
const base=resolve(root,'build/libuv'),source=resolve(base,`libuv-v${pin.version}`),out=resolve(base,'out');
mkdirSync(base,{recursive:true});
const run=(command,args)=>execFileSync(command,args,{stdio:'inherit'});
prepareLibuv();
run('cmake',['-S',source,'-B',out,'-G','Ninja','-DCMAKE_BUILD_TYPE=Release','-DLIBUV_BUILD_SHARED=OFF','-DLIBUV_BUILD_TESTS=OFF','-DLIBUV_BUILD_BENCH=OFF','-DCMAKE_OSX_ARCHITECTURES=arm64','-DCMAKE_OSX_DEPLOYMENT_TARGET=15.0','-DCMAKE_POSITION_INDEPENDENT_CODE=ON']);
run('cmake',['--build',out,'--target','uv_a','-j',process.env.AVTOOLS_BUILD_JOBS??'6']);
writeFileSync(resolve(base,'VERSION'),pin.version+'\n');
