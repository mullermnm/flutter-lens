import {mkdtemp,stat,readFile,rm,realpath} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {resolveInside,normalizeViewport,run} from '../../skills/flutter-lens/scripts/core.mjs';
import {renderCompose} from '../../skills/flutter-lens/scripts/compose.mjs';

export async function renderRNViews(input,{runner=run,painter=renderCompose}={}){
  if(input.trusted!==true)throw Error('Explicit trusted: true required; this runs project code.');
  const root=await realpath(input.root??process.cwd());
  const fixture=await resolveInside(root,input.fixture);
  if(!/\.(jsx?|tsx?)$/.test(fixture)||!(await stat(fixture)).isFile())throw Error('Expected a JS/TS component fixture.');
  const jest=await resolveInside(root,'node_modules/jest/bin/jest.js');
  const capture=await resolveInside(root,'capture.test.js');
  const viewport=normalizeViewport(input),theme=input.theme??'light';
  if(!['light','dark'].includes(theme)||![1,2,3].includes(viewport.pixelRatio))throw Error('Unsupported theme or pixel ratio.');
  const tmp=await mkdtemp(path.join(os.tmpdir(),'lens-rn-views-'));
  try{
    const tree=path.join(tmp,'tree.json');
    await runner(process.execPath,[jest,'--runInBand','--runTestsByPath',capture],{cwd:root,timeout:120000,env:{...process.env,LENS_RN_FIXTURE:fixture,LENS_RN_TREE:tree,LENS_RN_THEME:theme}});
    const info=await stat(tree);
    if(!info.isFile()||info.size>2_000_000)throw Error('Invalid or oversized React tree.');
    const parsed=JSON.parse(await readFile(tree,'utf8'));
    if(!parsed||!['View','ScrollView'].includes(parsed.type))throw Error('Expected a View or ScrollView root.');
    const androidRoot=fileURLToPath(new URL('../../examples/compose/',import.meta.url));
    const result=await painter({root:androidRoot,trusted:true,gradleTask:':app:testDebugUnitTest',testClass:'example.lens.RNViewsPreviewTest',...viewport,theme},{runner:(cmd,args,opts)=>runner(cmd,args,{...opts,env:{...opts.env,LENS_RN_TREE:tree}})});
    return {...result,framework:'react-native-android-preview',warnings:['Experimental React Native test-renderer capture and Android native widget reconstruction; NOT the Fabric runtime.','Limited styles, local PNG data URI images, no native modules, interaction or iOS. Unsupported host types and styles fail rather than silently approximating them.','Compare against an actual device before relying on fidelity.']};
  }finally{await rm(tmp,{recursive:true,force:true});}
}
