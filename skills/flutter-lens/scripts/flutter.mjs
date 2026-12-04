import {mkdir,mkdtemp,readFile,writeFile,rm,stat,realpath,rmdir} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {withProjectLock} from './project-lock.mjs';
import {fingerprintFiles,fingerprintWorkspacePackageConfig,sameFingerprints,renderInputFiles} from './provenance.mjs';
import {validateFrameTimes} from './animation-times.mjs';
import {constructorExpression} from './constructor-args.mjs';
import {projectRoot,flutterPackageConfig,resolveInside,within,normalizeViewport,run,checkPng,discover} from './core.mjs';
const ident=/^[A-Z][A-Za-z0-9_]*$/;
const dartString=s=>"'"+s.replaceAll('\\','\\\\').replaceAll("'","\\'").replaceAll('$','\\$').replaceAll('\n','\\n').replaceAll('\r','\\r')+"'";
// Resolve existing SDK fonts without downloading or redistributing font files.
export async function sdkMaterialFonts(root){
  try{
    const {file,packages}=await flutterPackageConfig(root);
    const pkg=packages.find(pkg=>pkg?.name==='flutter');
    if(!pkg||typeof pkg.rootUri!=='string')return {};
    const uri=new URL(pkg.rootUri,pathToFileURL(file));
    if(uri.protocol!=='file:')return {};
    const directory=path.resolve(fileURLToPath(uri),'..','..','bin','cache','artifacts','material_fonts');
    const families={Roboto:['Roboto-Regular.ttf','Roboto-Medium.ttf','Roboto-Bold.ttf','Roboto-Italic.ttf','Roboto-MediumItalic.ttf','Roboto-BoldItalic.ttf'],RobotoCondensed:['RobotoCondensed-Regular.ttf','RobotoCondensed-Bold.ttf'],MaterialIcons:['MaterialIcons-Regular.otf']};
    const found={};
    for(const [family,names] of Object.entries(families)){
      for(const name of names){const file=path.join(directory,name);try{if((await stat(file)).isFile())(found[family]??=[]).push(file);}catch{}}
    }
    return found;
  }catch{return {};}
}

export function validateSteps(steps){
  if(steps===undefined)return [];
  if(!Array.isArray(steps)||steps.length<1||steps.length>12)throw new Error('Scenario requires 1–12 steps.');
  return steps.map((s,i)=>{
    const fail=msg=>{throw new Error('Scenario step '+(i+1)+': '+msg);};
    if(!s||typeof s!=='object'||Array.isArray(s))fail('expected an object.');
    const action=s.action;
    if(!['tap','enterText','drag','expectPresent','pump'].includes(action))fail('unsupported action.');
    const allowed=action==='pump'?['action','ms']:['action','key','text',...(action==='enterText'?['value']:action==='drag'?['dx','dy']:[])];
    if(Object.keys(s).some(k=>!allowed.includes(k)))fail('unknown field.');
    if(action==='pump'){
      if(!Number.isInteger(s.ms)||s.ms<0||s.ms>2000)fail('ms must be an integer from 0 to 2000.');
    }else{
      const keys=['key','text'].filter(k=>Object.hasOwn(s,k));
      if(keys.length!==1||typeof s[keys[0]]!=='string'||!s[keys[0]].trim()||s[keys[0]].length>200)fail('provide exactly one key or text selector, 1–200 characters.');
      if(action==='enterText'&&(typeof s.value!=='string'||s.value.length>500))fail('value must be a string of at most 500 characters.');
      if(action==='drag'&&(!Number.isFinite(s.dx)||!Number.isFinite(s.dy)||Math.abs(s.dx)>2000||Math.abs(s.dy)>2000))fail('dx/dy must be finite logical pixels between -2000 and 2000.');
    }
    return {...s};
  });
}


export function validateEnvironment(input={}){
 const textScale=input.textScale??1;
 if(typeof textScale!=='number'||!Number.isFinite(textScale)||textScale<0.8||textScale>3)throw new Error('textScale must be between 0.8 and 3.');
 const direction=input.direction??'ltr';
 if(!['ltr','rtl'].includes(direction))throw new Error('direction must be ltr or rtl.');
 const safeArea=input.safeArea??[0,0,0,0];
 if(!Array.isArray(safeArea)||safeArea.length!==4||safeArea.some(x=>typeof x!=='number'||!Number.isFinite(x)||x<0||x>200))throw new Error('safeArea must contain four logical-pixel insets [left,top,right,bottom], each 0–200.');
 if(input.elements!==undefined&&typeof input.elements!=='boolean')throw new Error('elements must be boolean.');
 if(input.includeText!==undefined&&typeof input.includeText!=='boolean')throw new Error('includeText must be boolean.');
 if(input.includeText&&!input.elements)throw new Error('includeText requires elements.');
 return {textScale,direction,safeArea};
}

