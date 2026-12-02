// A real RN Skia scene, not a mock of an ordinary RN View tree.
exports.buildPreview=({React,skia,viewport,theme})=>{
  const h=React.createElement,{Group,Rect,RoundedRect,Circle,Line}=skia;
  const w=viewport.width,ht=viewport.height,dark=theme==='dark';
  const x=24,y=48,card=w-48;
  return h(Group,null,
    h(Rect,{x:0,y:0,width:w,height:ht,color:dark?'#142527':'#f3f6f7'}),
    h(RoundedRect,{x,y,width:card,height:160,r:24,color:'#176064'}),
    h(RoundedRect,{x:x+20,y:y+22,width:card-40,height:12,r:6,color:'#add1cf'}),
    h(RoundedRect,{x:x+20,y:y+55,width:card*.52,height:28,r:10,color:'#ffffff'}),
    h(RoundedRect,{x,y:244,width:card,height:230,r:24,color:dark?'#263c3e':'#ffffff'}),
    ...[.35,.56,.42,.74,.65,.92].map((v,i)=>h(RoundedRect,{key:i,x:x+18+i*(card-36)/6,y:430-v*140,width:(card-36)/6-10,height:v*140,r:6,color:'#176064'})),
    h(Circle,{cx:w/2,cy:520,r:8,color:'#176064'})
  );
};
