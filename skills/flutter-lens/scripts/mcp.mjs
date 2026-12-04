#!/usr/bin/env node
import {parseArgs} from 'node:util';
import {realpath} from 'node:fs/promises';
import path from 'node:path';
import {render,discover,frameworks} from './index.mjs';
import {devices,within,resolveInside,rendererVersion} from './core.mjs';
import {readPng,inspectPng,comparePng} from './png.mjs';
import {saveWorkspacePng,workspaceOutput} from './artifacts.mjs';
import {review} from './review.mjs';
import {planFlutter} from './flutter-plan.mjs';
const {values:config}=parseArgs({options:{root:{type:'string'},'trusted-workspace':{type:'boolean'}},strict:true});
const configuredRoot=config.root??process.env.FLUTTER_LENS_ROOT;
const trusted=config['trusted-workspace']===true||process.env.FLUTTER_LENS_TRUSTED==='true';
if(trusted&&!configuredRoot)throw new Error('Explicit --root or FLUTTER_LENS_ROOT required for trusted rendering.');
const root=await realpath(configuredRoot??process.cwd());
const props={constructorArgs:{type:'object',description:'Direct widgets only: explicit synthetic primitive constructor values, never arbitrary Dart expressions.',properties:{positional:{type:'array',maxItems:12,items:{type:['string','number','boolean','null']}},named:{type:'object',maxProperties:12,additionalProperties:{type:['string','number','boolean','null']}}},additionalProperties:false},elements:{type:'boolean',description:'Return bounded widget type, key and actual layout geometry. Text excluded by default.'},includeText:{type:'boolean',description:'Explicit opt-in to short visible Text widget labels; use synthetic data only.'},textScale:{type:'number',minimum:0.8,maximum:3},direction:{type:'string',enum:['ltr','rtl']},safeArea:{type:'array',items:{type:'number',minimum:0,maximum:200},minItems:4,maxItems:4,description:'Logical insets [left,top,right,bottom]'},steps:{type:'array',minItems:1,maxItems:12,description:'Flutter only: bounded widget-test interactions before final capture; use synthetic data. One key or text selector per action except pump.',items:{type:'object',properties:{action:{type:'string',enum:['tap','enterText','drag','expectPresent','pump']},key:{type:'string'},text:{type:'string'},value:{type:'string'},dx:{type:'number'},dy:{type:'number'},ms:{type:'integer'}},required:['action'],additionalProperties:false}},diagnostics:{type:'boolean',description:'Flutter only: opt in to bounded render-tree layout/semantics diagnostics without copying text.'},outputFile:{type:'string',description:'Optional new project-relative PNG path. Parent must exist; never overwrites.'},framework:{type:'string',enum:['flutter','swiftui','compose']},gradleTask:{type:'string'},testClass:{type:'string'},sources:{type:'array',items:{type:'string'},maxItems:16},project:{type:'string',description:'Relative project folder inside the configured workspace. Defaults to .'},file:{type:'string'},widget:{type:'string'},fixture:{type:'string'},device:{type:'string',enum:Object.keys(devices)},theme:{type:'string',enum:['light','dark']},width:{type:'integer'},height:{type:'integer'},pixelRatio:{type:'number'},settleMs:{type:'integer'},fontFile:{type:'string'}};
const imageMode={type:'string',enum:['inline','file'],description:'Default inline image; file omits base64 image and requires outputFile. Open the saved PNG using an image reader.'};
const tools=[{name:'review_screen',description:'Render a trusted Flutter preview, report diagnostics and compare with a project-relative PNG. Returns comparison metrics, with inline PNGs by default or a saved current PNG in file mode.',inputSchema:{type:'object',properties:{...props,imageMode,reference:{type:'string'},threshold:{type:'integer',minimum:0,maximum:255}},required:['reference'],additionalProperties:false}},{name:'plan_flutter_preview',description:'Read-only heuristic constructor and dependency hints for an existing Flutter widget.',inputSchema:{type:'object',properties:{file:{type:'string'},widget:{type:'string'},project:props.project},required:['file','widget'],additionalProperties:false}},{name:'inspect_png',description:'Validate an existing project-relative PNG and return dimensions and hash.',inputSchema:{type:'object',properties:{file:{type:'string'},project:props.project},required:['file'],additionalProperties:false}},{name:'compare_screens',description:'Compare two existing project-relative PNG screenshots of the same viewport; returns change metrics and, by default, a highlighted PNG diff.',inputSchema:{type:'object',properties:{before:{type:'string'},after:{type:'string'},threshold:{type:'integer',minimum:0,maximum:255},includeDiff:{type:'boolean',description:'Defaults to true. Set false to return metrics only.'},project:props.project},required:['before','after'],additionalProperties:false}},{name:'list_frameworks',description:'List supported, experimental and planned frameworks.',inputSchema:{type:'object',properties:{},additionalProperties:false}},{name:'list_devices',description:'List headless viewport presets.',inputSchema:{type:'object',properties:{},additionalProperties:false}},{name:'discover_screens',description:'Find candidate Flutter widgets by source inspection (heuristic).',inputSchema:{type:'object',properties:{project:props.project},additionalProperties:false}},{name:'render_screen',description:'Render a trusted Flutter preview to a real PNG, optionally after bounded widget-test interaction steps. For Flutter use file and widget or fixture; experimental SwiftUI requires framework swiftui, macOS and an explicit Swift fixture; Compose requires framework compose, gradleTask and testClass.',inputSchema:{type:'object',properties:{...props,imageMode},additionalProperties:false}}];
const text=t=>({type:'text',text:t});
async function prepareImageOutput(project,{imageMode,outputFile}){
 const mode=imageMode??'inline';
 if(!['inline','file'].includes(mode))throw new Error('imageMode must be inline or file.');
 if(mode==='file'&&outputFile===undefined)throw new Error('imageMode file requires outputFile.');
 if(outputFile!==undefined){
  if(!trusted)throw new Error('Trusted workspace required.');
  await workspaceOutput(project,outputFile);
 }
 return mode;
}
async function persistImage(project,outputFile,image,metadata){
 metadata.path=await saveWorkspacePng(project,outputFile,image);
 metadata.workspacePath=path.relative(root,metadata.path).split(path.sep).join('/');
}
async function call(name,args={},signal){
 if(!args||typeof args!=='object'||Array.isArray(args))throw new Error('Invalid arguments.');
 const allowed=name==='review_screen'?[...Object.keys(props),'reference','threshold','imageMode']:name==='render_screen'?[...Object.keys(props),'imageMode']:name==='discover_screens'?['project']:name==='plan_flutter_preview'?['project','file','widget']:name==='inspect_png'?['file','project']:name==='compare_screens'?['before','after','threshold','includeDiff','project']:[];
 if(Object.keys(args).some(k=>!allowed.includes(k)))throw new Error('Unknown tool argument.');
 if(name==='list_frameworks')return {content:[text(JSON.stringify(frameworks))]};
 if(name==='list_devices')return {content:[text(JSON.stringify(devices))]};
 const project=await realpath(path.resolve(root,args.project??'.'));
 if(!within(root,project))throw new Error('Project outside configured workspace.');
 if(name==='inspect_png')return {content:[text(JSON.stringify(inspectPng(await readPng(await resolveInside(project,args.file)))))]};
 if(name==='compare_screens'){
  const {includeDiff=true}=args;
  if(typeof includeDiff!=='boolean')throw new Error('includeDiff must be a boolean.');
  const before=await readPng(await resolveInside(project,args.before));
  const after=await readPng(await resolveInside(project,args.after));
  const {image,...metrics}=comparePng(before,after,{threshold:args.threshold??0,makeDiff:includeDiff});
  const content=[text(JSON.stringify(metrics))];
  if(image){
   if(image.length>16000000)throw new Error('Diff PNG exceeds 16 MB.');
   content.push({type:'image',mimeType:'image/png',data:image.toString('base64')});
  }
  return {content};
 }
 if(name==='plan_flutter_preview')return {content:[text(JSON.stringify(await planFlutter({...args,root:project})))]};
 if(name==='discover_screens')return {content:[text(JSON.stringify(await discover({root:project})))]};
 if(name==='review_screen'){
  if(args.framework&&args.framework!=='flutter')throw new Error('review currently supports Flutter.');
  const mode=await prepareImageOutput(project,args);
  const {outputFile,imageMode:_,...input}=args;
  const {image,diff,...report}=await review({...input,root:project,trusted},{signal,includeDiff:mode==='inline'});
  if(outputFile!==undefined)await persistImage(project,outputFile,image,report.metadata);
  if(mode==='file')return {content:[text(JSON.stringify({...report,imageMode:'file',note:'Open the saved current PNG and reference using an image reader. Use CLI review for a diff PNG.'}))]};
  const content=[{type:'image',mimeType:'image/png',data:image.toString('base64')},text(JSON.stringify(report))];
  if(diff&&image.length+diff.length<=16000000)content.push({type:'image',mimeType:'image/png',data:diff.toString('base64')});
  else if(diff)content.push(text('Diff exceeds combined image budget; use CLI review for the diff file.'));
  return {content};
 }
 if(name==='render_screen'){
  const mode=await prepareImageOutput(project,args);
  const {outputFile,imageMode,...input}=args;const {image,...info}=await render({...input,root:project,trusted},{signal});
  if(outputFile!==undefined)await persistImage(project,outputFile,image,info);
  if(mode==='file')return {content:[text(JSON.stringify({...info,imageMode:'file',note:'Open the saved PNG with an image-capable tool; the screenshot has not been visually inspected.'}))]};
  return {content:[{type:'image',data:image.toString('base64'),mimeType:'image/png'},text(JSON.stringify(info))]};
 }
 throw new Error('Unknown tool.');
}
const send=obj=>process.stdout.write(JSON.stringify(obj)+'\n');
const versions=['2024-11-05','2025-03-26','2025-06-18','2025-11-25'];
let initialized=false;
const MAX_LINE=1024*1024,MAX_PENDING=16;
const pending=new Map(),queue=[];
let draining=false,drainPromise=Promise.resolve();
async function handle(msg,controller){
 const base={jsonrpc:'2.0',id:msg.id};
 try{
  let result;
  if(msg.method==='initialize'){
   if(initialized){send({...base,error:{code:-32600,message:'Already initialized'}});return;}
   initialized=true;result={protocolVersion:versions.includes(msg.params?.protocolVersion)?msg.params.protocolVersion:'2025-11-25',capabilities:{tools:{}},serverInfo:{name:'flutter-lens',version:rendererVersion},instructions:'Render only trusted projects. Inspect PNGs; report preview limitations.'};
  }else if(msg.method==='ping')result={};
  else if(!initialized){send({...base,error:{code:-32002,message:'Initialize first'}});return;}
  else if(msg.method==='tools/list')result={tools};
  else if(msg.method==='tools/call'){
   const name=msg.params?.name;
   if(!tools.some(t=>t.name===name)){send({...base,error:{code:-32602,message:'Unknown tool'}});return;}
   try{result=await call(name,msg.params?.arguments??{},controller.signal);}
   catch(e){result={isError:true,content:[text(String(e.message??e).slice(0,24000))]};}
  }else{send({...base,error:{code:-32601,message:'Method not found'}});return;}
  if(!controller.signal.aborted)send({...base,result});
 }catch(e){if(!controller.signal.aborted)send({...base,error:{code:-32603,message:String(e.message??e).slice(0,4000)}});}
}
function startDrain(){
 if(draining)return;
 draining=true;drainPromise=(async()=>{
  try{while(queue.length){const {msg,controller}=queue.shift();try{if(!controller.signal.aborted)await handle(msg,controller);}finally{pending.delete(msg.id);}}}
  finally{draining=false;}
 })();
}
function receive(line){
 let msg;try{msg=JSON.parse(line);}catch{send({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}});return;}
 if(!msg||msg.jsonrpc!=='2.0'||typeof msg.method!=='string'){send({jsonrpc:'2.0',id:null,error:{code:-32600,message:'Invalid request'}});return;}
 if(!Object.hasOwn(msg,'id')){
  if(msg.method==='notifications/cancelled')pending.get(msg.params?.requestId)?.abort();
  return;
 }
 if(typeof msg.id!=='string'&&!(typeof msg.id==='number'&&Number.isSafeInteger(msg.id))){send({jsonrpc:'2.0',id:null,error:{code:-32600,message:'Invalid request id'}});return;}
 if(pending.has(msg.id)||pending.size>=MAX_PENDING){send({jsonrpc:'2.0',id:msg.id,error:{code:-32000,message:'Duplicate id or request queue full'}});return;}
 const controller=new AbortController();pending.set(msg.id,controller);queue.push({msg,controller});startDrain();
}
let chunks=[],size=0,discard=false;
function append(part){
 if(discard)return;
 size+=part.length;
 if(size>MAX_LINE){chunks=[];discard=true;send({jsonrpc:'2.0',id:null,error:{code:-32600,message:'Request exceeds 1 MiB'}});}
 else chunks.push(part);
}
for await(const raw of process.stdin){
 const buffer=Buffer.isBuffer(raw)?raw:Buffer.from(raw);let start=0;
 for(let i=0;i<buffer.length;i++)if(buffer[i]===10){
  append(buffer.subarray(start,i));
  if(!discard){const line=Buffer.concat(chunks,size).toString('utf8').trim();if(line)receive(line);}
  chunks=[];size=0;discard=false;start=i+1;
 }
 append(buffer.subarray(start));
}
if(!discard&&size){const line=Buffer.concat(chunks,size).toString('utf8').trim();if(line)receive(line);}
await drainPromise;
