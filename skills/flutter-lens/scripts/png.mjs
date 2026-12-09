import {inflateSync,deflateSync} from 'node:zlib';
import {readFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';

const signature=Buffer.from([137,80,78,71,13,10,26,10]);
const MAX_FILE=16_000_000,MAX_PIXELS=12_000_000,MAX_RAW=100_000_000;
const channels={0:1,2:3,3:1,4:2,6:4};
const depths={0:[1,2,4,8,16],2:[8,16],3:[1,2,4,8],4:[8,16],6:[8,16]};
const table=Uint32Array.from({length:256},(_,i)=>{for(let k=0;k<8;k++)i=(i&1)?(0xedb88320^(i>>>1)):i>>>1;return i>>>0;});
export function crc32(data){let crc=0xffffffff;for(const x of data)crc=(crc>>>8)^table[(crc^x)&255];return (crc^0xffffffff)>>>0;}
function invalid(message){throw new Error('Invalid PNG: '+message);}
export function pngChunk(type,data){
 const name=Buffer.from(type,'ascii'),out=Buffer.alloc(12+data.length);
 out.writeUInt32BE(data.length,0);name.copy(out,4);data.copy(out,8);out.writeUInt32BE(crc32(out.subarray(4,8+data.length)),8+data.length);
 return out;
}
function passes(width,height,bits,interlace){
 const layouts=interlace?[[0,0,8,8],[4,0,8,8],[0,4,4,8],[2,0,4,4],[0,2,2,4],[1,0,2,2],[0,1,1,2]]:[[0,0,1,1]];
 return layouts.map(([x,y,dx,dy])=>({width:Math.max(0,Math.ceil((width-x)/dx)),height:Math.max(0,Math.ceil((height-y)/dy))})).filter(p=>p.width&&p.height).map(p=>({...p,rowBytes:Math.ceil(p.width*bits/8)}));
}
export function parsePng(buffer,{decode=false}={}){
 if(!Buffer.isBuffer(buffer)||buffer.length<45||buffer.length>MAX_FILE||!buffer.subarray(0,8).equals(signature))invalid('signature or file size');
 let pos=8,header,ended=false,seenData=false,dataEnded=false,palette=false,paletteEntries=0,transparency=false,animated=false;const data=[];let count=0;
 while(pos<buffer.length){
  if(++count>20000||pos+12>buffer.length)invalid('chunk bounds');
  const len=buffer.readUInt32BE(pos),type=buffer.toString('ascii',pos+4,pos+8),end=pos+12+len;
  if(!/^[A-Za-z]{4}$/.test(type)||end>buffer.length||len>MAX_FILE)invalid('chunk length or name');
  if(crc32(buffer.subarray(pos+4,end-4))!==buffer.readUInt32BE(end-4))invalid('CRC mismatch in '+type);
  const bytes=buffer.subarray(pos+8,end-4);
  if(!header&&type!=='IHDR')invalid('IHDR must be first');
  if(type==='IHDR'){
   if(header||len!==13)invalid('duplicate or malformed IHDR');
   const width=bytes.readUInt32BE(0),height=bytes.readUInt32BE(4),depth=bytes[8],colorType=bytes[9],interlace=bytes[12];
   if(!width||!height||width*height>MAX_PIXELS||!depths[colorType]?.includes(depth)||bytes[10]!==0||bytes[11]!==0||![0,1].includes(interlace))invalid('unsupported header or dimensions');
   header={width,height,depth,colorType,interlace};
  }else if(type==='PLTE'){
   if(palette||seenData||!len||len%3||len>768||[0,4].includes(header.colorType)||(header.colorType===3&&len/3>2**header.depth))invalid('palette');
   palette=true;paletteEntries=len/3;
  }else if(type==='tRNS'){
   if(transparency||seenData)invalid('duplicate or misplaced transparency');
   if(header.colorType===0&&len!==2)invalid('grayscale transparency length');
   if(header.colorType===2&&len!==6)invalid('truecolor transparency length');
   if(header.colorType===3&&(!palette||len<1||len>paletteEntries))invalid('palette transparency length or ordering');
   if(header.colorType===4||header.colorType===6)invalid('transparency chunk not allowed for alpha color types');
   transparency=true;
  }else if(type==='acTL'){animated=true;
  }else if(type==='IDAT'){
   if(dataEnded||(header.colorType===3&&!palette))invalid('IDAT ordering or missing palette');
   seenData=true;data.push(bytes);
  }else if(type==='IEND'){
   if(len!==0||!seenData||end!==buffer.length)invalid('IEND or trailing data');
   ended=true;break;
  }else if(type[0]===type[0].toUpperCase())invalid('unknown critical chunk '+type);
  if(seenData&&type!=='IDAT')dataEnded=true;
  pos=end;
 }
 if(!ended)invalid('missing IEND');
 const {width,height,depth,colorType,interlace}=header,bits=depth*channels[colorType];
 const layout=passes(width,height,bits,interlace);
 const expected=layout.reduce((sum,p)=>sum+(p.rowBytes+1)*p.height,0);
 if(expected>MAX_RAW)invalid('decoded size exceeds limit');
 let raw;try{raw=inflateSync(Buffer.concat(data),{maxOutputLength:expected});}catch{invalid('compressed image data');}
 if(raw.length!==expected)invalid('decoded scanline size');
 let offset=0;for(const p of layout)for(let y=0;y<p.height;y++){if(raw[offset]>4)invalid('scanline filter');offset+=p.rowBytes+1;}
 if(!decode)return header;
 if(transparency||animated)throw new Error('Pixel comparison does not yet support color-key/palette transparency or animated PNGs.');
 if(interlace||depth!==8||![0,2,4,6].includes(colorType))throw new Error('Pixel comparison supports non-interlaced 8-bit grayscale, RGB and RGBA PNGs (palette PNGs are not supported).');
 const bpp=channels[colorType],stride=width*bpp,pixels=Buffer.alloc(width*height*4),prior=Buffer.alloc(stride),row=Buffer.alloc(stride);
 function paeth(a,b,c){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;}
 offset=0;
 for(let y=0;y<height;y++){
  const filter=raw[offset++];
  for(let x=0;x<stride;x++){
   const a=x>=bpp?row[x-bpp]:0,b=prior[x],c=x>=bpp?prior[x-bpp]:0;
   const prediction=filter===0?0:filter===1?a:filter===2?b:filter===3?Math.floor((a+b)/2):paeth(a,b,c);
   row[x]=(raw[offset++]+prediction)&255;
  }
  for(let x=0;x<width;x++){
   const i=x*bpp,o=(y*width+x)*4;
   if(colorType===0||colorType===4){pixels[o]=pixels[o+1]=pixels[o+2]=row[i];pixels[o+3]=colorType===4?row[i+1]:255;}
   else{pixels[o]=row[i];pixels[o+1]=row[i+1];pixels[o+2]=row[i+2];pixels[o+3]=colorType===6?row[i+3]:255;}
  }
  row.copy(prior);
 }
 return {...header,pixels};
}
export function encodeRgba(width,height,pixels){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width*height>MAX_PIXELS||pixels.length!==width*height*4)throw new Error('Invalid RGBA image dimensions');
 const header=Buffer.alloc(13);header.writeUInt32BE(width,0);header.writeUInt32BE(height,4);header[8]=8;header[9]=6;
 const raw=Buffer.alloc((width*4+1)*height);
 for(let y=0;y<height;y++)pixels.copy(raw,y*(width*4+1)+1,y*width*4,(y+1)*width*4);
 return Buffer.concat([signature,pngChunk('IHDR',header),pngChunk('IDAT',deflateSync(raw)),pngChunk('IEND',Buffer.alloc(0))]);
}
export async function readPng(file){const info=await stat(file);if(!info.isFile()||info.size>MAX_FILE)throw new Error('Expected a PNG file up to 16 MB.');return readFile(file);}
export function inspectPng(buffer){const image=parsePng(buffer);return {...image,bytes:buffer.length,sha256:createHash('sha256').update(buffer).digest('hex')};}
export function comparePng(before,after,{threshold=0,makeDiff=false}={}){
 if(!Number.isInteger(threshold)||threshold<0||threshold>255)throw new Error('threshold must be an integer between 0 and 255.');
 const a=parsePng(before,{decode:true}),b=parsePng(after,{decode:true});
 if(a.width!==b.width||a.height!==b.height)throw new Error('Screenshot dimensions differ; compare the same viewport and pixel ratio.');
 // Composite both images on white: invisible transparent pixels are not changes.
 const composite=(v,alpha)=>Math.round((v*alpha+255*(255-alpha))/255);
 const total=a.width*a.height;let changed=0,maxDifference=0,sum=0;let minX=a.width,minY=a.height,maxX=-1,maxY=-1;
 const diff=makeDiff?Buffer.alloc(total*4):null;
 for(let i=0;i<total;i++){
  const j=i*4;let d=0;
  for(let c=0;c<3;c++){const delta=Math.abs(composite(a.pixels[j+c],a.pixels[j+3])-composite(b.pixels[j+c],b.pixels[j+3]));d=Math.max(d,delta);sum+=delta;}
  maxDifference=Math.max(maxDifference,d);
  if(d>threshold){changed++;const x=i%a.width,y=Math.floor(i/a.width);minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);}
  if(diff){const gray=Math.round((composite(b.pixels[j],b.pixels[j+3])+composite(b.pixels[j+1],b.pixels[j+3])+composite(b.pixels[j+2],b.pixels[j+3]))/3*.5+127);diff[j]=d>threshold?255:gray;diff[j+1]=d>threshold?40:gray;diff[j+2]=d>threshold?80:gray;diff[j+3]=255;}
 }
 return {width:a.width,height:a.height,threshold,changedPixels:changed,totalPixels:total,changedPercent:changed/total*100,maxDifference,meanAbsoluteChannelDifference:sum/(total*3),bounds:changed?{x:minX,y:minY,width:maxX-minX+1,height:maxY-minY+1}:null,background:'white',...(diff?{image:encodeRgba(a.width,a.height,diff)}:{})};
}
