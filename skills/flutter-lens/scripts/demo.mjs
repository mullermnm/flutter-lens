import {cp,mkdtemp,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {run} from './core.mjs';
import {render} from './index.mjs';

export async function renderDemo({runner=run}={}){
  const root=await mkdtemp(path.join(os.tmpdir(),'flutter-lens-demo-'));
  try{
    await cp(new URL('../fixtures/demo/',import.meta.url),root,{recursive:true});
    await runner('flutter',['pub','get'],{cwd:root});
    const result=await render({root,trusted:true,file:'lib/screen.dart',widget:'DemoScreen',device:'compact',pixelRatio:1},{runner});
    return {...result,demo:true};
  }finally{
    await rm(root,{recursive:true,force:true});
  }
}
