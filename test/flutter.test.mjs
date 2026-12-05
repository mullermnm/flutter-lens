import test from 'node:test';import assert from 'node:assert/strict';
import {render} from '../src/index.mjs';import {run,projectRoot,flutterPackageConfig} from '../src/core.mjs';
import {mkdtemp,cp,rm,mkdir,writeFile,readFile,realpath} from 'node:fs/promises';import path from 'node:path';import os from 'node:os';
import {fileURLToPath} from 'node:url';
test('REAL Flutter: dashboard and fixture produce PNGs; no simulator', {timeout:360000},async t=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'lens-real-'));t.after(()=>rm(root,{recursive:true,force:true}));
 await cp(fileURLToPath(new URL('../examples/basic',import.meta.url)),root,{recursive:true});
 await run('flutter',['pub','get'],{cwd:root});
 const first=await render({root,trusted:true,file:'lib/dashboard.dart',widget:'DashboardPage',pixelRatio:1});
 assert.deepEqual(first.dimensions,{width:390,height:844});assert.ok(first.image.length>2000);
 const second=await render({root,trusted:true,fixture:'lib/preview.dart',device:'compact',pixelRatio:1});
 assert.deepEqual(second.dimensions,{width:360,height:800});assert.ok(second.image.length>2000);
 const localizedFixture=path.join(root,'lib','localizations_preview.dart');
 const fixtureInput={root,trusted:true,fixture:'lib/localizations_preview.dart',width:240,height:280,pixelRatio:1};
 const textField="Material(child: Center(child: TextField()))";
 await writeFile(localizedFixture,"import 'package:flutter/material.dart'; Widget buildPreview() => const Directionality(textDirection: TextDirection.ltr, child: "+textField+");");
 await assert.rejects(render(fixtureInput),error=>{
  assert.match(error.message,/No MaterialLocalizations found/);
  assert.match(error.message,/recovery \[missing-localizations\]/);
  return true;
 });
 await writeFile(localizedFixture,"import 'package:flutter/material.dart'; Widget buildPreview() => const MaterialApp(home: "+textField+");");
 const localized=await render(fixtureInput);
 assert.deepEqual(localized.dimensions,{width:240,height:280});
 if(process.env.LENS_ARTIFACT_DIR){const dir=process.env.LENS_ARTIFACT_DIR;await mkdir(dir,{recursive:true});await writeFile(path.join(dir,'dashboard.png'),first.image);await writeFile(path.join(dir,'fixture.png'),second.image);}
});

