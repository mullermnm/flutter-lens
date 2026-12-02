import path from 'node:path';
import os from 'node:os';
import {realpath,stat,mkdtemp,readFile,rm} from 'node:fs/promises';
import {resolveInside,normalizeViewport,run,checkPng} from './core.mjs';

const taskPattern=/^:(?:[A-Za-z0-9_-]+:)*test[A-Za-z0-9_]*UnitTest$/;
const classPattern=/^(?:[A-Za-z_][A-Za-z0-9_]*\.)+[A-Za-z_][A-Za-z0-9_]*$/;
export async function renderCompose(input,{runner=run,platform=process.platform}={}){
  if(input.trusted!==true)throw new Error('Rendering executes project code. Explicit trusted: true is required.');
  if(!['linux','darwin'].includes(platform))throw new Error('Experimental Compose rendering currently requires Linux or macOS, JDK and Android SDK.');
  if(!taskPattern.test(input.gradleTask??'')||!classPattern.test(input.testClass??''))throw new Error('Provide an explicit Gradle unit-test task and fully qualified preview test class.');
  for(const key of ['file','widget','fixture','sources','settleMs','fontFile'])if(input[key]!==undefined)throw new Error('Compose uses gradleTask and testClass; unsupported option: '+key);
  const root=await realpath(input.root??process.cwd());
  if(!(await stat(root)).isDirectory())throw new Error('Expected a Gradle project directory.');
  const viewport=normalizeViewport(input),theme=input.theme??'light';
  if(![1,2,3].includes(viewport.pixelRatio)||!['light','dark'].includes(theme))throw new Error('Compose fixture requires integer pixel ratio 1, 2 or 3 and light or dark theme.');
  let wrapper;
  try{wrapper=await resolveInside(root,'gradlew');if(!(await stat(wrapper)).isFile())throw new Error('gradlew is not a file.');}
  catch(e){if(e.code!=='ENOENT')throw e;}
  const command=wrapper?'bash':'gradle';
  const args=[...(wrapper?[wrapper]:[]),input.gradleTask,'--tests',input.testClass,'--rerun-tasks','--no-daemon','--no-configuration-cache','--console=plain'];
  const tmp=await mkdtemp(path.join(os.tmpdir(),'lens-compose-'));
  try{
    const output=path.join(tmp,'capture.png');
    const env={...process.env,FLUTTER_LENS_PNG:output,FLUTTER_LENS_WIDTH:String(viewport.width),FLUTTER_LENS_HEIGHT:String(viewport.height),FLUTTER_LENS_PIXEL_RATIO:String(viewport.pixelRatio),FLUTTER_LENS_THEME:theme};
    await runner(command,args,{cwd:root,timeout:480000,env});
    let info;try{info=await stat(output);}catch(e){if(e.code==='ENOENT')throw new Error('Preview test did not write FLUTTER_LENS_PNG. Add the explicit Paparazzi fixture described in docs/UNIVERSAL-RENDERING.md.');throw e;}
    if(!info.isFile()||info.size>16000000)throw new Error('Invalid PNG output or size exceeds 16 MB.');
    const image=await readFile(output),dimensions=checkPng(image);
    if(dimensions.width!==viewport.width*viewport.pixelRatio||dimensions.height!==viewport.height*viewport.pixelRatio)throw new Error('Compose screenshot dimensions do not match requested viewport: '+JSON.stringify(dimensions));
    return {image,mimeType:'image/png',dimensions,framework:'compose',viewport,warnings:['Experimental Paparazzi/Layoutlib backend; real integration verification pending.','Requires an explicitly configured preview test and installed Android/Gradle tooling.','Not native-device parity. Existing Gradle tasks execute with local permissions.']};
  }finally{await rm(tmp,{recursive:true,force:true});}
}
export const composeAdapter={id:'compose',discover:async()=>{throw new Error('Compose discovery is not implemented; provide an explicit preview test class.');},render:renderCompose};
