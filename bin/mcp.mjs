#!/usr/bin/env node
import {createInterface} from 'node:readline';
import {realpath} from 'node:fs/promises';
import path from 'node:path';
import {render,discover} from '../src/index.mjs';
import {devices,within} from '../src/core.mjs';
const argv=process.argv.slice(2),rootArg=argv.indexOf('--root');
const root=await realpath(rootArg>=0?argv[rootArg+1]:process.cwd()),trusted=argv.includes('--trusted-workspace');
const props={project:{type:'string',description:'Relative project folder inside the configured workspace. Defaults to .'},file:{type:'string'},widget:{type:'string'},fixture:{type:'string'},device:{type:'string',enum:Object.keys(devices)},theme:{type:'string',enum:['light','dark']},width:{type:'integer'},height:{type:'integer'},pixelRatio:{type:'number'},settleMs:{type:'integer'},fontFile:{type:'string'}};
const tools=[{name:'list_devices',description:'List headless viewport presets.',inputSchema:{type:'object',properties:{},additionalProperties:false}},{name:'discover_screens',description:'Find candidate Flutter widgets by source inspection (heuristic).',inputSchema:{type:'object',properties:{project:props.project},additionalProperties:false}},{name:'render_screen',description:'Execute a trusted Flutter widget test and return the real PNG. Use file and widget for a public zero-argument class, or fixture for a buildPreview() function.',inputSchema:{type:'object',properties:props,additionalProperties:false}}];
const text=t=>({type:'text',text:t});
async function call(name,args={}){
 if(!args||typeof args!=='object'||Array.isArray(args))throw new Error('Invalid arguments.');
 const allowed=name==='render_screen'?Object.keys(props):name==='discover_screens'?['project']:[];
 if(Object.keys(args).some(k=>!allowed.includes(k)))throw new Error('Unknown tool argument.');
 if(name==='list_devices')return {content:[text(JSON.stringify(devices))]};
 const project=await realpath(path.resolve(root,args.project??'.'));
 if(!within(root,project))throw new Error('Project outside configured workspace.');
 if(name==='discover_screens')return {content:[text(JSON.stringify(await discover({root:project})))]};
 if(name==='render_screen'){const {image,...info}=await render({...args,root:project,trusted});return {content:[{type:'image',data:image.toString('base64'),mimeType:'image/png'},text(JSON.stringify(info))]};}
 throw new Error('Unknown tool.');
}
const send=obj=>process.stdout.write(JSON.stringify(obj)+'\n');
const versions=['2024-11-05','2025-03-26','2025-06-18','2025-11-25'];
let initialized=false;
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
 let msg;try{msg=JSON.parse(line);}catch{send({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}});continue;}
 if(!msg||msg.jsonrpc!=='2.0'||typeof msg.method!=='string'){send({jsonrpc:'2.0',id:msg?.id??null,error:{code:-32600,message:'Invalid request'}});continue;}
 if(!Object.hasOwn(msg,'id'))continue;
 const base={jsonrpc:'2.0',id:msg.id};
 try{
  let result;
  if(msg.method==='initialize'){initialized=true;result={protocolVersion:versions.includes(msg.params?.protocolVersion)?msg.params.protocolVersion:'2025-11-25',capabilities:{tools:{}},serverInfo:{name:'flutter-lens',version:'0.1.0-alpha.1'},instructions:'Render only trusted projects. Inspect PNGs; report preview limitations.'};}
  else if(msg.method==='ping')result={};
  else if(!initialized){send({...base,error:{code:-32002,message:'Initialize first'}});continue;}
  else if(msg.method==='tools/list')result={tools};
  else if(msg.method==='tools/call'){const name=msg.params?.name;if(!tools.some(t=>t.name===name)){send({...base,error:{code:-32602,message:'Unknown tool'}});continue;}try{result=await call(name,msg.params?.arguments??{});}catch(e){result={isError:true,content:[text(e.message)]};}}
  else{send({...base,error:{code:-32601,message:'Method not found'}});continue;}
  send({...base,result});
 }catch(e){send({...base,error:{code:-32603,message:e.message}});}
}