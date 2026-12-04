import {lstat,realpath,stat,writeFile,mkdir,mkdtemp} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {devices,within} from './core.mjs';
import {render} from './index.mjs';

export async function assertVacantOutput(output,option,message){
 try{await lstat(output);}
 catch(error){if(error.code==='ENOENT')return;throw error;}
 throw Object.assign(new Error('EEXIST: '+option+' already exists. '+message),{code:'EEXIST'});
}

export async function workspaceOutput(root,relative){
 if(typeof relative!=='string'||!relative||path.isAbsolute(relative)||/^[A-Za-z]:/.test(relative)||relative.includes('\\')||!relative.endsWith('.png')||relative.split('/').some(p=>!p||p==='.'||p==='..'||p.includes(':')))throw new Error('Use a forward-slash workspace-relative .png outputFile with an existing parent directory.');
 root=await realpath(root);
 const parent=await realpath(path.resolve(root,path.dirname(relative)));
 if(!within(root,parent)||!(await stat(parent)).isDirectory())throw new Error('Output path escapes project root or parent is not a directory.');
 const output=path.join(parent,path.basename(relative));
 await assertVacantOutput(output,'outputFile','Choose a new workspace-relative PNG path.');
 return output;
}
export async function saveWorkspacePng(root,relative,image){
 const output=await workspaceOutput(root,relative);
 await writeFile(output,image,{flag:'wx'});
 return output;
}
export function parseVariants(spec='phone:light,compact:dark,tablet:light'){
 if(typeof spec!=='string')throw new Error('Expected comma-separated device:theme variants.');
 const items=spec.split(',');
 if(items.length<1||items.length>6)throw new Error('Render matrix supports 1–6 variants.');
 const seen=new Set();
 return items.map(item=>{
  const [device,theme,...rest]=item.trim().split(':');
  if(rest.length||!Object.hasOwn(devices,device)||!['light','dark'].includes(theme)||seen.has(device+':'+theme))throw new Error('Invalid or duplicate matrix variant: '+item);
  seen.add(device+':'+theme);return {device,theme};
 });
}
export async function renderMatrix(input,{renderer=render}={}){
 if(input.trusted!==true)throw new Error('Explicit trusted: true is required.');
 if((input.framework??'flutter')==='flutter'&&input.fixture!==undefined)throw new Error('Flutter fixtures control theme; use named cases with explicit fixture files and devices instead of matrix.');
 const variants=parseVariants(input.variants);
 if(input.width!==undefined||input.height!==undefined||input.device!==undefined||input.theme!==undefined)throw new Error('Matrix variants determine device and theme; do not pass width, height, device or theme.');
 const dir=input.outDir?path.resolve(input.outDir):await mkdtemp(path.join(os.tmpdir(),'flutter-lens-matrix-'));
 if(input.outDir)await mkdir(dir); // Existing directories are intentionally rejected.
 const {variants:_,outDir:__,...base}=input,results=[];
 for(const variant of variants){
  const start=performance.now();
  try{
   const {image,...info}=await renderer({...base,...variant});
   const output=path.join(dir,variant.device+'-'+variant.theme+'.png');
   await writeFile(output,image,{flag:'wx'});
   results.push({ok:true,...variant,...info,path:output,elapsedMs:Math.round(performance.now()-start)});
  }catch(e){results.push({ok:false,...variant,error:String(e.message??e).slice(0,4000),elapsedMs:Math.round(performance.now()-start)});}
 }
 const manifest={ok:results.every(x=>x.ok),directory:dir,results};
 await writeFile(path.join(dir,'manifest.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
 return manifest;
}
