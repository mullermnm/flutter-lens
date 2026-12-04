import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {projectRoot,resolveInside,within} from './core.mjs';
const ident=/^[A-Z][A-Za-z0-9_]*$/;
const sanitize=s=>s.replace(/\/\*[\s\S]*?\*\//g,' ').replace(/\/\/[^\n]*/g,' ').replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"/g,' ');
export async function planFlutter({root='.',file,widget}){
 root=await projectRoot(root);
 const source=await resolveInside(root,file);
 if(!within(path.join(root,'lib'),source)||!source.endsWith('.dart')||!ident.test(widget??'')||(await stat(source)).size>512000)throw new Error('Expected a public widget in a Dart file under lib/.');
 const raw=await readFile(source,'utf8'),clean=sanitize(raw);
 const declaration=new RegExp('\\bclass\\s+'+widget+'\\b[^\\{]*\\{').exec(clean);
 if(!declaration)throw new Error('Could not locate widget declaration.');
 const tail=clean.slice(declaration.index+declaration[0].length);
 // Deliberately conservative: this is a source hint, not Dart AST resolution.
 const candidate=new RegExp('^(?:(?:const|factory|external)\\s+)*'+widget+'\\s*\\(');
 let ctor=null,depth=0,parens=0,brackets=0,memberStart=true;
 for(let i=0;i<tail.length;i++){
  const c=tail[i];
  if(depth===0&&parens===0&&brackets===0){
   if(c==='}')break;
   if(memberStart&&!/\s/.test(c)){
    if(c==='@'){
     const annotation=/^@[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*/.exec(tail.slice(i));
     if(annotation){
      i+=annotation[0].length-1;
      while(i+1<tail.length&&/\s/.test(tail[i+1]))i++;
      if(tail[i+1]==='('){
       let nesting=0;
       do{i++;if(tail[i]==='(')nesting++;else if(tail[i]===')')nesting--;}while(nesting>0&&i+1<tail.length);
       if(nesting!==0)break;
      }
      continue;
     }
    }
    const match=candidate.exec(tail.slice(i));
    if(match){ctor={index:i,0:match[0]};break;}
    memberStart=false;
   }
  }
  if(c==='{')depth++;
  else if(c==='}'){depth--;if(depth===0&&parens===0&&brackets===0)memberStart=true;}
  else if(c==='(')parens++;
  else if(c===')')parens--;
  else if(c==='[')brackets++;
  else if(c===']')brackets--;
  else if(c===';'&&depth===0&&parens===0&&brackets===0)memberStart=true;
 }
 let signature=null;
 if(ctor){let start=ctor.index+ctor[0].length,depth=1,i=start;for(;i<tail.length&&depth;i++){if(tail[i]==='(')depth++;if(tail[i]===')')depth--;}if(!depth)signature=tail.slice(start,i-1).trim();}
 const requiredNamed=signature===null?[]:[...signature.matchAll(/\brequired\s+(?:(?:this|super)\.)?([A-Za-z_]\w*)(?:\s+([A-Za-z_]\w*))?/g)].map(m=>m[2]??m[1]);
 const dependencies=[];
 for(const [id,pattern] of [['provider',/package:provider\//],['riverpod',/package:(?:(?:flutter|hooks)_)?riverpod\//],['bloc',/package:flutter_bloc\//],['router',/package:go_router\//],['firebase',/package:firebase_/]])if(pattern.test(raw))dependencies.push(id);
 const direct=signature!==null&&(signature===''||/^\{\s*(?:(?:super\.key|Key\?\s+key)\s*,?\s*)?\}$/.test(signature))&&dependencies.length===0;
 return {file:file.split(path.sep).join('/'),widget,constructorSignature:signature,requiredNamed,dependencyHints:dependencies,directCandidate:direct,confidence:'heuristic',recommendation:direct?'Try direct render; runtime may still need a fixture.':dependencies.length?'Use a buildPreview fixture with the actual app providers, routing and theme.':'For primitive constructor parameters use explicit synthetic constructorArgs; for complex values or initialization use buildPreview.',constructorArgsExample:requiredNamed.length?{named:Object.fromEntries(requiredNamed.map(name=>[name,'<replace with type-correct synthetic value>']))}:undefined,notes:['Source hints only; no code executed, no production files changed.','Imports and constructors do not resolve inherited dependencies or runtime initialization. Never invent credentials or business state.']};
}
