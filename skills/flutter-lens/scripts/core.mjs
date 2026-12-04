import { readFile, realpath, stat, readdir } from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {parsePng} from './png.mjs';
export const rendererVersion='0.1.0-alpha.16';
export const devices = Object.freeze({phone:{width:390,height:844,pixelRatio:2},compact:{width:360,height:800,pixelRatio:2},tablet:{width:768,height:1024,pixelRatio:1}});
const pubspecName=/^\s*name:\s*([a-z][a-z0-9_]*)\s*(?:#.*)?$/m;
export function within(root,file){const r=path.relative(root,file);return r!=='..'&&!r.startsWith('..'+path.sep)&&!path.isAbsolute(r);}
export async function resolveInside(root,input){
  if(typeof input!=='string'||!input||path.isAbsolute(input))throw new Error('Use a relative project path.');
  root=await realpath(root);
  const target=await realpath(path.resolve(root,input));
  if(!within(root,target))throw new Error('Path escapes project root.');
  return target;
}
export async function projectRoot(root){
  const dir=await realpath(root);const yaml=await readFile(await resolveInside(dir,'pubspec.yaml'),'utf8');
  if(!pubspecName.test(yaml))throw new Error('Expected a Flutter project with a simple pubspec name.');
  return dir;
}
async function readPackageConfig(file){
  const config=JSON.parse(await readFile(file,'utf8'));
  if(!Array.isArray(config?.packages))throw new Error('Invalid package configuration.');
  return {file,packages:config.packages};
}
export async function flutterPackageConfig(root){
  const configName=path.join('.dart_tool','package_config.json');
  try{return await readPackageConfig(path.join(root,configName));}
  catch(error){if(error.code!=='ENOENT')throw error;}

  const pubspec=await readFile(await resolveInside(root,'pubspec.yaml'),'utf8');
  const name=pubspec.match(pubspecName)?.[1];
  if(name&&/^resolution:[ \t]*(?:workspace|'workspace'|"workspace")[ \t]*(?:#.*)?\r?$/m.test(pubspec)){
    for(let directory=root;directory!==path.dirname(directory);){
      directory=path.dirname(directory);
      try{
        const workspacePubspec=await readFile(await resolveInside(directory,'pubspec.yaml'),'utf8');
        if(!/^workspace:[ \t]*(?:\[|#|\r?$)/m.test(workspacePubspec))continue;
        const config=await readPackageConfig(await resolveInside(directory,configName));
        const member=config.packages.find(pkg=>pkg?.name===name);
        if(typeof member?.rootUri!=='string')continue;
        const memberPath=fileURLToPath(new URL(member.rootUri,pathToFileURL(config.file)));
        if(await realpath(memberPath)===root)return {...config,workspaceRoot:directory};
      }catch(error){if(error.code!=='ENOENT')throw error;}
    }
  }
  throw new Error('No package configuration found for this Flutter project.');
}
export function normalizeViewport(input={}){
  if(!Object.hasOwn(devices,input.device??'phone'))throw new Error('Unknown device.');
  const v={...devices[input.device??'phone']};
  for(const key of ['width','height','pixelRatio'])if(input[key]!==undefined)v[key]=input[key];
  if(!Number.isInteger(v.width)||!Number.isInteger(v.height)||v.width<100||v.height<100||v.width>1600||v.height>2400||!Number.isFinite(v.pixelRatio)||v.pixelRatio<1||v.pixelRatio>3||v.width*v.height*v.pixelRatio**2>12000000)throw new Error('Invalid or excessively large viewport.');
  return v;
}
export function checkPng(buffer){const {width,height}=parsePng(buffer);return {width,height};}
export function run(command,args,{cwd,timeout=120000,env=process.env,signal}={}){
  return new Promise((resolve,reject)=>{
    if(signal?.aborted)return reject(new Error('Render cancelled.'));
    let out='',err='',timedOut=false,cancelled=false;
    const win=process.platform==='win32'&&command==='flutter';
    if(win&&args.some(a=>!/^[-a-zA-Z0-9_./]+$/.test(a)))return reject(new Error('Unsafe Windows command argument.'));
    const child=spawn(win?'cmd.exe':command,win?['/d','/s','/c','flutter '+args.join(' ')]:args,{cwd,env,windowsHide:true,detached:process.platform!=='win32',stdio:['ignore','pipe','pipe']});
    child.stdout.on('data',x=>{out=(out+x).slice(-24000)});child.stderr.on('data',x=>{err=(err+x).slice(-24000)});
    function terminate(){
      try{
        if(!child.pid)return;
        if(process.platform==='win32'){
          const killer=spawn('taskkill',['/PID',String(child.pid),'/T','/F'],{windowsHide:true,stdio:'ignore'});
          killer.on('error',()=>{try{child.kill();}catch{}});
          killer.unref();
        }else process.kill(-child.pid,'SIGKILL');
      }catch{try{child.kill();}catch{}}
    }
    const onAbort=()=>{cancelled=true;terminate();};
    const timer=setTimeout(()=>{timedOut=true;terminate();},timeout);
    signal?.addEventListener('abort',onAbort,{once:true});
    if(signal?.aborted)onAbort();
    function cleanup(){clearTimeout(timer);signal?.removeEventListener('abort',onAbort);}
    child.once('error',e=>{cleanup();reject(new Error(command+': '+e.message));});
    child.once('close',code=>{cleanup();if(cancelled||timedOut||code!==0)reject(new Error((cancelled?'Render cancelled':timedOut?'Render timed out':command+' exited '+code)+'\n'+out+'\n'+err));else resolve({out,err});});
  });
}
// Best-effort lexical masking for discovery; not Dart AST resolution.
function maskDartNonCode(source){
 const masked=source.split('');
 const clear=(start,end)=>{for(let j=start;j<end;j++)if(masked[j]!=='\n'&&masked[j]!=='\r')masked[j]=' ';};
 let i=0;
 while(i<source.length){
  const start=i;
  if(source.startsWith('//',i)){
   i+=2;while(i<source.length&&source[i]!=='\n'&&source[i]!=='\r')i++;
  }else if(source.startsWith('/*',i)){
   i+=2;let depth=1;
   while(i<source.length&&depth){
    if(source.startsWith('/*',i)){depth++;i+=2;}
    else if(source.startsWith('*/',i)){depth--;i+=2;}
    else i++;
   }
  }else{
   const raw=source[i]==='r'&&['"',"'"].includes(source[i+1])&&(i===0||!/[A-Za-z0-9_$]/.test(source[i-1]));
   const quote=source[i+(raw?1:0)];
   if(quote!=='"'&&quote!=="'"){i++;continue;}
   if(raw)i++;
   const delimiter=source.startsWith(quote.repeat(3),i)?quote.repeat(3):quote;
   i+=delimiter.length;
   while(i<source.length){
    if(!raw&&source[i]==='\\'){i=Math.min(source.length,i+2);continue;}
    if(source.startsWith(delimiter,i)){i+=delimiter.length;break;}
    i++;
   }
  }
  clear(start,i);
 }
 return masked.join('');
}

export async function discover(root){
  root=await realpath(root);
  const lib=await resolveInside(root,'lib');const found=[];let scanned=0;
  async function walk(dir){for(const entry of (await readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){
    if(scanned>=1500||found.length>=300)return;
    if(entry.isSymbolicLink())continue;const p=path.join(dir,entry.name);
    if(entry.isDirectory())await walk(p);
    else if(entry.isFile()&&p.endsWith('.dart')&&!/\.(g|freezed)\.dart$/.test(p)){
      scanned++;if((await stat(p)).size>512000)continue;
      for(const m of maskDartNonCode(await readFile(p,'utf8')).matchAll(/\bclass\s+([A-Z]\w*)\s+extends\s+(?:[A-Za-z_]\w*\.)?(?:StatelessWidget|StatefulWidget|ConsumerWidget|ConsumerStatefulWidget|HookWidget|StatefulHookWidget|HookConsumerWidget|StatefulHookConsumerWidget)\b/g)){
        found.push({file:path.relative(root,p).split(path.sep).join('/'),widget:m[1],likelyScreen:/Page$|Screen$|View$/.test(m[1])});if(found.length>=300)break;
      }
    }
  }}
  await walk(lib);return found.sort((a,b)=>Number(b.likelyScreen)-Number(a.likelyScreen));
}
