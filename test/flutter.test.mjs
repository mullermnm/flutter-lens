import test from 'node:test';import assert from 'node:assert/strict';
import {render} from '../src/index.mjs';import {run} from '../src/core.mjs';
import {mkdtemp,cp,rm,mkdir,writeFile} from 'node:fs/promises';import path from 'node:path';import os from 'node:os';
import {fileURLToPath} from 'node:url';
test('REAL Flutter: dashboard and fixture produce PNGs; no simulator', {timeout:360000},async t=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'lens-real-'));t.after(()=>rm(root,{recursive:true,force:true}));
 await cp(fileURLToPath(new URL('../examples/basic',import.meta.url)),root,{recursive:true});
 await run('flutter',['pub','get'],{cwd:root});
 const first=await render({root,trusted:true,file:'lib/dashboard.dart',widget:'DashboardPage',pixelRatio:1});
 assert.deepEqual(first.dimensions,{width:390,height:844});assert.ok(first.image.length>2000);
 const second=await render({root,trusted:true,fixture:'lib/preview.dart',device:'compact',pixelRatio:1});
 assert.deepEqual(second.dimensions,{width:360,height:800});assert.ok(second.image.length>2000);
 if(process.env.LENS_ARTIFACT_DIR){const dir=process.env.LENS_ARTIFACT_DIR;await mkdir(dir,{recursive:true});await writeFile(path.join(dir,'dashboard.png'),first.image);await writeFile(path.join(dir,'fixture.png'),second.image);}
});