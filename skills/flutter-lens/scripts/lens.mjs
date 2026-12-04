#!/usr/bin/env node
import {parseArgs} from 'node:util';
import {writeFile,mkdtemp,mkdir,stat} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {render,discover,frameworks} from './index.mjs';
import {devices,projectRoot,flutterPackageConfig,rendererVersion,run} from './core.mjs';
import {readPng,inspectPng,comparePng} from './png.mjs';
import {assertVacantOutput,renderMatrix} from './artifacts.mjs';
import {review,renderCases} from './review.mjs';
import {captureAnimation} from './animation.mjs';
import {planFlutter} from './flutter-plan.mjs';
import {renderDemo} from './demo.mjs';
async function checkCliOutput(output,option){
 if(output===undefined)return;
 if(!output)throw new Error('Provide a path with '+option+'.');
 await assertVacantOutput(output,option,'Choose a new destination.');
 const parent=await stat(path.dirname(output)).catch(error=>{
  if(error.code==='ENOENT')throw new Error('Create the parent directory for '+option+' before rendering.',{cause:error});
  throw error;
 });
 if(!parent.isDirectory())throw new Error('The parent of '+option+' must be a directory.');
}
const usage='flutter-lens demo [--out preview.png]\nflutter-lens animate --trusted --file lib/page.dart --widget Page --times 0,100,300 [--out-dir new-folder]\nflutter-lens review --trusted --file lib/page.dart --widget Page --reference design.png [--out-dir new-folder]\nflutter-lens cases --trusted --cases test/previews.json [--out-dir new-folder]\nflutter-lens doctor [--root .]\nflutter-lens discover [--root .]\nflutter-lens plan --file lib/page.dart --widget Page\nflutter-lens render --trusted --file lib/page.dart --widget MyPage [--out preview.png]\nflutter-lens render --trusted --fixture lib/preview.dart [--out preview.png]\nflutter-lens render --trusted --file lib/page.dart --widget MyPage --args-json \'{"named":{"title":"Preview"}}\'\nflutter-lens render --trusted --file lib/page.dart --widget MyPage --scenario test/steps.json\nflutter-lens matrix --trusted --file lib/page.dart --widget MyPage [--variants phone:light,compact:dark] [--out-dir new-folder]\nflutter-lens inspect --file preview.png\nflutter-lens compare --before baseline.png --after preview.png [--out diff.png] [--threshold 8]\nflutter-lens devices\nflutter-lens frameworks\nflutter-lens render --framework swiftui --trusted --fixture Preview.swift\nflutter-lens render --framework compose --trusted --gradle-task :app:testDebugUnitTest --test-class example.LensPreviewTest';
try{
 const [command,...args]=process.argv.slice(2);
 if(command==='--version'){console.log(rendererVersion);process.exit(0);}
 if(!command||command==='--help'||command==='help'){console.log('flutter-lens --version\n'+usage);process.exit(0);}
 const {values:v}=parseArgs({args,options:{times:{type:'string'},'args-json':{type:'string'},reference:{type:'string'},cases:{type:'string'},elements:{type:'boolean'},'include-text':{type:'boolean'},'text-scale':{type:'string'},direction:{type:'string'},'safe-area':{type:'string'},scenario:{type:'string'},diagnostics:{type:'boolean'},variants:{type:'string'},'out-dir':{type:'string'},before:{type:'string'},after:{type:'string'},threshold:{type:'string'},framework:{type:'string',default:'flutter'},source:{type:'string',multiple:true},'gradle-task':{type:'string'},'test-class':{type:'string'},root:{type:'string',default:'.'},file:{type:'string'},widget:{type:'string'},fixture:{type:'string'},out:{type:'string'},device:{type:'string'},theme:{type:'string'},width:{type:'string'},height:{type:'string'},'pixel-ratio':{type:'string'},'font-file':{type:'string'},'settle-ms':{type:'string'},trusted:{type:'boolean',default:false}},strict:true});
 if(command==='plan'){
  if(v.framework!=='flutter')throw new Error('plan currently supports Flutter.');
  console.log(JSON.stringify(await planFlutter(v),null,2));
 }else if(command==='inspect'){
  if(!v.file)throw new Error('--file is required');
  console.log(JSON.stringify(inspectPng(await readPng(v.file)),null,2));
 }else if(command==='compare'){
  if(!v.before||!v.after)throw new Error('--before and --after are required');
  const {image,...info}=comparePng(await readPng(v.before),await readPng(v.after),{threshold:v.threshold===undefined?0:Number(v.threshold),makeDiff:!!v.out});
  if(image)await writeFile(v.out,image,{flag:'wx'});
  console.log(JSON.stringify({...info,...(image?{path:path.resolve(v.out)}:{})},null,2));
 }else if(command==='frameworks')console.log(JSON.stringify(frameworks,null,2));
 else if(command==='doctor'){
  if(v.framework!=='flutter')throw new Error('doctor currently checks Flutter prerequisites; for SwiftUI use xcrun swiftc --version on macOS.');
  const checks={node:{ok:Number(process.versions.node.split('.')[0])>=20,version:process.version}};
  try{
   const root=await projectRoot(v.root);
   checks.project={ok:true,root};
   try{
    const {packages}=await flutterPackageConfig(root);
    const packageNames=new Set(packages.map(pkg=>pkg?.name));
    if(!packageNames.has('flutter')){
     checks.dependencies={ok:false,fix:'Select a Flutter package and run flutter pub get in the trusted project.'};
    }else if(!packageNames.has('flutter_test')){
     checks.dependencies={ok:false,fix:'Add flutter_test (sdk: flutter) under dev_dependencies in pubspec.yaml, then run flutter pub get.'};
    }else{
     checks.dependencies={ok:true};
    }
   }catch{
    checks.dependencies={ok:false,fix:'Run flutter pub get in the trusted project to regenerate the package configuration.'};
   }
  }catch(e){checks.project={ok:false,fix:e.message};}
  try{const r=await run('flutter',['--version'],{cwd:checks.project.root??process.cwd(),timeout:30000});checks.flutter={ok:true,version:r.out.trim()};}catch(e){checks.flutter={ok:false,fix:'Install Flutter SDK, add flutter to PATH, and verify flutter --version.',detail:e.message};}
  const ok=Object.values(checks).every(x=>x.ok);console.log(JSON.stringify({ok,checks},null,2));if(!ok)process.exitCode=1;
 }
 else if(command==='discover')console.log(JSON.stringify(await discover({root:v.root,framework:v.framework}),null,2));
 else if(command==='devices')console.log(JSON.stringify(devices,null,2));
 else if(command==='matrix'){
  const n=k=>v[k]===undefined?undefined:Number(v[k]);
  const manifest=await renderMatrix({...v,constructorArgs:v['args-json']===undefined?undefined:JSON.parse(v['args-json']),sources:v.source,gradleTask:v['gradle-task'],testClass:v['test-class'],width:n('width'),height:n('height'),pixelRatio:n('pixel-ratio'),settleMs:n('settle-ms'),fontFile:v['font-file'],includeText:v['include-text'],textScale:n('text-scale'),safeArea:v['safe-area']===undefined?undefined:v['safe-area'].split(',').map(Number),outDir:v['out-dir']});
  console.log(JSON.stringify(manifest,null,2));if(!manifest.ok)process.exitCode=1;
 }else if(command==='cases'){
  const manifest=await renderCases({root:v.root,trusted:v.trusted,cases:v.cases,outDir:v['out-dir']});console.log(JSON.stringify(manifest,null,2));if(!manifest.ok)process.exitCode=1;
 }else if(command==='animate'){
  const n=k=>v[k]===undefined?undefined:Number(v[k]);
  if(!v.times||!/^\d+(,\d+)+$/.test(v.times))throw new Error('Provide --times as comma-separated integer milliseconds.');
  const result=await captureAnimation({...v,constructorArgs:v['args-json']===undefined?undefined:JSON.parse(v['args-json']),frameTimesMs:v.times.split(',').map(Number),outDir:v['out-dir'],width:n('width'),height:n('height'),pixelRatio:n('pixel-ratio'),settleMs:n('settle-ms'),fontFile:v['font-file'],includeText:v['include-text'],textScale:n('text-scale'),safeArea:v['safe-area']===undefined?undefined:v['safe-area'].split(',').map(Number)});console.log(JSON.stringify(result,null,2));
 }else if(command==='review'){
  if(v.framework!=='flutter')throw new Error('review currently supports Flutter.');
  await checkCliOutput(v['out-dir'],'--out-dir');
  const n=k=>v[k]===undefined?undefined:Number(v[k]);
  const {image,diff,...report}=await review({...v,constructorArgs:v['args-json']===undefined?undefined:JSON.parse(v['args-json']),reference:v.reference,threshold:n('threshold'),width:n('width'),height:n('height'),pixelRatio:n('pixel-ratio'),settleMs:n('settle-ms'),fontFile:v['font-file'],includeText:v['include-text'],textScale:n('text-scale'),safeArea:v['safe-area']===undefined?undefined:v['safe-area'].split(',').map(Number)});
  const dir=v['out-dir']?path.resolve(v['out-dir']):await mkdtemp(path.join(os.tmpdir(),'lens-review-'));
  if(v['out-dir'])await mkdir(dir);
  const current=path.join(dir,'current.png');await writeFile(current,image,{flag:'wx'});
  const diffPath=diff?path.join(dir,'diff.png'):undefined;if(diff)await writeFile(diffPath,diff,{flag:'wx'});
  const result={...report,current,diffPath};await writeFile(path.join(dir,'review.json'),JSON.stringify(result,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify(result,null,2));if(report.comparisonError)process.exitCode=1;
 }else if(command==='render'||command==='demo'){
  await checkCliOutput(v.out,'--out');
  const n=k=>v[k]===undefined?undefined:Number(v[k]);
  const {image,...info}=command==='demo'
   ? await renderDemo()
   : await render({...v,constructorArgs:v['args-json']===undefined?undefined:JSON.parse(v['args-json']),sources:v.source,gradleTask:v['gradle-task'],testClass:v['test-class'],width:n('width'),height:n('height'),pixelRatio:n('pixel-ratio'),settleMs:n('settle-ms'),fontFile:v['font-file'],includeText:v['include-text'],textScale:n('text-scale'),safeArea:v['safe-area']===undefined?undefined:v['safe-area'].split(',').map(Number)});
  const output=v.out??path.join(await mkdtemp(path.join(os.tmpdir(),'flutter-lens-')),'preview.png');
  await writeFile(output,image,{flag:'wx'});console.log(JSON.stringify({...info,path:path.resolve(output)},null,2));
 }else throw new Error('Unknown command.\n'+usage);
}catch(e){console.error(e.message);process.exitCode=1;}
