import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {renderRNViews} from './render.mjs';
const root=fileURLToPath(new URL('./example/',import.meta.url));
test('real React Native View/Text/Image/ScrollView fixture to Android PNG',{timeout:650000},async()=>{
  await assert.rejects(renderRNViews({root,fixture:'Preview.js'}),/trusted/);
  const result=await renderRNViews({root,fixture:'Preview.js',trusted:true,width:390,height:844,pixelRatio:1});
  assert.deepEqual(result.dimensions,{width:390,height:844});
  assert.equal(result.framework,'react-native-android-preview');assert.ok(result.image.length>2000);
  if(process.env.LENS_ARTIFACT_DIR){await mkdir(process.env.LENS_ARTIFACT_DIR,{recursive:true});await writeFile(path.join(process.env.LENS_ARTIFACT_DIR,'rn-native-views.png'),result.image);}
});
