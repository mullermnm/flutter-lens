import {flutterAdapter} from './flutter.mjs';
import {swiftuiAdapter} from './swiftui.mjs';
import {composeAdapter} from './compose.mjs';
import {createHash} from 'node:crypto';
import {formatRenderFailure} from './recovery.mjs';
import {checkPng} from './core.mjs';
import {VERSION} from './version.mjs';

export const adapters=new Map([[flutterAdapter.id,flutterAdapter],[swiftuiAdapter.id,swiftuiAdapter],[composeAdapter.id,composeAdapter]]);
export const frameworks=Object.freeze([
  {id:'flutter',status:'preview',platforms:['linux','darwin','win32'],note:'Actual Flutter renders verified on Linux, macOS and Windows.'},
  {id:'swiftui',status:'experimental',platforms:['darwin'],note:'Standalone macOS SwiftUI example passed CI and visual review; not iOS fidelity.'},
  {id:'compose',status:'experimental',platforms:['linux','darwin'],note:'Explicit Paparazzi example passed Linux CI and visual review.'},
  {id:'react-native',status:'planned',platforms:[],note:'No general native offscreen backend implemented.'}
]);
export function adapterFor(id='flutter'){const a=adapters.get(id);if(!a)throw new Error('Unsupported framework: '+id+'. See frameworks for available and experimental backends.');return a;}
export async function render(input,options){
  const start=performance.now();
  if((input.frameTimesMs!==undefined||input.constructorArgs!==undefined||input.steps!==undefined||input.scenario!==undefined||input.elements!==undefined||input.includeText!==undefined||input.textScale!==undefined||input.direction!==undefined||input.safeArea!==undefined)&&(input.framework??'flutter')!=='flutter')throw new Error('Interaction, environment and element inspection options are Flutter-only.');
  const adapter=adapterFor(input.framework);
  const signal=options?.signal;
  if(signal?.aborted)throw new Error('Render cancelled.');
  const {run}=await import('./core.mjs');
  const runner=options?.runner??run;
  let result;try{result=await adapter.render(input,{...options,runner:(command,args,config)=>runner(command,args,{...config,signal})});}catch(e){throw formatRenderFailure(e);}
  if(signal?.aborted)throw new Error('Render cancelled.');
  if(result.framework!==adapter.id||result.mimeType!=='image/png'||!Buffer.isBuffer(result.image)||!Array.isArray(result.warnings))throw new Error('Invalid renderer response.');
  const size=checkPng(result.image);
  if(size.width!==result.dimensions?.width||size.height!==result.dimensions?.height)throw new Error('Renderer metadata does not match PNG dimensions.');
  return {...result,imageSha256:createHash('sha256').update(result.image).digest('hex'),rendererVersion:VERSION,elapsedMs:Math.round(performance.now()-start)};
}
export async function discover(input){return adapterFor(input.framework).discover(input);}
