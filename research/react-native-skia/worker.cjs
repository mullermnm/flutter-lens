const {createRequire}=require('node:module');
const {writeFile}=require('node:fs/promises');
async function main(){
  const [fixture,output,options]=process.argv.slice(2);
  const {viewport,theme}=JSON.parse(options);
  const requireProject=createRequire(fixture);
  const React=requireProject('react');
  const {LoadSkiaWeb}=requireProject('@shopify/react-native-skia/lib/commonjs/web/LoadSkiaWeb');
  await LoadSkiaWeb();
  const skia=requireProject('@shopify/react-native-skia/lib/commonjs/headless');
  const {buildPreview}=requireProject(fixture);
  if(typeof buildPreview!=='function')throw new Error('Fixture must export buildPreview({React,skia,viewport,theme}).');
  const element=await buildPreview({React,skia,viewport,theme});
  if(!React.isValidElement(element))throw new Error('Expected a React element from buildPreview.');
  const surface=skia.makeOffscreenSurface(viewport.width*viewport.pixelRatio,viewport.height*viewport.pixelRatio);
  let image;
  try{
    const tree=React.createElement(skia.Group,{transform:[{scale:viewport.pixelRatio}]},element);
    image=await skia.drawOffscreen(surface,tree);
    await writeFile(output,Buffer.from(image.encodeToBytes()),{flag:'wx'});
  }finally{image?.dispose();surface.dispose();}
}
main().catch(e=>{console.error(e.stack||e.message);process.exitCode=1;});