test('real Flutter renders a member of a Dart pub workspace',{timeout:360000},async t=>{
 const workspace=await mkdtemp(path.join(os.tmpdir(),'lens-pub-workspace-'));
 t.after(()=>rm(workspace,{recursive:true,force:true}));
 const app=path.join(workspace,'app');
 await cp(fileURLToPath(new URL('../examples/basic',import.meta.url)),app,{recursive:true});
 const pubspecPath=path.join(app,'pubspec.yaml');
 await writeFile(pubspecPath,(await readFile(pubspecPath,'utf8')).replace(/^  sdk:.*$/m,'  sdk: ^3.6.0')+'\nresolution: workspace\n');
 await writeFile(path.join(workspace,'pubspec.yaml'),'name: lens_workspace\npublish_to: none\nenvironment:\n  sdk: ^3.6.0\nworkspace:\n  - app\n');
 await run('flutter',['pub','get'],{cwd:app});

 const root=await projectRoot(app);
 const shared=await realpath(path.join(workspace,'.dart_tool','package_config.json'));
 const config=await flutterPackageConfig(root);
 assert.equal(config.file,shared);
 assert.ok(config.packages.some(pkg=>pkg.name==='flutter_test'));
 const result=await render({root,trusted:true,file:'lib/dashboard.dart',widget:'DashboardPage',pixelRatio:1});
 assert.deepEqual(result.dimensions,{width:390,height:844});
 assert.ok(result.image.length>2000);
 assert.match(result.provenance.workspacePackageConfig.sha256,/^[a-f0-9]{64}$/);
 assert.equal(result.provenance.inputChangedDuringRender,false);
 // An agent often starts at the monorepo root, not the Flutter package.
 const {spawnSync}=await import('node:child_process');
 const {createHash}=await import('node:crypto');
 const {checkPng}=await import('../src/core.mjs');
 const req=(id,method,params={})=>JSON.stringify({jsonrpc:'2.0',id,method,params});
 const call=(id,name,args)=>req(id,'tools/call',{name,arguments:args});
 const client=spawnSync(process.execPath,[fileURLToPath(new URL('../bin/mcp.mjs',import.meta.url)),'--root',workspace,'--trusted-workspace'],{
  cwd:workspace,encoding:'utf8',timeout:150000,maxBuffer:30000000,
  input:[req(1,'initialize',{protocolVersion:'2025-06-18'}),call(2,'discover_screens',{project:'app'}),call(3,'render_screen',{project:'app',file:'lib/dashboard.dart',widget:'DashboardPage',pixelRatio:1,imageMode:'file',outputFile:'workspace-preview.png'}),call(4,'inspect_png',{project:'app',file:'workspace-preview.png'})].join('\n')+'\n',
 });
 assert.equal(client.status,0,client.stderr);
 const responses=client.stdout.trim().split('\n').map(JSON.parse);
 assert.equal(responses[1].result.isError,undefined,JSON.stringify(responses[1]));
 assert.ok(JSON.parse(responses[1].result.content[0].text).some(x=>x.widget==='DashboardPage'));
 assert.equal(responses[2].result.isError,undefined,JSON.stringify(responses[2]));
 assert.equal(responses[2].result.content.length,1);
 const metadata=JSON.parse(responses[2].result.content[0].text);
 assert.equal(metadata.workspacePath,'app/workspace-preview.png');
 const png=await readFile(path.join(workspace,metadata.workspacePath));
 assert.deepEqual(checkPng(png),{width:390,height:844});
 assert.equal(metadata.imageSha256,createHash('sha256').update(png).digest('hex'));
 assert.equal(responses[3].result.isError,undefined,JSON.stringify(responses[3]));
 const inspected=JSON.parse(responses[3].result.content[0].text);
 assert.equal(inspected.sha256,metadata.imageSha256);

});

test('real Flutter keeps safe area logical at fractional pixel ratio',{timeout:360000},async t=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'lens-viewport-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 await cp(fileURLToPath(new URL('../examples/basic',import.meta.url)),root,{recursive:true});
 await run('flutter',['pub','get'],{cwd:root});
 await writeFile(path.join(root,'lib','viewport_preview.dart'),[
  "import 'package:flutter/material.dart';",
  'Widget buildPreview() => MaterialApp(home: Builder(builder: (context) {',
  '  final padding = MediaQuery.paddingOf(context);',
  "  return SafeArea(child: Align(alignment: Alignment.topLeft, child: Text(padding.toString(), key: const ValueKey('safe-label'))));",
  '}));',
 ].join('\n'));
 const result=await render({root,trusted:true,fixture:'lib/viewport_preview.dart',width:240,height:280,pixelRatio:1.5,safeArea:[8,24,4,12],elements:true,includeText:true});
 assert.deepEqual(result.dimensions,{width:360,height:420});
 const {parsePng}=await import('../skills/flutter-lens/scripts/png.mjs');
 const decoded=parsePng(result.image,{decode:true});
 assert.equal(decoded.pixels.length,360*420*4);
 const label=result.elements.elements.find(element=>element.key==='safe-label');
 assert.ok(label?.text?.includes('8.0, 24.0, 4.0, 12.0'));
 assert.deepEqual([label.bounds.x,label.bounds.y],[8,24]);
});

