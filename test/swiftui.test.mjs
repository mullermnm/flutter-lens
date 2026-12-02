import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {render} from '../src/index.mjs';

test('real macOS SwiftUI ImageRenderer captures a standalone view',{timeout:210000},async()=>{
  const root=fileURLToPath(new URL('../examples/swiftui/',import.meta.url));
  const result=await render({framework:'swiftui',root,trusted:true,fixture:'Preview.swift',width:390,height:844,pixelRatio:1});
  assert.equal(result.mimeType,'image/png');
  assert.deepEqual(result.dimensions,{width:390,height:844});
  assert.ok(result.image.length>2000);
  if(process.env.LENS_ARTIFACT_DIR){
    await mkdir(process.env.LENS_ARTIFACT_DIR,{recursive:true});
    await writeFile(path.join(process.env.LENS_ARTIFACT_DIR,'swiftui-preview.png'),result.image);
  }
});
