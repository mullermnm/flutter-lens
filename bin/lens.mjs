#!/usr/bin/env node
import {parseArgs} from 'node:util';
import {writeFile} from 'node:fs/promises';
import path from 'node:path';
import {render,discover} from '../src/index.mjs';
import {devices} from '../src/core.mjs';
const usage='flutter-lens discover [--root .]\nflutter-lens render --trusted --file lib/page.dart --widget MyPage --out preview.png [--device phone]\nflutter-lens render --trusted --fixture lib/preview.dart --out preview.png\nflutter-lens devices';
try{
 const [command,...args]=process.argv.slice(2);if(!command||command==='--help'||command==='help'){console.log(usage);process.exit(0);}
 const {values:v}=parseArgs({args,options:{root:{type:'string',default:'.'},file:{type:'string'},widget:{type:'string'},fixture:{type:'string'},out:{type:'string'},device:{type:'string'},theme:{type:'string'},width:{type:'string'},height:{type:'string'},'pixel-ratio':{type:'string'},'font-file':{type:'string'},'settle-ms':{type:'string'},trusted:{type:'boolean',default:false}},strict:true});
 if(command==='discover')console.log(JSON.stringify(await discover({root:v.root}),null,2));
 else if(command==='devices')console.log(JSON.stringify(devices,null,2));
 else if(command==='render'){
  if(!v.out)throw new Error('--out is required. Existing files are not overwritten.');
  const n=k=>v[k]===undefined?undefined:Number(v[k]);
  const {image,...info}=await render({...v,width:n('width'),height:n('height'),pixelRatio:n('pixel-ratio'),settleMs:n('settle-ms'),fontFile:v['font-file']});
  await writeFile(v.out,image,{flag:'wx'});console.log(JSON.stringify({...info,path:path.resolve(v.out)},null,2));
 }else throw new Error('Unknown command.\n'+usage);
}catch(e){console.error(e.message);process.exitCode=1;}