test('the demo CLI renders a PNG from an empty working directory',{timeout:360000},async t=>{
 const directory=await mkdtemp(path.join(os.tmpdir(),'lens-demo-caller-'));
 t.after(()=>rm(directory,{recursive:true,force:true}));
 const cli=fileURLToPath(new URL('../bin/lens.mjs',import.meta.url));
 const output=path.join(directory,'demo.png');
 const result=await run(process.execPath,[cli,'demo','--out',output],{cwd:directory,timeout:300000});
 const report=JSON.parse(result.out);
 assert.equal(report.demo,true);
 assert.equal(report.path,output);
 const {checkPng}=await import('../src/core.mjs');
 assert.deepEqual(checkPng(await readFile(output)),{width:360,height:800});
});

test('a missing SDK font emits a warning and still captures a Flutter PNG',{timeout:360000},async t=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'lens-font-warning-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 await cp(fileURLToPath(new URL('../examples/basic',import.meta.url)),root,{recursive:true});
 await run('flutter',['pub','get'],{cwd:root});
 const {harness}=await import('../src/flutter.mjs');
 const {checkPng}=await import('../src/core.mjs');
 const output=path.join(root,'preview.png');
 await mkdir(path.join(root,'test'),{recursive:true});
 await writeFile(path.join(root,'test','font_warning_test.dart'),harness({
  importUri:'package:lens_example/dashboard.dart',
  widget:'DashboardPage',
  viewport:{width:360,height:800,pixelRatio:1},
  sdkFonts:{LensMissing:[path.join(root,'missing.ttf')]},
  output,
 }));
 const result=await run('flutter',['test','--no-pub','--reporter','expanded','test/font_warning_test.dart'],{cwd:root});
 assert.match(result.out+'\n'+result.err,/^Flutter Lens SDK font warning:/m);
 assert.deepEqual(checkPng(await readFile(output)),{width:360,height:800});
});

test('installed skill and real MCP PNG response',{timeout:360000},async t=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'lens-install-real-'));t.after(()=>rm(root,{recursive:true,force:true}));
 await cp(fileURLToPath(new URL('../examples/basic',import.meta.url)),root,{recursive:true});
 await run('flutter',['pub','get'],{cwd:root});
 const skill=path.join(root,'installed-skill');await cp(fileURLToPath(new URL('../skills/flutter-lens',import.meta.url)),skill,{recursive:true});
 const {spawnSync}=await import('node:child_process');const {readFile}=await import('node:fs/promises');const {checkPng}=await import('../src/core.mjs');
 const result=spawnSync(process.execPath,[path.join(skill,'scripts','lens.mjs'),'render','--root',root,'--trusted','--file','lib/dashboard.dart','--widget','DashboardPage','--pixel-ratio','1'],{cwd:root,encoding:'utf8',timeout:150000,maxBuffer:20000000});
 assert.equal(result.status,0,result.stderr);const data=JSON.parse(result.stdout);
 t.after(()=>rm(path.dirname(data.path),{recursive:true,force:true}));
 assert.deepEqual(checkPng(await readFile(data.path)),{width:390,height:844});
 const req=(id,method,params={})=>JSON.stringify({jsonrpc:'2.0',id,method,params});
 const client=spawnSync(process.execPath,[path.join(skill,'scripts','mcp.mjs'),'--root',root,'--trusted-workspace'],{cwd:root,input:[req(1,'initialize',{protocolVersion:'2025-06-18'}),req(2,'tools/call',{name:'render_screen',arguments:{file:'lib/dashboard.dart',widget:'DashboardPage',pixelRatio:1,outputFile:'mcp-preview.png'}}),req(3,'tools/call',{name:'render_screen',arguments:{file:'lib/dashboard.dart',widget:'DashboardPage',pixelRatio:1,outputFile:'mcp-file-only.png',imageMode:'file'}}),req(4,'tools/call',{name:'review_screen',arguments:{file:'lib/dashboard.dart',widget:'DashboardPage',pixelRatio:1,reference:'mcp-preview.png',outputFile:'mcp-review.png',imageMode:'file'}})].join('\n')+'\n',encoding:'utf8',timeout:150000,maxBuffer:30000000});
 assert.equal(client.status,0,client.stderr);const lines=client.stdout.trim().split('\n').map(JSON.parse);assert.equal(lines[1].result.isError,undefined,JSON.stringify(lines[1].result));const im=lines[1].result.content.find(x=>x.type==='image');assert.ok(im);assert.equal(im.mimeType,'image/png');assert.deepEqual(checkPng(Buffer.from(im.data,'base64')),{width:390,height:844});assert.deepEqual(await readFile(path.join(root,'mcp-preview.png')),Buffer.from(im.data,'base64'));
 assert.equal(lines[2].result.isError,undefined,JSON.stringify(lines[2].result));assert.equal(lines[2].result.content.length,1);assert.equal(lines[2].result.content[0].type,'text');const fileOnly=JSON.parse(lines[2].result.content[0].text);assert.equal(fileOnly.imageMode,'file');assert.equal(fileOnly.workspacePath,'mcp-file-only.png');assert.deepEqual(checkPng(await readFile(path.join(root,fileOnly.workspacePath))),{width:390,height:844});const {createHash}=await import('node:crypto');assert.equal(fileOnly.imageSha256,createHash('sha256').update(await readFile(path.join(root,fileOnly.workspacePath))).digest('hex'));
 const reviewed=lines.find(line=>line.id===4);
 assert.equal(reviewed.result.isError,undefined,JSON.stringify(reviewed.result));
 assert.deepEqual(reviewed.result.content.map(item=>item.type),['text']);
 const reviewReport=JSON.parse(reviewed.result.content[0].text);
 assert.equal(reviewReport.imageMode,'file');
 assert.equal(reviewReport.metadata.workspacePath,'mcp-review.png');
 const reviewedPng=await readFile(path.join(root,'mcp-review.png'));
 assert.deepEqual(checkPng(reviewedPng),{width:390,height:844});
 assert.equal(reviewReport.metadata.imageSha256,createHash('sha256').update(reviewedPng).digest('hex'));
 assert.equal(typeof reviewReport.comparison.changedPixels,'number');
});

