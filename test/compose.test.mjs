import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {render} from '../src/index.mjs';

test('real Android Compose offscreen Paparazzi render',{timeout:540000},async()=>{
  const root=fileURLToPath(new URL('../examples/compose/',import.meta.url));
  const result=await render({framework:'compose',root,trusted:true,gradleTask:':app:testDebugUnitTest',testClass:'example.lens.LensPreviewTest',width:390,height:844,pixelRatio:1});
  assert.deepEqual(result.dimensions,{width:390,height:844});
  assert.equal(result.mimeType,'image/png');assert.ok(result.image.length>2000);
  if(process.env.LENS_ARTIFACT_DIR){await mkdir(process.env.LENS_ARTIFACT_DIR,{recursive:true});await writeFile(path.join(process.env.LENS_ARTIFACT_DIR,'compose-preview.png'),result.image);}
});
