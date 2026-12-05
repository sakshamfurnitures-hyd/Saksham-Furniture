"use client";
import {useState} from 'react';
import SafeProductImage from './SafeProductImage';
import ProductActions from './ProductActions';
export default function ProductGallery({images,category,name}){
 const photos=[...new Set((images||[]).filter(Boolean))];
 const [active,setActive]=useState(0);const [zoom,setZoom]=useState(null);
 const src=photos[Math.min(active,photos.length-1)]||'';
 return <div className="w-full min-w-0">
  <div className="relative sf-detail-gallery"><ProductActions name={name} category={category}/><div className="block w-full overflow-hidden rounded-2xl border border-forest/10 bg-white">
   <div className="aspect-square w-full relative overflow-hidden sf-zoom-source" onPointerMove={e=>{if(e.pointerType!=='mouse'||window.innerWidth<768)return;const r=e.currentTarget.getBoundingClientRect();const clamp=v=>Math.max(20,Math.min(80,v));setZoom({x:clamp((e.clientX-r.left)/r.width*100),y:clamp((e.clientY-r.top)/r.height*100)})}} onPointerLeave={()=>setZoom(null)}><SafeProductImage src={src} category={category} alt={name} priority className="w-full h-full object-contain"/>{zoom&&<div className="sf-side-lens" style={{left:`${zoom.x}%`,top:`${zoom.y}%`}}/>}</div>
  </div>{zoom&&<div className="sf-side-preview" aria-hidden="true"><div style={{position:"absolute",width:"250%",height:"250%",left:`${50-zoom.x*2.5}%`,top:`${50-zoom.y*2.5}%`}}><SafeProductImage src={src} category={category} alt="" priority zoom className="w-full h-full object-contain"/></div></div>}</div>
  {photos.length>1&&<div className="mt-3 flex flex-wrap gap-2">{photos.map((url,i)=><button key={url} type="button" onClick={()=>{setZoom(null);setActive(i)}} aria-label={`View photo ${i+1}`} aria-pressed={active===i} className={`w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden bg-white border-2 ${active===i?'border-gold':'border-forest/10'}`}><SafeProductImage src={url} category={category} alt={`${name} photo ${i+1}`} className="w-full h-full object-contain"/></button>)}</div>}

 </div>
}
