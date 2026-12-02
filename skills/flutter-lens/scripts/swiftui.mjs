import path from 'node:path';
import os from 'node:os';
import {realpath,stat,mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {resolveInside,normalizeViewport,run,checkPng} from './core.mjs';

export function swiftHarness(viewport,theme='light'){
  return [
    'import SwiftUI',
    'import AppKit',
    'import Foundation',
    'enum LensFailure: Error { case imageUnavailable, invalidArguments }',
    '@main struct FlutterLensCapture {',
    '  @MainActor static func main() throws {',
    '    guard CommandLine.arguments.count == 2 else { throw LensFailure.invalidArguments }',
    '    let view = buildPreview()',
    '      .frame(width: '+viewport.width+', height: '+viewport.height+')',
    '      .environment(\\.colorScheme, .'+theme+')',
    '    let renderer = ImageRenderer(content: view)',
    '    renderer.proposedSize = ProposedViewSize(width: '+viewport.width+', height: '+viewport.height+')',
    '    renderer.scale = '+viewport.pixelRatio,
    '    guard let cg = renderer.cgImage,',
    '          let png = NSBitmapImageRep(cgImage: cg).representation(using: .png, properties: [:])',
    '    else { throw LensFailure.imageUnavailable }',
    '    try png.write(to: URL(fileURLWithPath: CommandLine.arguments[1]), options: .atomic)',
    '  }',
    '}'
  ].join('\n');
}

export async function renderSwiftUI(input,{runner=run,platform=process.platform,arch=process.arch}={}){
  if(input.trusted!==true)throw new Error('Rendering executes project code. Explicit trusted: true is required.');
  if(platform!=='darwin')throw new Error('Experimental SwiftUI rendering requires macOS 13+ and Xcode command-line tools.');
  if(!['arm64','x64'].includes(arch))throw new Error('Unsupported macOS architecture.');
  if(input.file!==undefined||input.widget!==undefined||input.fontFile!==undefined||input.settleMs!==undefined)throw new Error('SwiftUI requires a fixture exporting buildPreview(); Flutter-only options are not supported.');
  const root=await realpath(input.root??process.cwd());
  if(!(await stat(root)).isDirectory())throw new Error('Expected a project directory.');
  const viewport=normalizeViewport(input),theme=input.theme??'light';
  if(!['light','dark'].includes(theme))throw new Error('Invalid theme.');
  if(!Number.isInteger(viewport.width*viewport.pixelRatio)||!Number.isInteger(viewport.height*viewport.pixelRatio))throw new Error('SwiftUI requires integral pixel dimensions.');
  const additional=input.sources??[];
  if(!Array.isArray(additional)||additional.length>16)throw new Error('sources must be an array with at most 16 Swift file paths.');
  const sources=[];
  for(const relative of [input.fixture,...additional]){
    const file=await resolveInside(root,relative);
    const info=await stat(file);
    if(!file.endsWith('.swift')||!info.isFile()||info.size>2_000_000)throw new Error('Expected a Swift source file no larger than 2 MB.');
    if(!sources.includes(file))sources.push(file);
  }
  const tmp=await mkdtemp(path.join(os.tmpdir(),'lens-swiftui-'));
  try{
    const harness=path.join(tmp,'LensCapture.swift'),binary=path.join(tmp,'capture'),png=path.join(tmp,'capture.png');
    await writeFile(harness,swiftHarness(viewport,theme),{flag:'wx'});
    const target=(arch==='arm64'?'arm64':'x86_64')+'-apple-macosx13.0';
    await runner('xcrun',['swiftc','-parse-as-library','-target',target,...sources,harness,'-o',binary],{cwd:root,timeout:120000});
    await runner(binary,[png],{cwd:root,timeout:60000});
    if((await stat(png)).size>16000000)throw new Error('PNG exceeds 16 MB.');
    const image=await readFile(png),dimensions=checkPng(image);
    if(dimensions.width!==viewport.width*viewport.pixelRatio||dimensions.height!==viewport.height*viewport.pixelRatio)throw new Error('Unexpected SwiftUI capture dimensions.');
    return {framework:'swiftui',image,mimeType:'image/png',dimensions,viewport,warnings:['Experimental SwiftUI backend; standalone macOS fixture passed CI, visual review pending.','macOS SwiftUI rendering, not iOS simulation or native iPhone fidelity.','Requires standalone SwiftUI-compatible source; iOS-only APIs, app dependencies and UIKit are not supported.']};
  }finally{await rm(tmp,{recursive:true,force:true});}
}
export const swiftuiAdapter={id:'swiftui',discover:async()=>{throw new Error('SwiftUI discovery is not implemented; provide an explicit Swift fixture exporting buildPreview().');},render:renderSwiftUI};
