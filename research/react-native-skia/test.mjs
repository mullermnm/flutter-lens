import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {renderSkia} from './render.mjs';
const root=fileURLToPath(new URL('./example/',import.meta.url));
test('actual RN Skia canvas scene via headless CPU CanvasKit',{timeout:150000},async()=>{
  await assert.rejects(renderSkia({root,fixture:'Preview.cjs'}),/trust/);
  const image=await renderSkia({root,fixture:'Preview.cjs',trusted:true,width:390,height:844,pixelRatio:1});
  assert.equal(image.framework,'react-native-skia');
  assert.deepEqual(image.dimensions,{width:390,height:844});
  assert.ok(image.image.length>1000);
  if(process.env.LENS_ARTIFACT_DIR){await mkdir(process.env.LENS_ARTIFACT_DIR,{recursive:true});await writeFile(path.join(process.env.LENS_ARTIFACT_DIR,'rn-skia-canvas.png'),image.image);}
});
