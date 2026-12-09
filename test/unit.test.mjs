import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,mkdir,rm,readdir,readFile,realpath} from 'node:fs/promises';
import os from 'node:os';import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {spawnSync,execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {normalizeViewport,checkPng,discover,resolveInside,projectRoot,flutterPackageConfig,rendererVersion} from '../src/core.mjs';
import {render,harness,sdkMaterialFonts} from '../src/flutter.mjs';
import {adapterFor} from '../src/index.mjs';
import {encodeRgba,parsePng,comparePng,inspectPng,pngChunk} from '../skills/flutter-lens/scripts/png.mjs';
import {renderDemo} from '../skills/flutter-lens/scripts/demo.mjs';
const solid=(w,h,color=255)=>encodeRgba(w,h,Buffer.alloc(w*h*4,color));
const png=solid(1,1);
async function setup(t){const root=await mkdtemp(path.join(os.tmpdir(),'lens-test-'));t.after(()=>rm(root,{recursive:true,force:true}));await mkdir(path.join(root,'lib'));await writeFile(path.join(root,'pubspec.yaml'),'name: sample\n');await writeFile(path.join(root,'lib','home.dart'),'class HomePage extends StatelessWidget {}');return root;}
test('viewport defaults, limits, device lookup',()=>{assert.deepEqual(normalizeViewport({}),{width:390,height:844,pixelRatio:2});assert.throws(()=>normalizeViewport({width:1}));assert.throws(()=>normalizeViewport({device:'constructor'}));assert.throws(()=>normalizeViewport({width:1600,height:2400,pixelRatio:3}));});
test('PNG header parsing',()=>{assert.deepEqual(checkPng(png),{width:1,height:1});assert.throws(()=>checkPng(Buffer.from('not a png')));});
test('PNG transparency chunks are rejected for alpha images and malformed placement',()=>{
 const signature=Buffer.from([137,80,78,71,13,10,26,10]);
 const chunks=[];let pos=8;
 while(pos<png.length){const length=png.readUInt32BE(pos);const end=pos+12+length;chunks.push(png.subarray(pos,end));pos=end;}
 const [ihdr,idat,iend]=chunks;
 const inject=(...extra)=>Buffer.concat([signature,ihdr,...extra,idat,iend]);
 assert.throws(()=>parsePng(inject(pngChunk('tRNS',Buffer.from([0,0])))),/not allowed for alpha/);
 assert.throws(()=>parsePng(inject(pngChunk('tRNS',Buffer.from([0,0])),pngChunk('tRNS',Buffer.from([0,0])))),/not allowed for alpha/);
});
test('discovery and containment',async t=>{const root=await setup(t);assert.deepEqual(await discover(root),[{file:'lib/home.dart',widget:'HomePage',likelyScreen:true}]);await assert.rejects(resolveInside(root,'..'),/escapes/);});
test('CLI discovery includes Flutter Hooks and Riverpod Hooks screens',async t=>{
 const root=await setup(t);
 await writeFile(path.join(root,'lib','hooks.dart'),[
  "import 'package:hooks_riverpod/hooks_riverpod.dart' as hooks;",
  "import 'package:flutter_hooks/flutter_hooks.dart';",
  'class ProfilePage extends hooks.HookConsumerWidget { const ProfilePage(); }',
  'class EditorScreen extends hooks.StatefulHookConsumerWidget {}',
  'class SearchView extends HookWidget {}',
  'class DetailView extends StatefulHookWidget {}',
  'class Unrelated extends HookWidgetController {}',
 ].join('\n'));
 const child=spawnSync(process.execPath,['bin/lens.mjs','discover','--root',root],{
  cwd:new URL('..',import.meta.url),encoding:'utf8',timeout:10000,
 });
 assert.equal(child.status,0,child.stderr);
 const screens=JSON.parse(child.stdout).filter(screen=>screen.file==='lib/hooks.dart');
 assert.deepEqual(screens.map(screen=>screen.widget),['ProfilePage','EditorScreen','SearchView','DetailView']);
 assert.ok(screens.every(screen=>screen.likelyScreen));
 const {planFlutter}=await import('../skills/flutter-lens/scripts/flutter-plan.mjs');
 const plan=await planFlutter({root,file:'lib/hooks.dart',widget:'ProfilePage'});
 assert.deepEqual(plan.dependencyHints,['riverpod']);
 assert.equal(plan.directCandidate,false);
});
test('discovery ignores candidate-looking comments and string literals',async t=>{
 const root=await setup(t);
 await writeFile(path.join(root,'lib','examples.dart'),[
  '// class OldPage extends StatelessWidget {}',
  '/* outer /* class NestedScreen extends HookWidget {} */ class RemovedPage extends StatefulWidget {} */',
  'const example = "class DemoPage extends StatelessWidget {}";',
  "const raw = r'class RawPage extends ConsumerWidget {};';",
  "const multi = '''class MultiPage extends HookWidget {}",
  "class MorePage extends StatelessWidget {}''';",
  'class ActualPage /* inline comment */ extends StatelessWidget {}',
 ].join('\n'));
 const result=await discover(root);
 assert.deepEqual(result.filter(x=>x.file==='lib/examples.dart').map(x=>x.widget),['ActualPage']);
});
test('harness generation',()=>{const code=harness({importUri:'package:sample/home.dart',widget:'HomePage',viewport:{width:390,height:844,pixelRatio:2},dark:true});assert.match(code,/preview\.HomePage\(\)/);assert.match(code,/Size\(780, 1688\)/);assert.match(code,/Brightness.dark/);assert.match(code,/boundary.toImage\(pixelRatio: 2\)/);});
test('untrusted execution and invalid class blocked',async t=>{const root=await setup(t);await assert.rejects(render({root}),/trusted/);await assert.rejects(render({root,trusted:true,file:'lib/home.dart',widget:'HomePage(); evil'}),/class name/);});
test('mocked subprocess failure cleans generated test',async t=>{const root=await setup(t);await assert.rejects(render({root,trusted:true,file:'lib/home.dart',widget:'HomePage'},{runner:async(command,args)=>{assert.equal(command,'flutter');assert.match(await readFile(path.join(root,args.at(-1)),'utf8'),/preview.HomePage/);throw new Error('mock failure');}}),/mock failure/);assert.ok(!(await readdir(root)).includes('test'));});
test('mocked successful render plumbing (not real pixels)',async t=>{const root=await setup(t);const result=await render({root,trusted:true,file:'lib/home.dart',widget:'HomePage',width:100,height:100,pixelRatio:1},{runner:async(cmd,args)=>{const file=path.join(root,args.at(-1));const fake=solid(100,100);await writeFile(path.join(path.dirname(file),'capture.png'),fake);}});assert.equal(result.mimeType,'image/png');assert.deepEqual(result.dimensions,{width:100,height:100});assert.ok(!(await readdir(root)).includes('test'));});
test('successful previews report font loading failures without leaking process output',async t=>{
 const root=await setup(t);
 const input={root,trusted:true,file:'lib/home.dart',widget:'HomePage',width:100,height:100,pixelRatio:1};
 const preview=output=>render(input,{runner:async(_command,args)=>{
  await writeFile(path.join(root,path.dirname(args.at(-1)),'capture.png'),solid(100,100));
  return output;
 }});
 const normal=await preview({out:'All tests passed!'});
 assert.ok(normal.warnings.every(warning=>!warning.includes('could not load')));
 const failed=await preview({err:'Flutter Lens SDK font warning: /private/font.ttf\nother child output'});
 assert.ok(failed.warnings.some(warning=>warning.includes('could not load a font manifest or font asset')));
 assert.doesNotMatch(failed.warnings.join('\n'),/private|other child output/);
});
test('demo resolves the bundled fixture and cleans up the temporary project',async()=>{
 let root;
 const calls=[];
 const result=await renderDemo({runner:async(command,args,{cwd})=>{
  assert.equal(command,'flutter');
  calls.push(args[0]);
  if(args[0]==='pub'){
   root=cwd;
   assert.deepEqual(args,['pub','get']);
   assert.match(await readFile(path.join(root,'pubspec.yaml'),'utf8'),/^name: flutter_lens_demo/m);
   return;
  }
  assert.match(await readFile(path.join(cwd,args.at(-1)),'utf8'),/preview\.DemoScreen\(\)/);
  await writeFile(path.join(cwd,path.dirname(args.at(-1)),'capture.png'),solid(360,800));
 }});
 assert.deepEqual(calls,['pub','test']);
 assert.deepEqual(result.dimensions,{width:360,height:800});
 assert.equal(result.demo,true);
 await assert.rejects(readdir(root),{code:'ENOENT'});
});
test('demo explains failed Flutter setup and keeps the original error',async()=>{
 let root;
 const failure=new Error('flutter: spawn flutter ENOENT');
 await assert.rejects(renderDemo({runner:async(_command,args,{cwd})=>{
  root=cwd;
  assert.deepEqual(args,['pub','get']);
  throw failure;
 }}),error=>{
  assert.match(error.message,/Run flutter --version in this terminal or agent shell/);
  assert.match(error.message,/add its bin directory to PATH/);
  assert.match(error.message,/spawn flutter ENOENT/);
  assert.equal(error.cause,failure);
  return true;
 });
 await assert.rejects(readdir(root),{code:'ENOENT'});
});
test('unsupported adapters are not advertised as implemented',()=>assert.throws(()=>adapterFor('react-native'),/Unsupported/));
test('MCP initialize, list, call, trust and traversal errors',async t=>{const root=await setup(t);const req=(id,method,params={})=>JSON.stringify({jsonrpc:'2.0',id,method,params});const child=spawnSync(process.execPath,['bin/mcp.mjs','--root',root],{cwd:new URL('..',import.meta.url),input:[req(1,'initialize',{protocolVersion:'2025-06-18'}),req(2,'tools/list'),req(3,'tools/call',{name:'discover_screens'}),req(4,'tools/call',{name:'render_screen',arguments:{file:'lib/home.dart',widget:'HomePage'}}),req(5,'tools/call',{name:'discover_screens',arguments:{project:'..'}})].join('\n')+'\n',encoding:'utf8',timeout:10000});assert.equal(child.status,0,child.stderr);const lines=child.stdout.trim().split('\n').map(JSON.parse);assert.equal(lines[0].result.protocolVersion,'2025-06-18');assert.equal(lines[1].result.tools.length,8);assert.match(lines[2].result.content[0].text,/HomePage/);assert.equal(lines[3].result.isError,true);assert.equal(lines[4].result.isError,true);});
test('MCP file-only response mode validates output before rendering',async t=>{
 const root=await setup(t);
 const req=(id,method,params={})=>JSON.stringify({jsonrpc:'2.0',id,method,params});
 const call=(id,args)=>req(id,'tools/call',{name:'render_screen',arguments:args});
 const review=(id,args)=>req(id,'tools/call',{name:'review_screen',arguments:{reference:'baseline.png',...args}});
 const child=spawnSync(process.execPath,['bin/mcp.mjs','--root',root,'--trusted-workspace'],{cwd:new URL('..',import.meta.url),input:[req(1,'initialize',{protocolVersion:'2025-06-18'}),req(2,'tools/list'),call(3,{imageMode:'file'}),call(4,{imageMode:'invalid'}),call(5,{imageMode:'file',outputFile:'../escape.png'}),review(6,{imageMode:'file'}),review(7,{imageMode:'file',outputFile:'../escape.png'})].join('\n')+'\n',encoding:'utf8',timeout:10000});
 assert.equal(child.status,0,child.stderr);
 const lines=child.stdout.trim().split('\n').map(JSON.parse);
 assert.deepEqual(lines[1].result.tools.find(x=>x.name==='render_screen').inputSchema.properties.imageMode.enum,['inline','file']);
 assert.match(lines[2].result.content[0].text,/requires outputFile/);
 assert.match(lines[3].result.content[0].text,/imageMode must be inline or file/);
 assert.match(lines[4].result.content[0].text,/workspace-relative/);
 assert.deepEqual(lines[1].result.tools.find(x=>x.name==='review_screen').inputSchema.properties.imageMode.enum,['inline','file']);
 assert.match(lines[5].result.content[0].text,/requires outputFile/);
 assert.match(lines[6].result.content[0].text,/workspace-relative/);
});
test('installed skill is self-contained without repo or node_modules',async t=>{
 const root=await setup(t);
 const {cp}=await import('node:fs/promises');
 const installed=path.join(root,'installed-skill');
 await cp(new URL('../skills/flutter-lens',import.meta.url),installed,{recursive:true});
 const child=spawnSync(process.execPath,[path.join(installed,'scripts','lens.mjs'),'discover','--root',root],{cwd:root,encoding:'utf8',timeout:10000});
 assert.equal(child.status,0,child.stderr);assert.equal(JSON.parse(child.stdout)[0].widget,'HomePage');
 const devices=spawnSync(process.execPath,[path.join(installed,'scripts','lens.mjs'),'devices'],{cwd:root,encoding:'utf8',timeout:10000});
 assert.equal(devices.status,0,devices.stderr);assert.equal(JSON.parse(devices.stdout).phone.width,390);
 const version=spawnSync(process.execPath,[path.join(installed,'scripts','lens.mjs'),'--version'],{cwd:root,encoding:'utf8',timeout:10000});
 assert.equal(version.status,0,version.stderr);
 assert.equal(version.stdout.trim(),rendererVersion);
});

test('doctor checks resolved Flutter widget-test dependencies',async t=>{
 const root=await setup(t);
 const configDir=path.join(root,'.dart_tool');
 await mkdir(configDir);
 const configPath=path.join(configDir,'package_config.json');
 const doctor=()=>{
  const child=spawnSync(process.execPath,['bin/lens.mjs','doctor','--root',root],{
   cwd:new URL('..',import.meta.url),encoding:'utf8',timeout:10000,env:{...process.env,PATH:''},
  });
  assert.ifError(child.error);
  return JSON.parse(child.stdout).checks.dependencies;
 };
 assert.match(doctor().fix,/flutter pub get/);
 await writeFile(configPath,'{');
 assert.match(doctor().fix,/regenerate the package configuration/);
 await writeFile(configPath,JSON.stringify({packages:[]}));
 assert.match(doctor().fix,/Select a Flutter package/);
 await writeFile(configPath,JSON.stringify({packages:[{name:'flutter'}]}));
 assert.match(doctor().fix,/Add flutter_test/);
 await writeFile(configPath,JSON.stringify({packages:[{name:'flutter'},{name:'flutter_test'}]}));
 assert.deepEqual(doctor(),{ok:true});
});

test('doctor probes a project-aware Flutter launcher from the selected package',async t=>{
 const root=await setup(t);
 const bin=path.join(root,'sdk-bin');
 await mkdir(bin);
 await mkdir(path.join(root,'.dart_tool'));
 await writeFile(path.join(root,'.dart_tool','package_config.json'),JSON.stringify({
  packages:[{name:'flutter'},{name:'flutter_test'}],
 }));
 const windows=process.platform==='win32';
 await writeFile(path.join(bin,windows?'flutter.bat':'flutter'),
  windows?'@echo off\r\ncd\r\n':'#!/bin/sh\npwd -P\n',{mode:0o755});
 const env=Object.fromEntries(Object.entries(process.env).filter(([key])=>key.toLowerCase()!=='path'));
 env.PATH=[bin,process.env.PATH??''].join(path.delimiter);
 const child=spawnSync(process.execPath,['bin/lens.mjs','doctor','--root',root],{
  cwd:new URL('..',import.meta.url),encoding:'utf8',timeout:15000,env,
 });
 assert.equal(child.status,0,child.stderr||child.stdout);
 const {checks}=JSON.parse(child.stdout);
 assert.equal(checks.flutter.version,checks.project.root);
});

test('SDK font discovery and harness registration',async t=>{
 const root=await setup(t);
 const sdk=path.join(root,'fake-sdk'),pkg=path.join(sdk,'packages','flutter'),fonts=path.join(sdk,'bin','cache','artifacts','material_fonts');
 await mkdir(pkg,{recursive:true});await mkdir(fonts,{recursive:true});await mkdir(path.join(root,'.dart_tool'));
 await writeFile(path.join(fonts,'Roboto-Regular.ttf'),'fixture-not-a-real-font');
 await writeFile(path.join(root,'.dart_tool','package_config.json'),JSON.stringify({packages:[{name:'flutter',rootUri:pathToFileURL(pkg).href}]}));
 const found=await sdkMaterialFonts(root);assert.deepEqual(found.Roboto,[path.join(fonts,'Roboto-Regular.ttf')]);
 const code=harness({importUri:'package:sample/home.dart',widget:'HomePage',viewport:{width:390,height:844,pixelRatio:2},sdkFonts:found});
 assert.match(code,/FontLoader\('Roboto'\)/);assert.match(code,/Roboto-Regular\.ttf/);
});

test('workspace members use shared package resolution and SDK fonts',async t=>{
 const workspace=await setup(t);
 const app=path.join(workspace,'packages','app');
 const configDir=path.join(workspace,'.dart_tool');
 const sdk=path.join(workspace,'sdk');
 const fonts=path.join(sdk,'bin','cache','artifacts','material_fonts');
 await mkdir(app,{recursive:true});
 await mkdir(configDir);
 await mkdir(fonts,{recursive:true});
 await writeFile(path.join(workspace,'pubspec.yaml'),'name: sample\nworkspace:\n  - packages/app\n');
 await writeFile(path.join(app,'pubspec.yaml'),'name: app\nresolution: workspace\n');
 await writeFile(path.join(fonts,'Roboto-Regular.ttf'),'fixture font');

 const configPath=path.join(configDir,'package_config.json');
 const packages=[{name:'app',rootUri:'../packages/app/'},{name:'flutter',rootUri:'../sdk/packages/flutter/'},{name:'flutter_test'}];
 await writeFile(configPath,JSON.stringify({packages}));
 const root=await projectRoot(app);
 assert.deepEqual((await flutterPackageConfig(root)).packages,packages);
 assert.deepEqual((await sdkMaterialFonts(root)).Roboto,[path.join(await realpath(fonts),'Roboto-Regular.ttf')]);
 const doctor=spawnSync(process.execPath,['bin/lens.mjs','doctor','--root',app],{
  cwd:new URL('..',import.meta.url),encoding:'utf8',timeout:10000,env:{...process.env,PATH:''},
 });
 assert.ifError(doctor.error);
 assert.deepEqual(JSON.parse(doctor.stdout).checks.dependencies,{ok:true});

 packages[0].rootUri='../';
 await writeFile(configPath,JSON.stringify({packages}));
 await assert.rejects(flutterPackageConfig(root),/No package configuration/);
});

test('preview reports changes to shared Pub workspace resolution',async t=>{
 const workspace=await setup(t);
 const app=path.join(workspace,'packages','app');
 await mkdir(path.join(app,'lib'),{recursive:true});
 await mkdir(path.join(workspace,'.dart_tool'));
 await writeFile(path.join(workspace,'pubspec.yaml'),'name: sample\nworkspace:\n  - packages/app\n');
 await writeFile(path.join(app,'pubspec.yaml'),'name: app\nresolution: workspace\n');
 await writeFile(path.join(app,'lib','home.dart'),'class HomePage extends StatelessWidget {}');
 const configPath=path.join(workspace,'.dart_tool','package_config.json');
 const packageConfig={packages:[{name:'app',rootUri:'../packages/app/'}]};
 await writeFile(configPath,JSON.stringify(packageConfig));
 const input={root:app,trusted:true,file:'lib/home.dart',widget:'HomePage',width:100,height:100,pixelRatio:1};
 const preview=(change=async()=>{})=>render(input,{runner:async(_command,args)=>{
  await change();
  await writeFile(path.join(app,path.dirname(args.at(-1)),'capture.png'),solid(100,100));
 }});

 const changed=await preview(()=>writeFile(configPath,JSON.stringify(packageConfig,null,2)));
 assert.equal(changed.provenance.inputChangedDuringRender,true);
 assert.match(changed.warnings[0],/Selected inputs changed/);
 const stable=await preview();
 assert.equal(stable.provenance.inputChangedDuringRender,false);
 assert.equal(stable.provenance.workspacePackageConfig.status,'hashed');
 assert.equal(changed.provenance.workspacePackageConfig.sha256,stable.provenance.workspacePackageConfig.sha256);
 const removed=await preview(()=>rm(configPath));
 assert.equal(removed.provenance.inputChangedDuringRender,true);
});

test('canonical project paths work through directory aliases',async t=>{
 const root=await setup(t);const {symlink}=await import('node:fs/promises');
 const container=await mkdtemp(path.join(os.tmpdir(),'lens-alias-'));t.after(()=>rm(container,{recursive:true,force:true}));
 const alias=path.join(container,'project');await symlink(root,alias,'junction');
 assert.deepEqual(await discover(alias),[{file:'lib/home.dart',widget:'HomePage',likelyScreen:true}]);
 await assert.rejects(resolveInside(alias,'..'),/escapes/);
});

test('SwiftUI experimental harness and shared adapter contract',async t=>{
 const root=await setup(t);await writeFile(path.join(root,'Preview.swift'),'import SwiftUI\nfunc buildPreview() -> some View { Text("Example") }');
 const {renderSwiftUI,swiftHarness}=await import('../skills/flutter-lens/scripts/swiftui.mjs');
 const {render:universalRender,frameworks}=await import('../src/index.mjs');
 assert.equal(frameworks.find(x=>x.id==='swiftui').status,'experimental');
 assert.match(swiftHarness({width:390,height:844,pixelRatio:2},'dark'),/ImageRenderer\(content: view\)/);
 assert.match(swiftHarness({width:390,height:844,pixelRatio:2},'dark'),/renderer.scale = 2/);
 await assert.rejects(renderSwiftUI({root,fixture:'Preview.swift',trusted:true},{platform:'linux'}),/macOS/);
 await assert.rejects(renderSwiftUI({root,fixture:'Preview.swift'},{platform:'darwin'}),/trusted/);
 let calls=0,temp;
 const result=await universalRender({framework:'swiftui',root,trusted:true,fixture:'Preview.swift',width:100,height:100,pixelRatio:1},{platform:'darwin',arch:'arm64',runner:async(cmd,args)=>{
  if(calls++===0){assert.equal(cmd,'xcrun');assert.equal(args[0],'swiftc');assert.ok(args.includes(path.join(await import('node:fs/promises').then(x=>x.realpath(root)),'Preview.swift')));temp=path.dirname(args.at(-1));assert.match(await readFile(path.join(temp,'LensCapture.swift'),'utf8'),/ImageRenderer/);}
  else{const fake=solid(100,100);await writeFile(args[0],fake);}
 }});
 assert.equal(calls,2);assert.equal(result.framework,'swiftui');assert.deepEqual(result.dimensions,{width:100,height:100});await assert.rejects(readFile(path.join(temp,'capture.png')),/ENOENT/);
});
test('MCP trust requires explicit workspace configuration',()=>{
 const child=spawnSync(process.execPath,['bin/mcp.mjs','--trusted-workspace'],{cwd:new URL('..',import.meta.url),input:'',encoding:'utf8',timeout:10000,env:{...process.env,FLUTTER_LENS_ROOT:'',FLUTTER_LENS_TRUSTED:''}});
 assert.notEqual(child.status,0);assert.match(child.stderr,/Explicit --root/);
});

test('Compose uses explicit test target, fresh temporary PNG and viewport environment',async t=>{
 const root=await setup(t);
 const {renderCompose}=await import('../skills/flutter-lens/scripts/compose.mjs');
 const {render:universalRender}=await import('../src/index.mjs');
 const args={framework:'compose',root,trusted:true,gradleTask:':app:testDebugUnitTest',testClass:'example.LensPreviewTest',width:100,height:100,pixelRatio:1};
 await assert.rejects(renderCompose({...args,gradleTask:':app:recordPaparazziDebug'},{platform:'linux'}),/unit-test task/);
 await assert.rejects(renderCompose({...args,testClass:'*'},{platform:'linux'}),/fully qualified/);
 await assert.rejects(renderCompose({...args,trusted:false},{platform:'linux'}),/trusted/);
 let output;
 const result=await universalRender(args,{platform:'linux',runner:async(cmd,argv,opts)=>{
   assert.equal(cmd,'gradle');assert.ok(argv.includes('--tests'));assert.equal(opts.env.FLUTTER_LENS_WIDTH,'100');
   output=opts.env.FLUTTER_LENS_PNG;const fake=solid(100,100);await writeFile(output,fake);
 }});
 assert.equal(result.framework,'compose');assert.deepEqual(result.dimensions,{width:100,height:100});
 await assert.rejects(readFile(output),/ENOENT/);
 await assert.rejects(renderCompose(args,{platform:'linux',runner:async()=>{}}),/did not write/);
});

test('full PNG validation rejects truncated, checksum-corrupt and header-only images',()=>{
 const image=solid(100,100);assert.deepEqual(checkPng(image),{width:100,height:100});
 assert.throws(()=>checkPng(image.subarray(0,33)),/Invalid PNG/);
 const broken=Buffer.from(image);broken[25]^=1;assert.throws(()=>checkPng(broken),/CRC/);
 assert.throws(()=>checkPng(Buffer.concat([image,Buffer.from([0])])),/trailing/);
 assert.equal(inspectPng(image).sha256.length,64);
});
test('pixel diff measures visible changes, bounds and threshold; decodes own diff',()=>{
 const a=Buffer.alloc(16,255),b=Buffer.from(a);b[4]=0;
 const first=encodeRgba(2,2,a),second=encodeRgba(2,2,b);
 const same=comparePng(first,first);assert.equal(same.changedPixels,0);assert.equal(same.bounds,null);
 const result=comparePng(first,second,{makeDiff:true});
 assert.equal(result.changedPixels,1);assert.equal(result.changedPercent,25);assert.deepEqual(result.bounds,{x:1,y:0,width:1,height:1});assert.equal(result.maxDifference,255);
 assert.equal(parsePng(result.image,{decode:true}).pixels[4],255);
 assert.equal(comparePng(first,second,{threshold:255}).changedPixels,0);
 assert.throws(()=>comparePng(first,solid(1,1)),/dimensions differ/);
 const x=encodeRgba(1,1,Buffer.from([0,0,0,0])),y=encodeRgba(1,1,Buffer.from([255,255,255,0]));assert.equal(comparePng(x,y).changedPixels,0);
});
test('CLI and MCP expose actual comparison and path containment',async t=>{
 const root=await setup(t);await writeFile(path.join(root,'a.png'),solid(2,2));await writeFile(path.join(root,'b.png'),encodeRgba(2,2,Buffer.from([0,0,0,255,...Array(12).fill(255)])));
 const cli=spawnSync(process.execPath,['bin/lens.mjs','compare','--before',path.join(root,'a.png'),'--after',path.join(root,'b.png'),'--out',path.join(root,'diff.png')],{cwd:new URL('..',import.meta.url),encoding:'utf8'});
 assert.equal(cli.status,0,cli.stderr);assert.equal(JSON.parse(cli.stdout).changedPixels,1);assert.deepEqual(checkPng(await readFile(path.join(root,'diff.png'))),{width:2,height:2});
 const msgs=[{jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2025-06-18'}},{jsonrpc:'2.0',id:2,method:'tools/call',params:{name:'compare_screens',arguments:{before:'a.png',after:'b.png'}}},{jsonrpc:'2.0',id:3,method:'tools/call',params:{name:'inspect_png',arguments:{file:path.join(root,'a.png')}}}];
 const child=spawnSync(process.execPath,['bin/mcp.mjs','--root',root],{cwd:new URL('..',import.meta.url),input:msgs.map(x=>JSON.stringify(x)).join('\n')+'\n',encoding:'utf8',timeout:10000});
 assert.equal(child.status,0,child.stderr);const lines=child.stdout.trim().split('\n').map(JSON.parse);assert.equal(JSON.parse(lines[1].result.content[0].text).changedPixels,1);assert.equal(lines[1].result.content[1].type,'image');assert.equal(lines[2].result.isError,true);
});

test('MCP can compare existing screenshots without returning a diff image',async t=>{
 const root=await setup(t);
 await writeFile(path.join(root,'before.png'),solid(2,2));
 await writeFile(path.join(root,'after.png'),encodeRgba(2,2,Buffer.from([0,0,0,255,0,0,0,255,0,0,0,255,0,0,0,255])));
 const args={before:'before.png',after:'after.png',threshold:8};
 const rpc=(id,method,params={})=>({jsonrpc:'2.0',id,method,params});
 const compare=(id,overrides)=>rpc(id,'tools/call',{name:'compare_screens',arguments:{...args,...overrides}});
 const messages=[rpc(1,'initialize'),rpc(2,'tools/list'),compare(3,{}),
  compare(4,{includeDiff:false}),compare(5,{includeDiff:'false'}),
  compare(6,{includeDiff:false,before:path.join(root,'before.png')})];
 const child=spawnSync(process.execPath,['bin/mcp.mjs','--root',root],{
  cwd:new URL('..',import.meta.url),input:messages.map(x=>JSON.stringify(x)).join('\n')+'\n',
  encoding:'utf8',timeout:10000,
 });
 assert.equal(child.status,0,child.stderr);
 const [,schema,inline,metrics,invalid,outside]=child.stdout.trim().split('\n').map(JSON.parse);
 assert.equal(metrics.result.isError,undefined,JSON.stringify(metrics.result));
 assert.equal(schema.result.tools.find(tool=>tool.name==='compare_screens').inputSchema.properties.includeDiff.type,'boolean');
 assert.equal(JSON.parse(inline.result.content[0].text).changedPixels,4);
 assert.equal(inline.result.content[1].type,'image');
 assert.deepEqual(metrics.result.content,[inline.result.content[0]]);
 assert.match(invalid.result.content[0].text,/includeDiff must be a boolean/);
 assert.equal(outside.result.isError,true);
});

test('MCP reads PNG artifacts relative to an explicitly selected member',async t=>{
 const root=await setup(t);
 const member=path.join(root,'packages','app');
 await mkdir(member,{recursive:true});
 await writeFile(path.join(root,'preview.png'),png);
 await writeFile(path.join(member,'preview.png'),solid(2,2));
 await writeFile(path.join(member,'reference.png'),solid(2,2));
 const req=(id,method,params={})=>({jsonrpc:'2.0',id,method,params});
 const call=(id,name,args)=>req(id,'tools/call',{name,arguments:args});
 const project='packages/app';
 const messages=[req(1,'initialize'),req(2,'tools/list'),
  call(3,'inspect_png',{file:'preview.png'}),
  call(4,'inspect_png',{project,file:'preview.png'}),
  call(5,'compare_screens',{project,before:'reference.png',after:'preview.png',includeDiff:false}),
  call(6,'inspect_png',{project,file:'../../preview.png'}),
  call(7,'compare_screens',{project:'..',before:'reference.png',after:'preview.png',includeDiff:false}),
 ];
 const child=spawnSync(process.execPath,['bin/mcp.mjs','--root',root],{
  cwd:new URL('..',import.meta.url),input:messages.map(x=>JSON.stringify(x)).join('\n')+'\n',
  encoding:'utf8',timeout:10000,
 });
 assert.equal(child.status,0,child.stderr);
 const [,schema,workspace,app,comparison,outsideMember,outsideWorkspace]=child.stdout.trim().split('\n').map(JSON.parse);
 const read=reply=>{assert.equal(reply.result.isError,undefined,JSON.stringify(reply.result));return JSON.parse(reply.result.content[0].text);};
 assert.equal(read(workspace).width,1);
 assert.equal(read(app).width,2);
 assert.equal(read(comparison).totalPixels,4);
 assert.equal(read(comparison).changedPixels,0);
 for(const name of ['inspect_png','compare_screens']){
  assert.equal(schema.result.tools.find(tool=>tool.name===name).inputSchema.properties.project.type,'string');
 }
 assert.equal(outsideMember.result.isError,true);
 assert.equal(outsideWorkspace.result.isError,true);
});

test('fixture theme and environment are not silently overridden or misreported',async t=>{
 const root=await setup(t);
 const file='lib/fixture.dart';
 await writeFile(path.join(root,file),'Widget buildPreview() => const SizedBox();');
 const input={root,trusted:true,fixture:file,width:100,height:100,pixelRatio:1};
 let calls=0;
 const runner=async(_cmd,args)=>{calls++;const generated=await readFile(path.join(root,args.at(-1)),'utf8');assert.match(generated,/preview\.buildPreview\(\)/);assert.doesNotMatch(generated,/theme: ThemeData\(brightness:/);await writeFile(path.join(root,path.dirname(args.at(-1)),'capture.png'),solid(100,100));};
 for(const overrides of [{theme:'dark'},{direction:'rtl'},{textScale:1.5}]){
  await assert.rejects(render({...input,...overrides},{runner}),/Fixture controls theme, direction and text scale/);
 }
 assert.equal(calls,0);
 const result=await render(input,{runner});
 assert.equal(result.provenance.theme,null);assert.equal(result.provenance.environment.direction,null);assert.equal(result.provenance.environment.textScale,null);
 assert.deepEqual(result.provenance.environment.safeArea,[0,0,0,0]);assert.equal(calls,1);
 const {renderMatrix}=await import('../skills/flutter-lens/scripts/artifacts.mjs');
 await assert.rejects(renderMatrix({root,trusted:true,fixture:file,outDir:path.join(root,'misleading-matrix')},{renderer:async()=>{throw Error('must not render');}}),/fixtures control theme/);
 assert.ok(!(await readdir(root)).includes('misleading-matrix'));
});
test('matrix creates safe outputs and reports partial render failures without overwriting',async t=>{
 const root=await setup(t);const {renderMatrix,parseVariants}=await import('../skills/flutter-lens/scripts/artifacts.mjs');
 assert.throws(()=>parseVariants('phone:light,phone:light'),/duplicate/);
 const result=await renderMatrix({trusted:true,root,variants:'phone:light,compact:dark',outDir:path.join(root,'matrix')},{renderer:async input=>{
  if(input.theme==='dark')throw Error('intentional render failure');
  return {image:solid(1,1),dimensions:{width:1,height:1},framework:'flutter'};
 }});
 assert.equal(result.ok,false);assert.equal(result.results[0].ok,true);assert.equal(result.results[1].ok,false);
 assert.deepEqual(checkPng(await readFile(result.results[0].path)),{width:1,height:1});
 assert.equal(JSON.parse(await readFile(path.join(result.directory,'manifest.json'),'utf8')).results.length,2);
 await assert.rejects(renderMatrix({trusted:true,root,outDir:result.directory},{renderer:async()=>{throw Error('must not run');}}),/EEXIST/);
});
test('MCP artifact output confinement rejects traversal, absolute paths, symlinks and overwrites',async t=>{
 const root=await setup(t);const {saveWorkspacePng,workspaceOutput}=await import('../skills/flutter-lens/scripts/artifacts.mjs');
 await mkdir(path.join(root,'shots'));const file=await saveWorkspacePng(root,'shots/a.png',png);assert.deepEqual(await readFile(file),png);
 await assert.rejects(saveWorkspacePng(root,'shots/a.png',png),/EEXIST/);
 await assert.rejects(workspaceOutput(root,'../escape.png'),/workspace-relative/);
 await assert.rejects(workspaceOutput(root,path.resolve(root,'escape.png')),/workspace-relative/);
 const outside=await mkdtemp(path.join(os.tmpdir(),'lens-outside-'));t.after(()=>rm(outside,{recursive:true,force:true}));
 const {symlink}=await import('node:fs/promises');await symlink(outside,path.join(root,'alias'),'junction');
 await assert.rejects(workspaceOutput(root,'alias/a.png'),/escapes/);
});

test('MCP rejects an occupied output path before looking up the render target',async t=>{
 const root=await setup(t);
 const output=path.join(root,'preview.png');
 await writeFile(output,png);
 const requests=[
  {jsonrpc:'2.0',id:1,method:'initialize'},
  {jsonrpc:'2.0',id:2,method:'tools/call',params:{name:'render_screen',arguments:{
   file:'lib/missing.dart',widget:'HomePage',imageMode:'file',outputFile:'preview.png',
  }}},
 ];
 const server=spawnSync(process.execPath,['bin/mcp.mjs','--root',root,'--trusted-workspace'],{
  cwd:new URL('..',import.meta.url),input:requests.map(x=>JSON.stringify(x)).join('\n')+'\n',encoding:'utf8',timeout:10000,
 });
 assert.equal(server.status,0,server.stderr);
 const response=server.stdout.trim().split('\n').map(JSON.parse).find(x=>x.id===2);
 assert.equal(response.result.isError,true);
 assert.match(response.result.content[0].text,/outputFile already exists/);
 assert.deepEqual(await readFile(output),png);
});

test('CLI rejects unusable screenshot destinations before starting a preview',async t=>{
 const root=await setup(t);
 await writeFile(path.join(root,'preview.png'),png);
 await mkdir(path.join(root,'review-result'));
 const cli=fileURLToPath(new URL('../bin/lens.mjs',import.meta.url));
 const runCli=(...args)=>spawnSync(process.execPath,[cli,...args],{cwd:root,encoding:'utf8',timeout:10000});
 for(const [args,message] of [
  [['demo','--out','preview.png'],/--out already exists/],
  [['render','--trusted','--file','lib/missing.dart','--widget','HomePage','--out','no-parent/preview.png'],/Create the parent directory/],
  [['review','--trusted','--reference','missing.png','--out-dir','review-result'],/--out-dir already exists/],
 ]){
  const child=runCli(...args);
  assert.equal(child.status,1,child.stderr);
  assert.match(child.stderr,message);
 }
 assert.deepEqual(await readFile(path.join(root,'preview.png')),png);
 assert.deepEqual(await readdir(path.join(root,'review-result')),[]);
});

test('file-only reference review can skip diff encoding and keep its metrics',async t=>{
 const root=await setup(t);
 await writeFile(path.join(root,'reference.png'),solid(2,2));
 const actual=encodeRgba(2,2,Buffer.from([0,0,0,255,...Array(12).fill(255)]));
 const {review}=await import('../skills/flutter-lens/scripts/review.mjs');
 const input={root,trusted:true,reference:'reference.png'};
 const renderer=async()=>({image:actual,diagnostics:{fixture:true}});
 const inline=await review(input,{renderer});
 const fileOnly=await review(input,{renderer,includeDiff:false});
 assert.equal(inline.comparison.changedPixels,1);
 assert.ok(Buffer.isBuffer(inline.diff));
 assert.equal(fileOnly.diff,undefined);
 assert.deepEqual(fileOnly.comparison,inline.comparison);
 assert.deepEqual(fileOnly.image,actual);
 assert.deepEqual(fileOnly.metadata,inline.metadata);
 assert.match(fileOnly.note,/Inspect both PNGs\.$/);
});

test('Flutter planning identifies safe direct candidates and fixture requirements',async t=>{
 const root=await setup(t);const {planFlutter}=await import('../skills/flutter-lens/scripts/flutter-plan.mjs');
 await writeFile(path.join(root,'lib','home.dart'),'class HomePage extends StatelessWidget { const HomePage({super.key}); }');
 assert.equal((await planFlutter({root,file:'lib/home.dart',widget:'HomePage'})).directCandidate,true);
 await writeFile(path.join(root,'lib','home.dart'),"import 'package:flutter_riverpod/flutter_riverpod.dart';\nclass HomePage extends ConsumerWidget { const HomePage({required this.title, super.key}); final String title; }");
 const result=await planFlutter({root,file:'lib/home.dart',widget:'HomePage'});
 assert.equal(result.directCandidate,false);assert.deepEqual(result.requiredNamed,['title']);assert.deepEqual(result.dependencyHints,['riverpod']);
 await assert.rejects(planFlutter({root,file:'lib/home.dart',widget:'Missing'}),/locate/);
});
test('Flutter planning ignores constructor calls in methods and later classes',async t=>{
 const root=await setup(t);const {planFlutter}=await import('../skills/flutter-lens/scripts/flutter-plan.mjs');
 const file='lib/home.dart';
 await writeFile(path.join(root,file),'class HomePage extends StatelessWidget { Widget build(BuildContext context) { return HomePage(title: title); } const HomePage({required this.title}); final String title; }');
 const result=await planFlutter({root,file,widget:'HomePage'});
 assert.deepEqual(result.requiredNamed,['title']);
 assert.equal(result.directCandidate,false);
 await writeFile(path.join(root,file),'class HomePage extends StatelessWidget { Widget build(BuildContext context) => const SizedBox(); } class Other { final page = HomePage(); }');
 const implicit=await planFlutter({root,file,widget:'HomePage'});
 assert.equal(implicit.constructorSignature,null);
 assert.equal(implicit.directCandidate,false);
 await writeFile(path.join(root,file),'class HomePage extends StatelessWidget { @visibleForTesting const HomePage({super.key}); }');
 assert.equal((await planFlutter({root,file,widget:'HomePage'})).directCandidate,true);
 await writeFile(path.join(root,file),'class HomePage extends StatelessWidget { @Deprecated("old") const HomePage({required this.title}); final String title; }');
 assert.deepEqual((await planFlutter({root,file,widget:'HomePage'})).requiredNamed,['title']);
});
test('diagnostic harness includes bounded actual render tree and semantics traversal',()=>{
 const code=harness({importUri:'package:sample/home.dart',widget:'HomePage',viewport:{width:390,height:844,pixelRatio:1},diagnosticsOutput:'/tmp/diagnostics.json'});
 assert.match(code,/tester.ensureSemantics/);assert.match(code,/didExceedMaxLines/);assert.match(code,/SemanticsAction.tap/);assert.match(code,/20000/);
});

test('subprocess execution supports cancellation',async()=>{
 const {run}=await import('../src/core.mjs');
 const controller=new AbortController();
 const promise=run(process.execPath,['-e','setTimeout(()=>{},30000)'],{signal:controller.signal,timeout:10000});
 setTimeout(()=>controller.abort(),100);
 await assert.rejects(promise,/cancelled/);
});
test('MCP bounds oversized messages and remains available',async t=>{
 const root=await setup(t);
 const req=JSON.stringify({jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2025-11-25'}});
 const child=spawnSync(process.execPath,['bin/mcp.mjs','--root',root],{cwd:new URL('..',import.meta.url),input:'x'.repeat(1024*1024+1)+'\n'+req+'\n',encoding:'utf8',timeout:10000});
 assert.equal(child.status,0,child.stderr);const lines=child.stdout.trim().split('\n').map(JSON.parse);assert.match(lines[0].error.message,/1 MiB/);assert.equal(lines[1].result.serverInfo.name,'flutter-lens');
});


test('bounded scenario validation rejects ambiguous or unsupported actions',async()=>{
 const {validateSteps,harness}=await import('../skills/flutter-lens/scripts/flutter.mjs');
 assert.throws(()=>validateSteps([{action:'tap',key:'a',text:'a'}]),/exactly one/);
 assert.throws(()=>validateSteps([{action:'pump',ms:99999}]),/2000/);
 assert.throws(()=>validateSteps([{action:'exec',code:'no'}]),/unsupported/);
 assert.throws(()=>validateSteps(Array(13).fill({action:'pump',ms:1})),/12 steps/);
 const steps=validateSteps([{action:'tap',key:'show-details'},{action:'expectPresent',text:'Balance: 2400 ETB'}]);
 const dart=harness({importUri:'package:example/interaction.dart',widget:'InteractionPage',viewport:{width:390,height:844,pixelRatio:1},steps});
 assert.match(dart,/tester\.tap\(lensFinder0\)/);
 assert.match(dart,/expected exactly one matching widget/);
 assert.ok(dart.indexOf('tester.tap(lensFinder0)')<dart.indexOf('boundary.toImage'));
});

test('element inspection and environment validation are bounded and text is opt-in',async()=>{
 const {harness,validateEnvironment}=await import('../skills/flutter-lens/scripts/flutter.mjs');
 assert.throws(()=>validateEnvironment({textScale:100}),/textScale/);
 assert.throws(()=>validateEnvironment({direction:'other'}),/direction/);
 assert.throws(()=>validateEnvironment({safeArea:[0,-1,0,0]}),/safeArea/);
 assert.throws(()=>validateEnvironment({includeText:true}),/requires elements/);
 const opts={importUri:'package:example/page.dart',widget:'Page',viewport:{width:390,height:844,pixelRatio:1},elementsOutput:'elements.json',environment:validateEnvironment({textScale:1.5,direction:'rtl',safeArea:[0,24,0,16]})};
 const h=harness(opts);assert.match(h,/TextScaler.linear\(1.5\)/);assert.match(h,/TextDirection.rtl/);assert.match(h,/top: 24/);assert.match(h,/nodes.length >= 200/);assert.doesNotMatch(h,/node\['text'\] =/);
 assert.match(harness({...opts,includeText:true}),/node\['text'\] =/);
});

test('review retains actual image on reference mismatch; cases reject path/field injection and preserve failures',async t=>{
 const root=await setup(t);
 const {review,renderCases,validateCases}=await import('../skills/flutter-lens/scripts/review.mjs');
 await writeFile(path.join(root,'reference.png'),solid(2,2));
 const renderer=async opts=>{if(opts.widget==='Bad')throw Error('fixture failed');return {image:solid(2,2),dimensions:{width:2,height:2},framework:'flutter'};};
 const r=await review({root,trusted:true,reference:'reference.png',file:'lib/home.dart',widget:'HomePage'},{renderer});assert.equal(r.comparison.changedPixels,0);assert.ok(r.diff);
 await writeFile(path.join(root,'wrong.png'),solid(1,1));
 const wrong=await review({root,trusted:true,reference:'wrong.png'},{renderer});assert.ok(wrong.image);assert.match(wrong.comparisonError,/dimensions differ/);
 assert.throws(()=>validateCases([{name:'../escape',file:'a.dart',widget:'Page'}]),/unique lowercase/);
 assert.throws(()=>validateCases([{name:'safe',root:'..',file:'a.dart',widget:'Page'}]),/Unknown/);
 const batch=await renderCases({root,trusted:true,outDir:path.join(root,'results'),cases:[{name:'good',file:'lib/home.dart',widget:'HomePage'},{name:'bad',file:'lib/home.dart',widget:'Bad'}]},{renderer});
 assert.equal(batch.ok,false);assert.ok(batch.results[0].ok);assert.match(batch.results[1].error,/fixture failed/);assert.ok(batch.elapsedMs>=0);
});

test('bounded constructor values cannot inject Dart expressions',async()=>{
 const {constructorExpression}=await import('../skills/flutter-lens/scripts/constructor-args.mjs');
 const malicious="'); throw Error(); // $x";
 const expr=constructorExpression({positional:[42,true,null],named:{title:malicious}});
 assert.match(expr,/^42, true, null, title: String.fromCharCodes\(\[/);
 assert.ok(!expr.includes(malicious));
 assert.throws(()=>constructorExpression({named:{"x); evil(":1}}),/Invalid named/);
 assert.throws(()=>constructorExpression({named:{model:{secret:'x'}}}),/Complex objects/);
 assert.throws(()=>constructorExpression({positional:Array(13).fill(1)}),/At most/);
 assert.throws(()=>constructorExpression({named:{title:'x'.repeat(501)}}),/500/);
 assert.throws(()=>constructorExpression({positional:null}),/Expected positional/);
 assert.throws(()=>constructorExpression({code:'evil()'}),/constructorArgs/);
});

test('animation sample times enforce count, monotonicity and duration bounds',async()=>{
 const {validateFrameTimes}=await import('../skills/flutter-lens/scripts/animation-times.mjs');
 assert.deepEqual(validateFrameTimes([0,100,5000]),[0,100,5000]);
 for(const x of [[],[0],[0,0],[100,0],[0,5001],[0,1.5],Array.from({length:9},(_,i)=>i),['0',100]])assert.throws(()=>validateFrameTimes(x),/Frame times/);
});

test('project lock serializes concurrent operations and cleans on failure',async t=>{
 const {withProjectLock}=await import('../skills/flutter-lens/scripts/project-lock.mjs');
 const root=await setup(t);let active=0,max=0;
 const action=async()=>{active++;max=Math.max(active,max);await new Promise(r=>setTimeout(r,40));active--;};
 await Promise.all([withProjectLock(root,action),withProjectLock(root,action)]);
 assert.equal(max,1);assert.ok(!(await readdir(root)).includes('.flutter-lens-render.lock'));
 await assert.rejects(withProjectLock(root,async()=>{throw Error('fixture failed');}),/fixture failed/);
 assert.ok(!(await readdir(root)).includes('.flutter-lens-render.lock'));
 await mkdir(path.join(root,'.flutter-lens-render.lock'));
 await assert.rejects(withProjectLock(root,action,{waitMs:20}),/lock is busy/);
 const controller=new AbortController();controller.abort();
 await assert.rejects(withProjectLock(root,action,{signal:controller.signal}),/cancelled/);
 assert.ok((await readdir(root)).includes('.flutter-lens-render.lock'));
});
test('selected input fingerprints detect edits and never read paths outside project',async t=>{
 const {fingerprintFiles,sameFingerprints}=await import('../skills/flutter-lens/scripts/provenance.mjs');
 const root=await setup(t);const before=await fingerprintFiles(root,['lib/home.dart','pubspec.lock','../outside']);
 assert.equal(before['lib/home.dart'].status,'hashed');assert.notEqual(before['../outside'].status,'hashed');
 await writeFile(path.join(root,'lib/home.dart'),'changed');
 const after=await fingerprintFiles(root,['lib/home.dart','pubspec.lock','../outside']);
 assert.equal(sameFingerprints(before,after),false);
});
test('render recovery gives specific, conservative advice',async()=>{
 const {classifyRenderFailure}=await import('../skills/flutter-lens/scripts/recovery.mjs');
 for(const [s,c] of [['ProviderNotFoundException','missing-provider'],['MissingPluginException','missing-plugin'],['Required named parameter','constructor'],['A RenderFlex overflowed','layout-overflow'],['NetworkImageLoadException','network-image'],['unknown','render-failed']])assert.equal(classifyRenderFailure(Error(s)).code,c);
});

test('MCP discovery can succeed before a missing Flutter executable blocks rendering', {skip:process.platform==='win32'},async t=>{
 const root=await setup(t);
 const request=(id,method,params={})=>({jsonrpc:'2.0',id,method,params});
 const messages=[
  request(1,'initialize'),
  request(2,'tools/call',{name:'discover_screens',arguments:{}}),
  request(3,'tools/call',{name:'render_screen',arguments:{file:'lib/home.dart',widget:'HomePage'}}),
 ];
 const result=spawnSync(process.execPath,['bin/mcp.mjs','--root',root,'--trusted-workspace'],{
  cwd:new URL('..',import.meta.url),env:{...process.env,PATH:''},encoding:'utf8',timeout:10000,
  input:messages.map(value=>JSON.stringify(value)).join('\n')+'\n',
 });
 assert.equal(result.status,0,result.stderr);
 const [,discovery,render]=result.stdout.trim().split('\n').map(JSON.parse);
 assert.equal(JSON.parse(discovery.result.content[0].text)[0].widget,'HomePage');
 assert.equal(render.result.isError,true);
 assert.match(render.result.content[0].text,/spawn flutter ENOENT/);
 assert.match(render.result.content[0].text,/recovery \[missing-flutter-sdk\]/);
 assert.match(render.result.content[0].text,/PATH.*MCP server.*flutter --version/);
});

test('Flutter SDK recovery recognizes the Windows launcher error conservatively',async()=>{
 const {classifyRenderFailure}=await import('../skills/flutter-lens/scripts/recovery.mjs');
 const windows=new Error("flutter exited 1\n'flutter' is not recognized as an internal or external command,\noperable program or batch file.");
 assert.equal(classifyRenderFailure(windows).code,'missing-flutter-sdk');
 assert.equal(classifyRenderFailure(new Error('spawn dart ENOENT')).code,'render-failed');
});

test('render gives localization recovery for explicit Flutter diagnostics',async t=>{
 const root=await setup(t);
 const {render:renderPreview}=await import('../src/index.mjs');
 const input={root,trusted:true,file:'lib/home.dart',widget:'HomePage'};
 const failure=new Error('No MaterialLocalizations found.\nTextField widgets require MaterialLocalizations.');
 await assert.rejects(renderPreview(input,{runner:async()=>{throw failure;}}),error=>{
  assert.equal(error.cause,failure);
  assert.match(error.message,/No MaterialLocalizations found/);
  assert.match(error.message,/recovery \[missing-localizations\]/);
  assert.match(error.message,/localizationsDelegates.*supportedLocales/);
  return true;
 });
 const {classifyRenderFailure}=await import('../skills/flutter-lens/scripts/recovery.mjs');
 assert.equal(classifyRenderFailure(new Error('Null check operator used on a null value')).code,'render-failed');
});

test('render recovery distinguishes missing preview assets from missing fonts',async t=>{
 const root=await setup(t);
 const {render:renderPreview}=await import('../src/index.mjs');
 const failure=new Error('Unable to load asset: "packages/design_system/assets/logo.png".');
 await assert.rejects(renderPreview({root,trusted:true,file:'lib/home.dart',widget:'HomePage'},{
  runner:async()=>{throw failure;},
 }),error=>{
  assert.equal(error.cause,failure);
  assert.match(error.message,/packages\/design_system\/assets\/logo\.png/);
  assert.match(error.message,/recovery \[missing-asset\]/);
  assert.match(error.message,/pubspec\.yaml/);
  return true;
 });
 const {classifyRenderFailure}=await import('../skills/flutter-lens/scripts/recovery.mjs');
 assert.equal(classifyRenderFailure(new Error('Unable to load asset: "fonts/brand.ttf".')).code,'font');
});

test('render advises a router fixture when a GoRouter screen lacks route context',async t=>{
 const root=await setup(t);
 const {render:renderPreview}=await import('../src/index.mjs');
 const failure=new Error('The following assertion was thrown while handling a gesture:\nNo GoRouter found in context');
 await assert.rejects(
  renderPreview({root,trusted:true,file:'lib/home.dart',widget:'HomePage'},{runner:async()=>{throw failure;}}),
  error=>{
   assert.equal(error.cause,failure);
   assert.match(error.message,/No GoRouter found in context/);
   assert.match(error.message,/recovery \[missing-router\].*MaterialApp\.router/);
   return true;
  },
 );
});

test('independent Node processes cannot overlap project render lock', {timeout:20000}, async t=>{
 const root=await setup(t);
 const moduleUrl=new URL('../skills/flutter-lens/scripts/project-lock.mjs',import.meta.url).href;
 const childCode="import {withProjectLock} from "+JSON.stringify(moduleUrl)+"; import {writeFile,unlink} from 'node:fs/promises'; import path from 'node:path'; const root=process.argv[1]; await withProjectLock(root,async()=>{const marker=path.join(root,'critical-section');await writeFile(marker,String(process.pid),{flag:'wx'});try{await new Promise(r=>setTimeout(r,250));}finally{await unlink(marker);}}, {waitMs:5000});";
 await Promise.all(Array.from({length:3},()=>promisify(execFile)(process.execPath,['--input-type=module','-e',childCode,root],{timeout:10000})));
 assert.ok(!(await readdir(root)).includes('.flutter-lens-render.lock'));
 assert.ok(!(await readdir(root)).includes('critical-section'));
});
test('fingerprint output safely handles unusual literal file names',async t=>{
 const {fingerprintFiles}=await import('../skills/flutter-lens/scripts/provenance.mjs');
 const root=await setup(t);
 await writeFile(path.join(root,'__proto__'),'ordinary file');
 const result=await fingerprintFiles(root,['__proto__']);
 assert.ok(Object.hasOwn(result,'__proto__'));
 assert.equal(result.__proto__.status,'hashed');
});