test('real responsive preview matrix writes distinct PNGs and manifest',{timeout:360000},async t=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'lens-matrix-real-'));t.after(()=>rm(root,{recursive:true,force:true}));
 await cp(fileURLToPath(new URL('../examples/basic',import.meta.url)),root,{recursive:true});
 await run('flutter',['pub','get'],{cwd:root});
 const {renderMatrix}=await import('../skills/flutter-lens/scripts/artifacts.mjs');
 const result=await renderMatrix({root,trusted:true,file:'lib/dashboard.dart',widget:'DashboardPage',pixelRatio:1,variants:'phone:light,compact:dark',outDir:path.join(root,'matrix')});
 assert.equal(result.ok,true,JSON.stringify(result));
 assert.ok(result.results.every(r=>r.provenance.inputFiles['pubspec.yaml'].status==='hashed'&&!r.provenance.inputChangedDuringRender));assert.deepEqual(result.results.map(x=>x.dimensions),[{width:390,height:844},{width:360,height:800}]);
 if(process.env.LENS_ARTIFACT_DIR){await mkdir(process.env.LENS_ARTIFACT_DIR,{recursive:true});for(const shot of result.results)await cp(shot.path,path.join(process.env.LENS_ARTIFACT_DIR,'matrix-'+shot.device+'-'+shot.theme+'.png'));}
});

