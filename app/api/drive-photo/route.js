import {driveCandidates} from '../../../lib/image-sources';
export const dynamic='force-dynamic';
const MAX=8_000_000;
export async function GET(request){
 const q=new URL(request.url).searchParams,id=q.get('id')||'',key=q.get('resourcekey')||'',w=Number(q.get('w'));
 if(!/^[\w-]{10,150}$/.test(id)|| (key&&!/^[\w-]{1,200}$/.test(key)))return new Response('Invalid image ID',{status:400});
 const width=[480,800,1600].includes(w)?w:800;
 const source=`https://drive.google.com/open?id=${id}${key?'&resourcekey='+encodeURIComponent(key):''}`;
 const signal=AbortSignal.timeout(9000);
 for(const url of driveCandidates(source,width)){try{
 let target=new URL(url),res;
 for(let i=0;i<5;i++){
 if(target.protocol!=='https:'||!['drive.google.com','drive.usercontent.google.com','lh3.googleusercontent.com'].includes(target.hostname)&&!target.hostname.endsWith('.googleusercontent.com'))throw Error('Invalid redirect');
 res=await fetch(target,{redirect:'manual',signal,headers:{Accept:'image/webp,image/jpeg,image/png,image/*'}});
 if(res.status>=300&&res.status<400){target=new URL(res.headers.get('location'),target);continue;}break;
 }
 const type=(res.headers.get('content-type')||'').split(';')[0];if(!res.ok||!/^image\/(jpeg|png|webp|gif|avif)$/.test(type)||Number(res.headers.get('content-length'))>MAX)continue;
 const reader=res.body.getReader(),chunks=[];let size=0;while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>MAX){await reader.cancel();throw Error('Too large');}chunks.push(value);}
 if(!size)continue;const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
 return new Response(bytes,{headers:{'Content-Type':type,'Cache-Control':'public, max-age=3600, s-maxage=86400','X-Content-Type-Options':'nosniff'}});
 }catch{if(signal.aborted)break;}}
 return new Response('Public Drive image unavailable',{status:404,headers:{'Cache-Control':'no-store'}});
}
