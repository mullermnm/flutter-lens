// Explicit synthetic primitive values only: no arbitrary Dart expressions.
const identifier=/^[A-Za-z][A-Za-z0-9_]*$/;
const reserved=new Set(['assert','break','case','catch','class','const','continue','default','do','else','enum','extends','false','final','finally','for','if','in','is','new','null','rethrow','return','super','switch','this','throw','true','try','var','void','while','with']);
function literal(value){
 if(value===null)return 'null';
 if(typeof value==='boolean')return String(value);
 if(typeof value==='number'&&Number.isFinite(value)&&Math.abs(value)<=Number.MAX_SAFE_INTEGER)return Object.is(value,-0)?'-0.0':String(value);
 if(typeof value==='string'&&value.length<=500)return 'String.fromCharCodes(['+Array.from(value).map(x=>x.codePointAt(0)).join(',')+'])';
 throw new Error('Constructor values must be null, boolean, finite safe-range number, or string up to 500 characters. Complex objects require a fixture.');
}
export function constructorExpression(value){
 if(value===undefined)return '';
 if(value===null||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(k=>!['positional','named'].includes(k)))throw new Error('constructorArgs must be an object with positional and/or named.');
 const positional=value.positional===undefined?[]:value.positional,named=value.named===undefined?{}:value.named;
 if(!Array.isArray(positional)||named===null||typeof named!=='object'||Array.isArray(named))throw new Error('Expected positional array and named object.');
 const entries=Object.entries(named);
 if(positional.length+entries.length>12)throw new Error('At most 12 constructor arguments.');
 const parts=positional.map(literal);
 for(const [k,v] of entries){
  if(!identifier.test(k)||k.length>64||reserved.has(k)||['constructor','prototype'].includes(k))throw new Error('Invalid named constructor argument.');
  parts.push(k+': '+literal(v));
 }
 return parts.join(', ');
}
