import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,mkdir,rm,readdir,readFile} from 'node:fs/promises';
import os from 'node:os';import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {normalizeViewport,checkPng,discover,resolveInside} from '../src/core.mjs';
import {render,harness} from '../src/flutter.mjs';
import {adapterFor} from '../src/index.mjs';
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+l3ZkAAAAASUVORK5CYII=','base64');
async function setup(t){const root=await mkdtemp(path.join(os.tmpdir(),'lens-test-'));t.after(()=>rm(root,{recursive:true,force:true}));await mkdir(path.join(root,'lib'));await writeFile(path.join(root,'pubspec.yaml'),'name: sample\n');await writeFile(path.join(root,'lib','home.dart'),'class HomePage extends StatelessWidget {}');return root;}
test('viewport defaults, limits, device lookup',()=>{assert.deepEqual(normalizeViewport({}),{width:390,height:844,pixelRatio:2});assert.throws(()=>normalizeViewport({width:1}));assert.throws(()=>normalizeViewport({device:'constructor'}));assert.throws(()=>normalizeViewport({width:1600,height:2400,pixelRatio:3}));});
test('PNG header parsing',()=>{assert.deepEqual(checkPng(png),{width:1,height:1});assert.throws(()=>checkPng(Buffer.from('not a png')));});
test('discovery and containment',async t=>{const root=await setup(t);assert.deepEqual(await discover(root),[{file:'lib/home.dart',widget:'HomePage',likelyScreen:true}]);await assert.rejects(resolveInside(root,'..'),/escapes/);});
test('harness generation',()=>{const code=harness({importUri:'package:sample/home.dart',widget:'HomePage',viewport:{width:390,height:844,pixelRatio:2},dark:true});assert.match(code,/preview\.HomePage\(\)/);assert.match(code,/Size\(780, 1688\)/);assert.match(code,/Brightness.dark/);assert.match(code,/boundary.toImage\(pixelRatio: 2\)/);});
test('untrusted execution and invalid class blocked',async t=>{const root=await setup(t);await assert.rejects(render({root}),/trusted/);await assert.rejects(render({root,trusted:true,file:'lib/home.dart',widget:'HomePage(); evil'}),/class name/);});
test('mocked subprocess failure cleans generated test',async t=>{const root=await setup(t);await assert.rejects(render({root,trusted:true,file:'lib/home.dart',widget:'HomePage'},{runner:async(command,args)=>{assert.equal(command,'flutter');assert.match(await readFile(path.join(root,args.at(-1)),'utf8'),/preview.HomePage/);throw new Error('mock failure');}}),/mock failure/);assert.ok(!(await readdir(root)).includes('test'));});
test('mocked successful render plumbing (not real pixels)',async t=>{const root=await setup(t);const result=await render({root,trusted:true,file:'lib/home.dart',widget:'HomePage',width:100,height:100,pixelRatio:1},{runner:async(cmd,args)=>{const file=path.join(root,args.at(-1));const fake=Buffer.from(png);fake.writeUInt32BE(100,16);fake.writeUInt32BE(100,20);await writeFile(path.join(path.dirname(file),'capture.png'),fake);}});assert.equal(result.mimeType,'image/png');assert.deepEqual(result.dimensions,{width:100,height:100});assert.ok(!(await readdir(root)).includes('test'));});
test('unsupported adapters are not advertised as implemented',()=>assert.throws(()=>adapterFor('swiftui'),/Unsupported/));
test('MCP initialize, list, call, trust and traversal errors',async t=>{const root=await setup(t);const req=(id,method,params={})=>JSON.stringify({jsonrpc:'2.0',id,method,params});const child=spawnSync(process.execPath,['bin/mcp.mjs','--root',root],{cwd:new URL('..',import.meta.url),input:[req(1,'initialize',{protocolVersion:'2025-06-18'}),req(2,'tools/list'),req(3,'tools/call',{name:'discover_screens'}),req(4,'tools/call',{name:'render_screen',arguments:{file:'lib/home.dart',widget:'HomePage'}}),req(5,'tools/call',{name:'discover_screens',arguments:{project:'..'}})].join('\n')+'\n',encoding:'utf8',timeout:10000});assert.equal(child.status,0,child.stderr);const lines=child.stdout.trim().split('\n').map(JSON.parse);assert.equal(lines[0].result.protocolVersion,'2025-06-18');assert.equal(lines[1].result.tools.length,3);assert.match(lines[2].result.content[0].text,/HomePage/);assert.equal(lines[3].result.isError,true);assert.equal(lines[4].result.isError,true);});
test('installed skill is self-contained without repo or node_modules',async t=>{
 const root=await setup(t);
 const {cp}=await import('node:fs/promises');
 const installed=path.join(root,'installed-skill');
 await cp(new URL('../skills/flutter-lens',import.meta.url),installed,{recursive:true});
 const child=spawnSync(process.execPath,[path.join(installed,'scripts','lens.mjs'),'discover','--root',root],{cwd:root,encoding:'utf8',timeout:10000});
 assert.equal(child.status,0,child.stderr);assert.equal(JSON.parse(child.stdout)[0].widget,'HomePage');
 const devices=spawnSync(process.execPath,[path.join(installed,'scripts','lens.mjs'),'devices'],{cwd:root,encoding:'utf8',timeout:10000});
 assert.equal(devices.status,0,devices.stderr);assert.equal(JSON.parse(devices.stdout).phone.width,390);
});

test('SDK font discovery and harness registration',async t=>{
 const root=await setup(t);
 const {sdkMaterialFonts}=await import('../src/flutter.mjs');
 const {pathToFileURL}=await import('node:url');
 const sdk=path.join(root,'fake-sdk'),pkg=path.join(sdk,'packages','flutter'),fonts=path.join(sdk,'bin','cache','artifacts','material_fonts');
 await mkdir(pkg,{recursive:true});await mkdir(fonts,{recursive:true});await mkdir(path.join(root,'.dart_tool'));
 await writeFile(path.join(fonts,'Roboto-Regular.ttf'),'fixture-not-a-real-font');
 await writeFile(path.join(root,'.dart_tool','package_config.json'),JSON.stringify({packages:[{name:'flutter',rootUri:pathToFileURL(pkg).href}]}));
 const found=await sdkMaterialFonts(root);assert.deepEqual(found.Roboto,[path.join(fonts,'Roboto-Regular.ttf')]);
 const code=harness({importUri:'package:sample/home.dart',widget:'HomePage',viewport:{width:390,height:844,pixelRatio:2},sdkFonts:found});
 assert.match(code,/FontLoader\('Roboto'\)/);assert.match(code,/Roboto-Regular\.ttf/);
});

test('canonical project paths work through directory aliases',async t=>{
 const root=await setup(t);const {symlink}=await import('node:fs/promises');
 const container=await mkdtemp(path.join(os.tmpdir(),'lens-alias-'));t.after(()=>rm(container,{recursive:true,force:true}));
 const alias=path.join(container,'project');await symlink(root,alias,'junction');
 assert.deepEqual(await discover(alias),[{file:'lib/home.dart',widget:'HomePage',likelyScreen:true}]);
 await assert.rejects(resolveInside(alias,'..'),/escapes/);
});
