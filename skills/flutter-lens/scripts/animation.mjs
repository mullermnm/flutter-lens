import {mkdir,mkdtemp,writeFile} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {render} from './index.mjs';
import {validateFrameTimes} from './animation-times.mjs';
export async function captureAnimation(input,{renderer=render,signal}={}){
 if(input.trusted!==true)throw new Error('Explicit trusted project required.');
 if((input.framework??'flutter')!=='flutter')throw new Error('Animation sampling supports Flutter only.');
 const frameTimesMs=validateFrameTimes(input.frameTimesMs);
 const {outDir,...opts}=input;
 const {frames,image,...meta}=await renderer({...opts,frameTimesMs},{signal});
 if(!Array.isArray(frames)||frames.length!==frameTimesMs.length)throw new Error('Missing captured animation frames.');
 const dir=outDir?path.resolve(outDir):await mkdtemp(path.join(os.tmpdir(),'lens-animation-'));
 if(outDir)await mkdir(dir);
 const results=[];
 for(let i=0;i<frames.length;i++){
  const {image:png,...info}=frames[i];
  if(info.timeMs!==frameTimesMs[i])throw new Error('Unexpected animation sample time.');
  const file=path.join(dir,'frame-'+String(info.timeMs).padStart(4,'0')+'ms.png');
  await writeFile(file,png,{flag:'wx'});results.push({...info,path:file});
 }
 const manifest={...meta,directory:dir,frames:results,timing:'Relative synthetic widget-test time after initial settle and optional interaction steps; not device FPS.'};
 await writeFile(path.join(dir,'manifest.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
 return manifest;
}
