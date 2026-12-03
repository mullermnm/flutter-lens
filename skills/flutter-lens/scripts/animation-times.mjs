export function validateFrameTimes(value){
 if(!Array.isArray(value)||value.length<2||value.length>8||value.some((n,i)=>!Number.isInteger(n)||n<0||n>5000||(i>0&&n<=value[i-1])))throw new Error('Frame times must contain 2–8 strictly increasing integer milliseconds between 0 and 5000.');
 return [...value];
}
