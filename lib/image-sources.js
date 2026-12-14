export function driveInfo(src){
 try {const u=new URL(src);const host=u.hostname.toLowerCase();if(!['drive.google.com','drive.usercontent.google.com','lh3.googleusercontent.com','docs.google.com'].includes(host))return null;const id=u.pathname.match(/\/d\/([\w-]+)/)?.[1]||u.searchParams.get('id');if(!id||!/^[\w-]+$/.test(id))return null;return {id,resourcekey:u.searchParams.get('resourcekey')||''};}catch{return null;}
}
export function driveCandidates(src,width=800){
 const info=driveInfo(src);if(!info)return [];const id=encodeURIComponent(info.id),key=info.resourcekey?'&resourcekey='+encodeURIComponent(info.resourcekey):'';
 return [...new Set([`https://drive.google.com/thumbnail?id=${id}&sz=w${width}${key}`,`https://lh3.googleusercontent.com/d/${id}=w${width}`,`https://drive.google.com/uc?export=view&id=${id}${key}`,`https://drive.usercontent.google.com/download?id=${id}&export=download${key}`])];
}
export function imageCandidates(src,width=800){
 const u=String(src||'').trim();if(!u)return [];
 const d=driveInfo(u);if(d)return [...new Set([...driveCandidates(u,width),`/api/drive-photo?id=${encodeURIComponent(d.id)}&w=${width}${d.resourcekey?'&resourcekey='+encodeURIComponent(d.resourcekey):''}`,u])];
 if(u.startsWith('https://cdn.sanity.io/images/')){const a=new URL(u);a.searchParams.set('w',String(width));a.searchParams.set('auto','format');a.searchParams.set('q',width<=800?'75':'82');return [...new Set([a.toString(),u])];}return [u];
}
