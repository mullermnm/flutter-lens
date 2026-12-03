import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {resolveInside} from './core.mjs';
const MAX_BYTES=8*1024*1024;
export async function fingerprintFiles(root,files){
 const output={};
 for(const file of [...new Set(files)].sort()){
  try{
   const target=await resolveInside(root,file),info=await stat(target);
   if(!info.isFile()||info.size>MAX_BYTES){output[file]={status:'skipped-size-or-type'};continue;}
   const data=await readFile(target);
   if(data.length>MAX_BYTES){output[file]={status:'skipped-size'};continue;}
   output[file]={status:'hashed',sha256:createHash('sha256').update(data).digest('hex')};
  }catch(e){output[file]={status:e.code==='ENOENT'?'missing':'unavailable'};}
 }
 return output;
}
export function sameFingerprints(a,b){return JSON.stringify(a)===JSON.stringify(b);}
export function renderInputFiles(input){
 return ['pubspec.yaml','pubspec.lock','.dart_tool/package_config.json',input.fixture??input.file,input.fontFile,input.scenario].filter(x=>typeof x==='string'&&x.length>0);
}