export function harness({importUri,widget,fixture=false,viewport:v,dark=false,settleMs=300,fontFile,sdkFonts={},output='OUTPUT_PLACEHOLDER',diagnosticsOutput,steps=[],frameOutputs=[],constructorArgs,elementsOutput,includeText=false,environment={textScale:1,direction:'ltr',safeArea:[0,0,0,0]}}){
  const expression=fixture?'preview.buildPreview()':'preview.'+widget+'('+constructorExpression(constructorArgs)+')';
  const inset='FakeViewPadding(left: '+environment.safeArea[0]*v.pixelRatio+', top: '+environment.safeArea[1]*v.pixelRatio+', right: '+environment.safeArea[2]*v.pixelRatio+', bottom: '+environment.safeArea[3]*v.pixelRatio+')';
  const target=fixture?'target':"MaterialApp(debugShowCheckedModeBanner: false, builder: (context, child) => Directionality(textDirection: TextDirection."+environment.direction+", child: MediaQuery(data: MediaQuery.of(context).copyWith(textScaler: TextScaler.linear("+environment.textScale+")), child: child!)), theme: ThemeData(brightness: Brightness."+(dark?'dark':'light')+(fontFile?", fontFamily: 'LensPreview'":"")+'), home: target)';
  return [
    "import 'dart:io';","import 'dart:ui' as ui;","import 'dart:typed_data';","import 'dart:convert';",
    "import 'package:flutter/material.dart';","import 'package:flutter/rendering.dart';","import 'package:flutter/services.dart';",
    "import 'package:flutter_test/flutter_test.dart';","import "+dartString(importUri)+" as preview;",
    "void main() { testWidgets('Flutter Lens capture', (tester) async {",
    "tester.view.devicePixelRatio = "+v.pixelRatio+";",
    diagnosticsOutput?"final semantics = tester.ensureSemantics(); try {":"",
    "tester.view.physicalSize = const Size("+v.width*v.pixelRatio+", "+v.height*v.pixelRatio+");",
    "addTearDown(tester.view.resetPhysicalSize); addTearDown(tester.view.resetDevicePixelRatio);",
    "tester.view.padding = "+inset+"; tester.view.viewPadding = "+inset+"; addTearDown(tester.view.resetPadding); addTearDown(tester.view.resetViewPadding);",
    "await tester.runAsync(() async {",
    "final loaded = <String>{};",
    "try { final manifest = jsonDecode(await rootBundle.loadString('FontManifest.json')) as List;",
    "for (final item in manifest) { final family = item['family'] as String; try { final loader = FontLoader(family);",
    "for (final font in item['fonts'] as List) { loader.addFont(rootBundle.load(font['asset'] as String)); } await loader.load(); loaded.add(family); } catch (e) { debugPrint('Flutter Lens font warning: '+e.toString()); } }",
    "} catch (e) { debugPrint('Flutter Lens font warning: '+e.toString()); }",
    ...Object.entries(sdkFonts).map(([family,paths])=>"if (!loaded.contains("+dartString(family)+")) { try { final loader = FontLoader("+dartString(family)+"); "+paths.map(file=>"loader.addFont(Future.value(ByteData.sublistView(File("+dartString(file)+").readAsBytesSync())));").join(' ')+" await loader.load(); } catch (e) { debugPrint('Flutter Lens SDK font warning: '+e.toString()); } }"),
    fontFile?"final fallback = FontLoader('LensPreview'); fallback.addFont(Future.value(ByteData.sublistView(File("+dartString(fontFile)+").readAsBytesSync()))); await fallback.load();":"",
    "}); final key = GlobalKey(); final target = "+expression+";",
    "await tester.pumpWidget(RepaintBoundary(key: key, child: "+target+"));",
    "await tester.pump(); await tester.pump(const Duration(milliseconds: "+settleMs+"));",
    ...steps.map((step,i)=>{
      const prefix='Scenario step '+(i+1)+' ('+step.action+')';
      if(step.action==='pump')return 'await tester.pump(Duration(milliseconds: '+step.ms+'));';
      const finder=step.key!==undefined?'find.byKey(ValueKey('+dartString(step.key)+'))':'find.text('+dartString(step.text)+')';
      const target='lensFinder'+i;
      const selector=step.action==='expectPresent'||step.action==='enterText'?finder:finder+'.hitTestable()';
      const check='final '+target+' = '+selector+'; if ('+target+'.evaluate().length != 1) throw StateError('+dartString(prefix+': expected exactly one matching widget.')+');';
      if(step.action==='expectPresent')return check;
      const op=step.action==='tap'?'await tester.tap('+target+');':step.action==='enterText'?'await tester.enterText('+target+', '+dartString(step.value)+');':step.action==='drag'?'await tester.drag('+target+', Offset('+step.dx+', '+step.dy+'));':'';
      return check+' '+op+' await tester.pump(); await tester.pump(const Duration(milliseconds: 200));';
    }),
    ...frameOutputs.flatMap(({timeMs,file},i)=>[
      "await tester.pump(Duration(milliseconds: "+(timeMs-(i?frameOutputs[i-1].timeMs:0))+"));",
      "await tester.runAsync(() async { final frame = await (key.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: "+v.pixelRatio+"); try { final bytes = await frame.toByteData(format: ui.ImageByteFormat.png); if (bytes == null) throw StateError('Frame PNG encoding failed'); File("+dartString(file)+").writeAsBytesSync(bytes.buffer.asUint8List(bytes.offsetInBytes, bytes.lengthInBytes)); } finally { frame.dispose(); } });"
    ]),
    "final boundary = key.currentContext!.findRenderObject()! as RenderRepaintBoundary;",
    diagnosticsOutput?[
      "final items = <Map<String, Object?>>[]; final seenSemantics = <int>{}; int scanned = 0;",
      "void inspect(RenderObject node) { if (++scanned > 20000 || items.length >= 300) return;",
      "if (node is RenderBox && node.hasSize && node.attached) {",
      "final rect = MatrixUtils.transformRect(node.getTransformTo(boundary), Offset.zero & node.size);",
      "if (rect.isFinite && rect.width > 0 && rect.height > 0 && rect.overlaps(Offset.zero & boundary.size)) {",
      "final bounds = {'x': rect.left, 'y': rect.top, 'width': rect.width, 'height': rect.height};",
      "if (node is RenderParagraph && node.didExceedMaxLines) items.add({'kind':'text-truncated','bounds':bounds,'confidence':'render-engine','note':'Paragraph exceeds its configured line limit; may be intentional.'});",
      "final semantic = node.debugSemantics; if (semantic != null && seenSemantics.add(semantic.id)) {",
      "final data = semantic.getSemanticsData();",
      "if (data.hasAction(ui.SemanticsAction.tap) && (rect.width < 48 || rect.height < 48)) items.add({'kind':'small-tap-target','bounds':bounds,'confidence':'heuristic','note':'Semantic tap node render bounds below 48 logical pixels; verify actual hit area.'});",
      "if (data.hasAction(ui.SemanticsAction.tap) && data.label.trim().isEmpty) items.add({'kind':'unlabeled-tap-target','bounds':bounds,'confidence':'heuristic','note':'Tap node has empty semantics label; verify merged semantics.'});",
      "} } } node.visitChildren(inspect); } inspect(boundary);",
      "File("+dartString(diagnosticsOutput)+").writeAsStringSync(jsonEncode({'schemaVersion':1,'scanned':scanned,'truncated':scanned>20000||items.length>=300,'findings':items,'coordinateSpace':'logical-pixels'}));"
    ].join('\n'):"",
    elementsOutput?[
      "final nodes = <Map<String, Object?>>[]; int visited = 0;",
      "void visitElement(Element element) { if (++visited > 20000 || nodes.length >= 200) return;",
      "final widget = element.widget; final k = widget.key; final ro = element.findRenderObject();",
      "if (ro is RenderBox && ro.attached && ro.hasSize && (k is ValueKey<String> || widget is Text || widget is TextField || widget is EditableText || widget is ButtonStyleButton || widget is IconButton)) {",
      "final rect = MatrixUtils.transformRect(ro.getTransformTo(boundary), Offset.zero & ro.size);",
      "if (rect.isFinite && rect.width > 0 && rect.height > 0 && rect.overlaps(Offset.zero & boundary.size)) {",
      "final node = <String,Object?>{'type': widget.runtimeType.toString(), 'bounds': {'x': rect.left,'y':rect.top,'width':rect.width,'height':rect.height}};",
      "if (k is ValueKey<String> && k.value.length <= 200) node['key'] = k.value;",
      includeText?"if (widget is Text) { final value = widget.data ?? widget.textSpan?.toPlainText(includeSemanticsLabels: false, includePlaceholders: false); if (value != null) node['text'] = value.length > 160 ? value.substring(0,160) : value; }":"",
      "nodes.add(node); } } element.debugVisitOnstageChildren(visitElement); }",
      "visitElement(key.currentContext! as Element);",
      "File("+dartString(elementsOutput)+").writeAsStringSync(jsonEncode({'schemaVersion':1,'coordinateSpace':'logical-pixels','textIncluded':"+includeText+",'visited':visited,'truncated':visited>20000||nodes.length>=200,'elements':nodes}));"
    ].join('\n'):"",
    "await tester.runAsync(() async { final image = await boundary.toImage(pixelRatio: "+v.pixelRatio+");",
    "try { final bytes = await image.toByteData(format: ui.ImageByteFormat.png);",
    "if (bytes == null) throw StateError('PNG encoding failed');",
    "File("+dartString(output)+").writeAsBytesSync(bytes.buffer.asUint8List(bytes.offsetInBytes, bytes.lengthInBytes));",
    "} finally { image.dispose(); } });",
    "final error = tester.takeException(); if (error != null) throw StateError('Flutter render exception: '+error.toString());",
    diagnosticsOutput?"} finally { semantics.dispose(); }":"",
    "}); }"
  ].join('\n');
}
export const flutterAdapter={id:'flutter',discover:async({root})=>discover(await projectRoot(root)),render};
export async function render(input,{runner=run,signal}={}){
  if(input.trusted!==true)throw new Error('Rendering executes project code. Explicit trusted: true is required.');
  const root=await projectRoot(input.root??process.cwd());
  return withProjectLock(root,async()=>{
  const fixture=input.fixture!==undefined;
  if(fixture&&(input.file!==undefined||input.widget!==undefined))throw new Error('Choose file/widget or fixture, not both.');
  if(fixture&&input.constructorArgs!==undefined)throw new Error('Constructor arguments are for direct widgets; use buildPreview() for fixtures.');
  constructorExpression(input.constructorArgs);
  const file=await resolveInside(root,fixture?input.fixture:input.file);
  if(!file.endsWith('.dart')||!(await stat(file)).isFile())throw new Error('Expected a Dart file.');
  if(!fixture&&!ident.test(input.widget??''))throw new Error('Provide a public widget class name.');
  if(!fixture&&!within(path.join(root,'lib'),file))throw new Error('Widget source must be under lib/.');
  const viewport=normalizeViewport(input),settleMs=input.settleMs??300;
  if(input.diagnostics!==undefined&&typeof input.diagnostics!=='boolean')throw new Error('diagnostics must be boolean.');
  if(!Number.isInteger(settleMs)||settleMs<0||settleMs>10000)throw new Error('Invalid settleMs.');
  if(input.theme!==undefined&&!['light','dark'].includes(input.theme))throw new Error('Invalid theme.');
  if(input.scenario!==undefined&&input.steps!==undefined)throw new Error('Choose scenario file or inline steps, not both.');
  let steps=input.steps;
  if(input.scenario!==undefined){
    const scenarioFile=await resolveInside(root,input.scenario);
    const info=await stat(scenarioFile);
    if(!info.isFile()||info.size>32000||!scenarioFile.endsWith('.json'))throw new Error('Expected a project-relative scenario JSON file of at most 32 KB.');
    steps=JSON.parse(await readFile(scenarioFile,'utf8'));
  }
  steps=validateSteps(steps);
  const frameTimes=input.frameTimesMs===undefined?[]:validateFrameTimes(input.frameTimesMs);
  if(frameTimes.length*viewport.width*viewport.height*viewport.pixelRatio**2>24000000)throw new Error('Animation pixel budget exceeded; reduce viewport, ratio or frame count.');
  const environment=validateEnvironment(input);
  if(fixture&&(input.direction!==undefined||input.textScale!==undefined||input.theme!==undefined))throw new Error('Fixture controls theme, direction and text scale; configure these in buildPreview().');
  const fontFile=input.fontFile?await resolveInside(root,input.fontFile):undefined;
  const inputFiles=renderInputFiles(input);
  const [beforeInputs,beforeWorkspaceConfig]=await Promise.all([
    fingerprintFiles(root,inputFiles),fingerprintWorkspacePackageConfig(root),
  ]);
  const sdkFonts=await sdkMaterialFonts(root);
  const testRoot=path.join(root,'test');let madeTestRoot=false;
  try{await mkdir(testRoot);madeTestRoot=true;}catch(e){if(e.code!=='EEXIST')throw e;}
  if(await realpath(testRoot)!==testRoot)throw new Error('Symlinked test directory is not supported.');
  const tmp=await mkdtemp(path.join(testRoot,'lens_'));
  try{
    const testFile=path.join(tmp,'capture_test.dart'),png=path.join(tmp,'capture.png'),diagnosticsOutput=input.diagnostics?path.join(tmp,'diagnostics.json'):undefined,elementsOutput=input.elements?path.join(tmp,'elements.json'):undefined;
    const pub=await readFile(path.join(root,'pubspec.yaml'),'utf8'),pkg=pub.match(/^\s*name:\s*([a-z][a-z0-9_]*)\s*(?:#.*)?$/m)[1];
    const importUri=within(path.join(root,'lib'),file)?'package:'+pkg+'/'+path.relative(path.join(root,'lib'),file).split(path.sep).join('/'):path.relative(tmp,file).split(path.sep).join('/');
    const frameOutputs=frameTimes.map((timeMs,i)=>({timeMs,file:path.join(tmp,'frame_'+i+'.png')}));
    await writeFile(testFile,harness({importUri,widget:input.widget,fixture,viewport,dark:input.theme==='dark',settleMs,fontFile,sdkFonts,output:png,diagnosticsOutput,steps,frameOutputs,constructorArgs:input.constructorArgs,elementsOutput,includeText:input.includeText===true,environment}),{flag:'wx'});
    const {out='',err=''}=await runner('flutter',['test','--no-pub','--reporter','expanded',path.relative(root,testFile).split(path.sep).join('/')],{cwd:root,timeout:120000})??{};
    if((await stat(png)).size>16000000)throw new Error('PNG exceeds 16 MB. Choose a smaller viewport.');
    const image=await readFile(png),dimensions=checkPng(image);
    if(dimensions.width!==Math.ceil(viewport.width*viewport.pixelRatio)||dimensions.height!==Math.ceil(viewport.height*viewport.pixelRatio))throw new Error('Unexpected capture dimensions.');
    const frames=[];let frameBytes=0;
    for(const {timeMs,file} of frameOutputs){const size=(await stat(file)).size;frameBytes+=size;if(size>16000000||frameBytes>48000000)throw new Error('Animation byte budget exceeded.');const image=await readFile(file);const actual=checkPng(image);if(actual.width!==dimensions.width||actual.height!==dimensions.height)throw new Error('Unexpected frame dimensions.');frames.push({timeMs,image,dimensions:actual,imageSha256:createHash('sha256').update(image).digest('hex')});}
    const diagnostics=diagnosticsOutput?JSON.parse(await readFile(diagnosticsOutput,'utf8')):undefined;
    const elements=elementsOutput?JSON.parse(await readFile(elementsOutput,'utf8')):undefined;
    const [afterInputs,workspacePackageConfig]=await Promise.all([
      fingerprintFiles(root,inputFiles),fingerprintWorkspacePackageConfig(root),
    ]);
    const sourceSha256=createHash('sha256').update(await readFile(file)).digest('hex');
    const inputChangedDuringRender=!sameFingerprints(beforeInputs,afterInputs)||!sameFingerprints(beforeWorkspaceConfig,workspacePackageConfig);
    const warnings=[
      'Widget-test preview, not native-device parity.',
      'Use a fixture for actual app theme, providers, routes and state.',
      'Widget-test fonts may differ from device fonts.',
    ];
    if(/^(?:Flutter Lens font warning:|Flutter Lens SDK font warning:)/m.test(out+'\n'+err)){
      warnings.push('Flutter Lens could not load a font manifest or font asset. Check pubspec.yaml font declarations and SDK assets before relying on text layout.');
    }
    if(inputChangedDuringRender)warnings.unshift('Selected inputs changed during capture; rerender before relying on this result.');
    return {image,...(frames.length?{frames}:{}),...(elements?{elements}:{}),...(steps.length?{scenario:{completed:steps.length,actions:steps.map(x=>x.action),capture:'final-state'}}:{}),...(diagnostics?{diagnostics}:{}),provenance:{schemaVersion:1,sourceSha256,source:path.relative(root,file).split(path.sep).join('/'),theme:fixture?null:(input.theme??'light'),settleMs,fixture,environment:fixture?{...environment,direction:null,textScale:null}:environment,constructorArgsProvided:input.constructorArgs!==undefined,inputFiles:afterInputs,...(workspacePackageConfig?{workspacePackageConfig}:{}),inputChangedDuringRender,platform:process.platform,arch:process.arch,fingerprintScope:'selected inputs only; transitive dependencies not fully fingerprinted'},mimeType:'image/png',dimensions,framework:'flutter',viewport,warnings};
  }finally{await rm(tmp,{recursive:true,force:true});if(madeTestRoot){try{await rmdir(testRoot);}catch{}}}
  },{signal});
}
