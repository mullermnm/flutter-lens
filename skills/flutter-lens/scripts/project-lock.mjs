import {mkdir,writeFile,readFile,rm,realpath,lstat,stat} from 'node:fs/promises';
import path from 'node:path';
import {randomUUID} from 'node:crypto';

// A cross-process, project-local lock. Never steal a lock on an elapsed timer:
// a slow but live compiler may still own it. Crashes require explicit recovery.
export async function withProjectLock(root,fn,{signal,waitMs=120000}={}){
 root=await realpath(root);
 const lock=path.join(root,'.flutter-lens-render.lock'),token=randomUUID();
 const deadline=Date.now()+waitMs;
 while(true){
  if(signal?.aborted)throw Error('Render cancelled while waiting for project lock.');
  try{await mkdir(lock);break;}
  catch(e){
   if(e.code!=='EEXIST')throw e;
   let info;try{info=await lstat(lock);}catch(err){if(err.code==='ENOENT')continue;throw err;}
   if(!info.isDirectory()||info.isSymbolicLink())throw Error('Unsafe project render lock path.');
   if(Date.now()>=deadline)throw Error('Project render lock is busy. If a previous process crashed, verify no renderer or compiler is running before removing .flutter-lens-render.lock.');
   await new Promise(r=>setTimeout(r,Math.min(100,Math.max(1,deadline-Date.now()))));
  }
 }
 const owner=path.join(lock,'owner.json');
 try{await writeFile(owner,JSON.stringify({pid:process.pid,token,createdAt:new Date().toISOString()}),{flag:'wx'});}
 catch(e){await rm(lock,{recursive:true,force:true});throw e;}
 try{
  if(signal?.aborted)throw Error('Render cancelled.');
  return await fn();
 }finally{
  // Never remove a lock that has been replaced by a different owner.
  try{const info=await lstat(lock);if(info.isDirectory()&&!info.isSymbolicLink()&&JSON.parse(await readFile(owner,'utf8')).token===token)await rm(lock,{recursive:true,force:true});}catch{}
 }
}
