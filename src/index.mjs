import {flutterAdapter} from './flutter.mjs';
export const adapters=new Map([[flutterAdapter.id,flutterAdapter]]);
export function adapterFor(id='flutter'){const a=adapters.get(id);if(!a)throw new Error('Unsupported framework: '+id+'. Only Flutter is implemented.');return a;}
export async function render(input,options){return adapterFor(input.framework).render(input,options);}
export async function discover(input){return adapterFor(input.framework).discover(input);}