test('actual Flutter render tree detects deliberately truncated text',{timeout:360000},async t=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'lens-diagnostic-'));t.after(()=>rm(root,{recursive:true,force:true}));
 await cp(fileURLToPath(new URL('../examples/basic',import.meta.url)),root,{recursive:true});
 await run('flutter',['pub','get'],{cwd:root});
 const result=await render({root,trusted:true,file:'lib/diagnostics.dart',widget:'DiagnosticsPage',pixelRatio:1,diagnostics:true});
 assert.ok(result.diagnostics.findings.some(x=>x.kind==='text-truncated'),JSON.stringify(result.diagnostics));
 assert.equal(result.provenance.sourceSha256.length,64);assert.equal(result.imageSha256.length,64);
 assert.equal(result.diagnostics.coordinateSpace,'logical-pixels');
 if(process.env.LENS_ARTIFACT_DIR){const dir=process.env.LENS_ARTIFACT_DIR;await mkdir(dir,{recursive:true});await writeFile(path.join(dir,'diagnostic-example.png'),result.image);await writeFile(path.join(dir,'diagnostic-example.json'),JSON.stringify(result.diagnostics,null,2));}
});


test('real Flutter interaction scenario captures changed widget state',{timeout:360000},async t=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'lens-interaction-'));t.after(()=>rm(root,{recursive:true,force:true}));
 await cp(fileURLToPath(new URL('../examples/basic',import.meta.url)),root,{recursive:true});
 await run('flutter',['pub','get'],{cwd:root});
 const input={root,trusted:true,file:'lib/interaction.dart',widget:'InteractionPage',pixelRatio:1};
 const before=await render(input);
 const after=await render({...input,elements:true,steps:[{action:'tap',key:'show-details'},{action:'expectPresent',text:'Balance: 2400 ETB'}]});
 assert.equal(after.scenario.completed,2);
 assert.ok(after.elements.elements.some(n=>n.key==='show-details'&&n.bounds.width>0));
 assert.equal(after.elements.textIncluded,false);assert.ok(after.elements.elements.every(n=>!Object.hasOwn(n,'text')));
 const scaled=await render({...input,elements:true,includeText:true,textScale:1.5,direction:'rtl',safeArea:[0,24,0,16]});
 assert.ok(scaled.elements.elements.some(n=>n.text==='Show details'));
 assert.ok(scaled.elements.elements.every(n=>!n.text?.includes('account details')));
 assert.ok(scaled.elements.elements.every(n=>n.key!=='hidden-label'&&n.text!=='Hidden preview label'));
 assert.notEqual(scaled.imageSha256,before.imageSha256);
 assert.notEqual(before.imageSha256,after.imageSha256);
 await writeFile(path.join(root,'reference.png'),before.image);
 const {review}=await import('../skills/flutter-lens/scripts/review.mjs');
 const reviewed=await review({...input,reference:'reference.png',steps:[{action:'tap',key:'show-details'}]});
 assert.ok(reviewed.comparison.changedPixels>0);assert.ok(reviewed.diff);
 if(process.env.LENS_ARTIFACT_DIR){await mkdir(process.env.LENS_ARTIFACT_DIR,{recursive:true});await writeFile(path.join(process.env.LENS_ARTIFACT_DIR,'interaction-before.png'),before.image);await writeFile(path.join(process.env.LENS_ARTIFACT_DIR,'interaction-after.png'),after.image);}
});

test('real Flutter required-argument widget renders four synthetic states',{timeout:360000},async t=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'lens-states-'));t.after(()=>rm(root,{recursive:true,force:true}));
 await cp(fileURLToPath(new URL('../examples/basic',import.meta.url)),root,{recursive:true});
 await run('flutter',['pub','get'],{cwd:root});
 const {renderCases}=await import('../skills/flutter-lens/scripts/review.mjs');
 const states=['loading','empty','error','populated'];
 const result=await renderCases({root,trusted:true,cases:states.map(name=>({name,file:'lib/states.dart',widget:'StatePage',pixelRatio:1,constructorArgs:{named:{status:name,title:'Synthetic savings'}}})),outDir:path.join(root,'cases')});
 assert.equal(result.ok,true,JSON.stringify(result));
 assert.equal(new Set(result.results.map(r=>r.imageSha256)).size,4);
 assert.ok(result.results.every(r=>r.elapsedMs>=0&&r.provenance.constructorArgsProvided===true));
 if(process.env.LENS_ARTIFACT_DIR){const dir=process.env.LENS_ARTIFACT_DIR;await mkdir(dir,{recursive:true});for(const r of result.results)await cp(r.path,path.join(dir,'state-'+r.name+'.png'));await writeFile(path.join(dir,'state-timings.json'),JSON.stringify(result.results.map(({name,elapsedMs,imageSha256})=>({name,elapsedMs,imageSha256})),null,2));}
});

