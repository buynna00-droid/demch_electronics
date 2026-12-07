// Decorative cinemagraph derived from our existing licensed ocean photograph.
// This is an animated still, not original/live ocean footage or product imagery.
import sharp from 'sharp';
import ffmpeg from 'ffmpeg-static';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir } from 'node:fs/promises';
const width=1280,height=854,fps=24,frames=144;
await mkdir('public/video',{recursive:true});
const input=await sharp('public/images/ocean-atmosphere.jpg').resize(width,height).removeAlpha().raw().toBuffer();
const encoder=spawn(ffmpeg,['-y','-f','rawvideo','-pixel_format','rgb24','-video_size',`${width}x${height}`,'-framerate',String(fps),'-i','pipe:0','-an','-c:v','libx264','-preset','medium','-crf','24','-pix_fmt','yuv420p','-movflags','+faststart','public/video/ocean-motion.mp4'],{windowsHide:true,stdio:['pipe','ignore','pipe']});
let log='';encoder.stderr.on('data',chunk=>{log=(log+chunk).slice(-2000);});
const complete=once(encoder,'close');
for(let frame=0;frame<frames;frame++){
 const output=Buffer.allocUnsafe(width*height*3),phase=2*Math.PI*frame/frames;
 for(let y=0;y<height;y++){
  const water=Math.max(0,Math.min(1,(y-height*.29)/(height*.32)));
  const rowWave=Math.sin(y*.025+phase)*5*water;
  for(let x=0;x<width;x++){
   const sx=Math.max(0,Math.min(width-1.001,x+rowWave+Math.sin(x*.009+y*.012-phase)*3*water));
   const sy=Math.max(0,Math.min(height-1.001,y+Math.sin(x*.008+phase)*7*water+Math.sin(x*.015+y*.02-2*phase)*2.5*water));
   const x0=Math.floor(sx),y0=Math.floor(sy),dx=sx-x0,dy=sy-y0;
   const a=(y0*width+x0)*3,b=a+3,c=a+width*3,d=c+3,index=(y*width+x)*3;
   for(let channel=0;channel<3;channel++)output[index+channel]=Math.round((input[a+channel]*(1-dx)+input[b+channel]*dx)*(1-dy)+(input[c+channel]*(1-dx)+input[d+channel]*dx)*dy);
  }
 }
 if(!encoder.stdin.write(output))await once(encoder.stdin,'drain');
}
encoder.stdin.end();
const [code]=await complete;if(code!==0)throw new Error(log);
console.log('Rendered 6-second seamless 1280x854 H.264 ocean cinemagraph.');
