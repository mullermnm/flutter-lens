import {cp,mkdtemp,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {run} from './core.mjs';
import {render} from './index.mjs';

export async function renderDemo({runner=run}={}){
  const root=await mkdtemp(path.join(os.tmpdir(),'flutter-lens-demo-'));
  try{
    await cp(new URL('../fixtures/demo/',import.meta.url),root,{recursive:true});
    try{
      await runner('flutter',['pub','get'],{cwd:root});
    }catch(error){
      throw new Error(`Could not prepare the bundled Flutter demo. Run flutter --version in this terminal or agent shell. If that fails, install the Flutter SDK and add its bin directory to PATH.\n${error.message}`,{cause:error});
    }
    const result=await render({root,trusted:true,file:'lib/screen.dart',widget:'DemoScreen',device:'compact',pixelRatio:1},{runner});
    return {...result,demo:true};
  }finally{
    await rm(root,{recursive:true,force:true});
  }
}
