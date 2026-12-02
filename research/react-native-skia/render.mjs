import {mkdtemp,readFile,realpath,stat,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {normalizeViewport,resolveInside,checkPng,run} from '../../skills/flutter-lens/scripts/core.mjs';

// Deliberately separate from ordinary React Native / Fabric support.
// Requires an explicitly authorized, headless-compatible Skia fixture.
export async function renderSkia(input,{runner=run}={}){
  if(input.trusted!==true)throw new Error('Rendering runs project code; explicit trust required.');
  const root=await realpath(input.root??process.cwd());
  const fixture=await resolveInside(root,input.fixture);
  if(!fixture.endsWith('.cjs')||!(await stat(fixture)).isFile())throw new Error('Expected a CommonJS .cjs Skia preview fixture.');
  const viewport=normalizeViewport(input),theme=input.theme??'light';
  if(!['light','dark'].includes(theme))throw new Error('Invalid theme.');
  const width=viewport.width*viewport.pixelRatio,height=viewport.height*viewport.pixelRatio;
  if(!Number.isInteger(width)||!Number.isInteger(height))throw new Error('Use integral physical pixel dimensions.');
  const tmp=await mkdtemp(path.join(os.tmpdir(),'lens-rnskia-'));
  try{
    const output=path.join(tmp,'preview.png');
    await runner(process.execPath,[fileURLToPath(new URL('./worker.cjs',import.meta.url)),fixture,output,JSON.stringify({viewport,theme})],{cwd:root,timeout:120000});
    const info=await stat(output);
    if(!info.isFile()||info.size>16000000)throw new Error('Invalid or excessively large PNG.');
    const image=await readFile(output),dimensions=checkPng(image);
    if(dimensions.width!==width||dimensions.height!==height)throw new Error('Unexpected screenshot dimensions.');
    return {framework:'react-native-skia',image,mimeType:'image/png',viewport,dimensions,warnings:['Research only: Skia canvas preview, NOT general React Native/Fabric screen capture.','Node CanvasKit CPU backend; native platform, fonts and GPU effects can differ.','Requires an explicit compatible fixture and preinstalled project dependencies.']};
  }finally{await rm(tmp,{recursive:true,force:true});}
}
