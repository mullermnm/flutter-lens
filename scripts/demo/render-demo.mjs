import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {cpSync,mkdirSync,mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import path from 'node:path';
import os from 'node:os';

const repo=fileURLToPath(new URL('../../',import.meta.url));
const [cliArg,outArg]=process.argv.slice(2);
if(!cliArg||!outArg)throw Error('Usage: node scripts/demo/render-demo.mjs <released CLI path> <new output directory>');
const cli=path.resolve(cliArg),out=path.resolve(outArg);
mkdirSync(out);
const sandbox=mkdtempSync(path.join(os.tmpdir(),'lens-readme-demo-'));
const digest=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
try{
 cpSync(path.join(repo,'examples/basic'),sandbox,{recursive:true});
 const target=path.join(sandbox,'lib/lens_demo.dart');
 const beforeSource=readFileSync(path.join(repo,'scripts/demo/lens_demo.dart'),'utf8');
 const afterSource=beforeSource.replace('SizedBox(width: 90, child: Text(', 'Expanded(child: Text(');
 assert.notEqual(afterSource,beforeSource);
 writeFileSync(target,beforeSource);
 execFileSync('flutter',['pub','get'],{cwd:sandbox,stdio:'inherit',timeout:120000});
 const command=['render','--trusted','--file','lib/lens_demo.dart','--widget','LensDemoPage','--pixel-ratio','1','--diagnostics'];
 const capture=name=>{
  const image=path.join(out,name+'.png');
  const raw=execFileSync(process.execPath,[cli,...command,'--out',image],{cwd:sandbox,encoding:'utf8',timeout:120000,maxBuffer:1024*1024});
  const result=JSON.parse(raw);assert.ok(Array.isArray(result.diagnostics?.findings));
  return {result,sha256:digest(image)};
 };
 const before=capture('before');
 assert.ok(before.result.diagnostics.findings.some(x=>x.kind==='text-truncated'),'Expected actual engine truncation evidence.');
 writeFileSync(target,afterSource);
 const after=capture('after');
 assert.ok(!after.result.diagnostics.findings.some(x=>x.kind==='text-truncated'),'The fix must remove the demonstrated truncation.');
 assert.notEqual(before.sha256,after.sha256);
 const comparison=JSON.parse(execFileSync(process.execPath,[cli,'compare','--before',path.join(out,'before.png'),'--after',path.join(out,'after.png'),'--out',path.join(out,'diff.png'),'--threshold','8'],{encoding:'utf8',timeout:30000}));
 assert.ok(comparison.changedPixels>0);
 // Avoid exposing local paths, project metadata or user content in public evidence.
 const summary={release:'0.1.0-alpha.7',fixture:'scripts/demo/lens_demo.dart',command:'flutter-lens '+command.join(' '),edit:{before:'SizedBox(width: 90, child: Text(...))',after:'Expanded(child: Text(...))'},before:{sha256:before.sha256,truncations:before.result.diagnostics.findings.filter(x=>x.kind==='text-truncated').length},after:{sha256:after.sha256,truncations:after.result.diagnostics.findings.filter(x=>x.kind==='text-truncated').length},comparison:{changedPixels:comparison.changedPixels},diffSha256:digest(path.join(out,'diff.png'))};
 writeFileSync(path.join(out,'evidence.json'),JSON.stringify(summary,null,2)+'\n');
 console.log(JSON.stringify(summary,null,2));
}finally{rmSync(sandbox,{recursive:true,force:true});}