test('real Flutter animation frames from a single widget-test session',{timeout:360000},async t=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'lens-animation-'));t.after(()=>rm(root,{recursive:true,force:true}));
 await cp(fileURLToPath(new URL('../examples/basic',import.meta.url)),root,{recursive:true});
 await run('flutter',['pub','get'],{cwd:root});
 const {captureAnimation}=await import('../skills/flutter-lens/scripts/animation.mjs');
 const result=await captureAnimation({root,trusted:true,file:'lib/animation.dart',widget:'AnimationPage',pixelRatio:1,settleMs:0,frameTimesMs:[0,200,800],outDir:path.join(root,'frames')});
 assert.deepEqual(result.frames.map(x=>x.timeMs),[0,200,800]);assert.equal(new Set(result.frames.map(x=>x.imageSha256)).size,3);
 if(process.env.LENS_ARTIFACT_DIR){const dir=process.env.LENS_ARTIFACT_DIR;await mkdir(dir,{recursive:true});for(const r of result.frames)await cp(r.path,path.join(dir,'animation-'+r.timeMs+'.png'));await writeFile(path.join(dir,'animation-timings.json'),JSON.stringify({elapsedMs:result.elapsedMs,frames:result.frames.map(({timeMs,imageSha256})=>({timeMs,imageSha256}))},null,2));}
});

test('an observation preserves the rendered animation frame until an explicit pump',{timeout:360000},async t=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'lens-observation-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 await cp(fileURLToPath(new URL('../examples/basic',import.meta.url)),root,{recursive:true});
 await run('flutter',['pub','get'],{cwd:root});
 const input={root,trusted:true,file:'lib/animation.dart',widget:'AnimationPage',pixelRatio:1,settleMs:0};
 const assertion={action:'expectPresent',text:'Synthetic animation'};
 const first=await render(input);
 const observed=await render({...input,steps:[assertion]});
 const advanced=await render({...input,steps:[assertion,{action:'pump',ms:200}]});
 assert.equal(observed.scenario.completed,1);
 assert.equal(observed.imageSha256,first.imageSha256);
 assert.notEqual(advanced.imageSha256,first.imageSha256);
});

test('repeat-render benchmark verifies same-input screenshot determinism',{timeout:360000},async t=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'lens-repeat-'));t.after(()=>rm(root,{recursive:true,force:true}));
 await cp(fileURLToPath(new URL('../examples/basic',import.meta.url)),root,{recursive:true});
 await run('flutter',['pub','get'],{cwd:root});
 const input={root,trusted:true,file:'lib/states.dart',widget:'StatePage',pixelRatio:1,constructorArgs:{named:{status:'populated',title:'Synthetic savings'}}};
 const samples=[];
 for(let i=0;i<3;i++){
  const r=await render(input);
  assert.equal(r.provenance.inputChangedDuringRender,false);
  samples.push({iteration:i+1,elapsedMs:r.elapsedMs,imageSha256:r.imageSha256,inputFiles:r.provenance.inputFiles});
 }
 assert.equal(new Set(samples.map(s=>s.imageSha256)).size,1);
 const sdk=await run('flutter',['--version'],{cwd:root,timeout:30000});
 const report={schemaVersion:1,host:process.platform,architecture:process.arch,node:process.version,flutter:sdk.out.trim(),fixture:'StatePage populated',phase:'after pub get; first then repeated identical renders',samples};
 if(process.env.LENS_ARTIFACT_DIR){const dir=process.env.LENS_ARTIFACT_DIR;await mkdir(dir,{recursive:true});await writeFile(path.join(dir,'repeat-render-benchmark.json'),JSON.stringify(report,null,2));}
});
