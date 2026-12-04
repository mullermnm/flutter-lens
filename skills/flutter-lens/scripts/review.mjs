import {mkdir,mkdtemp,readFile,stat,writeFile} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {projectRoot,resolveInside} from './core.mjs';
import {render} from './index.mjs';
import {readPng,comparePng,inspectPng} from './png.mjs';
import {constructorExpression} from './constructor-args.mjs';
import {validateSteps,validateEnvironment} from './flutter.mjs';

export async function review(input,{renderer=render,signal,includeDiff=true}={}){
 if(input.trusted!==true)throw new Error('Explicit trusted project required.');
 const {reference,threshold=8,...opts}=input;
 if(!reference)throw new Error('Provide a project-relative reference PNG.');
 const root=await projectRoot(input.root??'.');
 if(!Number.isInteger(threshold)||threshold<0||threshold>255)throw new Error('Invalid comparison threshold.');
 const baseline=await readPng(await resolveInside(root,reference));
 const expected=inspectPng(baseline);
 const current=await renderer({...opts,root,diagnostics:true},{signal});
 const {image,...metadata}=current;
 try{
  const {image:diff,...comparison}=comparePng(baseline,image,{threshold,makeDiff:includeDiff});
  return {image,diff,metadata,comparison,reference:{file:reference,width:expected.width,height:expected.height,sha256:expected.sha256},note:'Pixel differences are evidence, not a design-quality score. Inspect both PNGs'+(diff?' and the diff.':'.')};
 }catch(e){
  return {image,metadata,comparisonError:String(e.message??e),reference:{file:reference,width:expected.width,height:expected.height,sha256:expected.sha256},note:'Actual preview succeeded; reference comparison unavailable. Align viewport and PNG format.'};
 }
}

export function validateCases(value){
 if(!Array.isArray(value)||value.length<1||value.length>8)throw new Error('Provide 1–8 preview cases.');
 const names=new Set();
 const allowed=['name','file','widget','fixture','constructorArgs','steps','scenario','device','theme','width','height','pixelRatio','settleMs','fontFile','textScale','direction','safeArea','elements','includeText','diagnostics'];
 return value.map(c=>{
  if(!c||typeof c!=='object'||Array.isArray(c)||Object.keys(c).some(k=>!allowed.includes(k)))throw new Error('Unknown case field.');
  if(typeof c.name!=='string'||!/^[a-z][a-z0-9-]{0,39}$/.test(c.name)||names.has(c.name))throw new Error('Case names must be unique lowercase identifiers, max 40 characters.');
  names.add(c.name);
  if(c.fixture!==undefined?(typeof c.fixture!=='string'||c.file!==undefined||c.widget!==undefined):(typeof c.file!=='string'||typeof c.widget!=='string'))throw new Error('Case '+c.name+': provide fixture or file/widget.');
  if(c.fixture!==undefined&&c.constructorArgs!==undefined)throw new Error('Constructor args require direct widget.');
  constructorExpression(c.constructorArgs);
  if(c.steps!==undefined)validateSteps(c.steps);
  validateEnvironment(c);
  return {...c};
 });
}
export async function renderCases({root='.',trusted,cases,outDir},{renderer=render,signal}={}){
 if(trusted!==true)throw new Error('Explicit trusted project required.');
 root=await projectRoot(root);
 if(typeof cases==='string'){
  const file=await resolveInside(root,cases);if(!(await stat(file)).isFile()||(await stat(file)).size>64000)throw new Error('Case file must be at most 64 KB.');
  cases=JSON.parse(await readFile(file,'utf8'));
 }
 cases=validateCases(cases);
 const dir=outDir?path.resolve(outDir):await mkdtemp(path.join(os.tmpdir(),'lens-cases-'));
 if(outDir)await mkdir(dir);
 const results=[];
 const started=performance.now();
 for(const {name,...spec} of cases){
  if(signal?.aborted)throw new Error('Case batch cancelled.');
  const start=performance.now();
  try{
   const {image,...meta}=await renderer({...spec,root,trusted:true,framework:'flutter',diagnostics:spec.diagnostics??true},{signal});
   const output=path.join(dir,name+'.png');await writeFile(output,image,{flag:'wx'});
   results.push({name,ok:true,path:output,...meta,elapsedMs:Math.round(performance.now()-start)});
  }catch(e){results.push({name,ok:false,error:String(e.message??e).slice(0,4000),elapsedMs:Math.round(performance.now()-start)});}
 }
 const manifest={ok:results.every(r=>r.ok),directory:dir,elapsedMs:Math.round(performance.now()-started),results,note:'Each case renders independently. Timings include test startup; no cache or speedup claim.'};
 await writeFile(path.join(dir,'manifest.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});return manifest;
}
