import {mkdir,mkdtemp,readFile,writeFile,rm,stat,realpath,rmdir} from 'node:fs/promises';
import path from 'node:path';
import {projectRoot,resolveInside,within,normalizeViewport,run,checkPng,discover} from './core.mjs';
const ident=/^[A-Z][A-Za-z0-9_]*$/;
const dartString=s=>"'"+s.replaceAll('\\','\\\\').replaceAll("'","\\'").replaceAll('$','\\$').replaceAll('\n','\\n').replaceAll('\r','\\r')+"'";
export function harness({importUri,widget,fixture=false,viewport:v,dark=false,settleMs=300,fontFile,output='OUTPUT_PLACEHOLDER'}){
  const expression=fixture?'preview.buildPreview()':'preview.'+widget+'()';
  const target=fixture?'target':'MaterialApp(debugShowCheckedModeBanner: false, theme: ThemeData(brightness: Brightness.'+(dark?'dark':'light')+(fontFile?", fontFamily: 'LensPreview'":"")+'), home: target)';
  return [
    "import 'dart:io';","import 'dart:ui' as ui;","import 'dart:typed_data';","import 'dart:convert';",
    "import 'package:flutter/material.dart';","import 'package:flutter/rendering.dart';","import 'package:flutter/services.dart';",
    "import 'package:flutter_test/flutter_test.dart';","import "+dartString(importUri)+" as preview;",
    "void main() { testWidgets('Flutter Lens capture', (tester) async {",
    "tester.view.devicePixelRatio = "+v.pixelRatio+";",
    "tester.view.physicalSize = const Size("+v.width*v.pixelRatio+", "+v.height*v.pixelRatio+");",
    "addTearDown(tester.view.resetPhysicalSize); addTearDown(tester.view.resetDevicePixelRatio);",
    "await tester.runAsync(() async {",
    "try { final manifest = jsonDecode(await rootBundle.loadString('FontManifest.json')) as List;",
    "for (final item in manifest) { final loader = FontLoader(item['family'] as String);",
    "for (final font in item['fonts'] as List) { loader.addFont(rootBundle.load(font['asset'] as String)); } await loader.load(); }",
    "} catch (e) { debugPrint('Flutter Lens font warning: '+e.toString()); }",
    fontFile?"final fallback = FontLoader('LensPreview'); fallback.addFont(Future.value(ByteData.sublistView(File("+dartString(fontFile)+").readAsBytesSync()))); await fallback.load();":"",
    "}); final key = GlobalKey(); final target = "+expression+";",
    "await tester.pumpWidget(RepaintBoundary(key: key, child: "+target+"));",
    "await tester.pump(); await tester.pump(const Duration(milliseconds: "+settleMs+"));",
    "final boundary = key.currentContext!.findRenderObject()! as RenderRepaintBoundary;",
    "await tester.runAsync(() async { final image = await boundary.toImage(pixelRatio: "+v.pixelRatio+");",
    "try { final bytes = await image.toByteData(format: ui.ImageByteFormat.png);",
    "if (bytes == null) throw StateError('PNG encoding failed');",
    "File("+dartString(output)+").writeAsBytesSync(bytes.buffer.asUint8List(bytes.offsetInBytes, bytes.lengthInBytes));",
    "} finally { image.dispose(); } });",
    "final error = tester.takeException(); if (error != null) throw StateError('Flutter render exception: '+error.toString());",
    "}); }"
  ].join('\n');
}
export const flutterAdapter={id:'flutter',discover:async({root})=>discover(await projectRoot(root)),render};
export async function render(input,{runner=run}={}){
  if(input.trusted!==true)throw new Error('Rendering executes project code. Explicit trusted: true is required.');
  const root=await projectRoot(input.root??process.cwd());
  const fixture=input.fixture!==undefined;
  if(fixture&&(input.file!==undefined||input.widget!==undefined))throw new Error('Choose file/widget or fixture, not both.');
  const file=await resolveInside(root,fixture?input.fixture:input.file);
  if(!file.endsWith('.dart')||!(await stat(file)).isFile())throw new Error('Expected a Dart file.');
  if(!fixture&&!ident.test(input.widget??''))throw new Error('Provide a public widget class name.');
  if(!fixture&&!within(path.join(root,'lib'),file))throw new Error('Widget source must be under lib/.');
  const viewport=normalizeViewport(input),settleMs=input.settleMs??300;
  if(!Number.isInteger(settleMs)||settleMs<0||settleMs>10000)throw new Error('Invalid settleMs.');
  if(input.theme!==undefined&&!['light','dark'].includes(input.theme))throw new Error('Invalid theme.');
  const fontFile=input.fontFile?await resolveInside(root,input.fontFile):undefined;
  const testRoot=path.join(root,'test');let madeTestRoot=false;
  try{await mkdir(testRoot);madeTestRoot=true;}catch(e){if(e.code!=='EEXIST')throw e;}
  if(await realpath(testRoot)!==testRoot)throw new Error('Symlinked test directory is not supported.');
  const tmp=await mkdtemp(path.join(testRoot,'lens_'));
  try{
    const testFile=path.join(tmp,'capture_test.dart'),png=path.join(tmp,'capture.png');
    const pub=await readFile(path.join(root,'pubspec.yaml'),'utf8'),pkg=pub.match(/^\s*name:\s*([a-z][a-z0-9_]*)\s*(?:#.*)?$/m)[1];
    const importUri=within(path.join(root,'lib'),file)?'package:'+pkg+'/'+path.relative(path.join(root,'lib'),file).split(path.sep).join('/'):path.relative(tmp,file).split(path.sep).join('/');
    await writeFile(testFile,harness({importUri,widget:input.widget,fixture,viewport,dark:input.theme==='dark',settleMs,fontFile,output:png}),{flag:'wx'});
    await runner('flutter',['test','--no-pub','--reporter','expanded',path.relative(root,testFile).split(path.sep).join('/')],{cwd:root,timeout:120000});
    if((await stat(png)).size>16000000)throw new Error('PNG exceeds 16 MB. Choose a smaller viewport.');
    const image=await readFile(png),dimensions=checkPng(image);
    if(dimensions.width!==Math.ceil(viewport.width*viewport.pixelRatio)||dimensions.height!==Math.ceil(viewport.height*viewport.pixelRatio))throw new Error('Unexpected capture dimensions.');
    return {image,mimeType:'image/png',dimensions,framework:'flutter',viewport,warnings:['Widget-test preview, not native-device parity.','Use a fixture for actual app theme, providers, routes and state.','Fonts may differ; provide fontFile or declared app fonts.']};
  }finally{await rm(tmp,{recursive:true,force:true});if(madeTestRoot){try{await rmdir(testRoot);}catch{}}}
}