import React from 'react';
import TestRenderer, {act} from 'react-test-renderer';
import {StyleSheet} from 'react-native';
import fs from 'fs';
import path from 'path';

const types = new Map([['View','View'],['RCTView','View'],['Text','Text'],['RCTText','Text'],['Image','Image'],['RCTImageView','Image'],['ScrollView','ScrollView'],['RCTScrollView','ScrollView'],['RCTScrollContentView','View']]);
const keys=new Set('width height minWidth minHeight maxWidth maxHeight flex flexGrow flexShrink flexDirection justifyContent alignItems alignSelf flexWrap padding paddingHorizontal paddingVertical paddingTop paddingBottom paddingLeft paddingRight margin marginHorizontal marginVertical marginTop marginBottom marginLeft marginRight backgroundColor borderColor borderWidth borderRadius opacity color fontSize fontWeight textAlign'.split(' '));
let nodes=0;
function convert(node,depth=0){
  if(++nodes>1000||depth>40)throw Error('Preview tree exceeds bounds');
  if(typeof node==='string')return node;
  if(!node||Array.isArray(node)||!types.has(node.type))throw Error('Unsupported React Native host: '+String(node?.type));
  const type=types.get(node.type),p=node.props??{},style=StyleSheet.flatten(p.style)??{};
  for(const [k,v] of Object.entries(style))if(v!=null&&!keys.has(k))throw Error('Unsupported style: '+k);
  const children=(node.children??[]).map(c=>convert(c,depth+1));
  if(type==='Text'&&children.some(x=>typeof x!=='string'))throw Error('Nested styled Text is not supported yet');
  if(type!=='Text'&&children.some(x=>typeof x==='string'))throw Error('Text must be inside a Text component');
  const result={type,style,children};
  if(type==='Image'){
    const uri=p.source?.uri;
    if(typeof uri!=='string'||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(uri)||uri.length>1_000_000)throw Error('Image supports explicit bounded PNG data URI only');
    result.image=uri.slice(uri.indexOf(',')+1);
  }
  return result;
}
test('capture actual React Native component tree using RN test preset',async()=>{
  const fixture=process.env.LENS_RN_FIXTURE;
  const output=process.env.LENS_RN_TREE;
  if(!fixture||!output)throw Error('Run through Lens research adapter');
  const Preview=require(path.resolve(fixture)).default;
  let renderer;
  await act(async()=>{renderer=TestRenderer.create(React.createElement(Preview,{theme:process.env.LENS_RN_THEME??'light'}));});
  try{
    const tree=convert(renderer.toJSON());
    fs.writeFileSync(output,JSON.stringify(tree),{flag:'wx'});
  }finally{await act(async()=>renderer.unmount());}
});
