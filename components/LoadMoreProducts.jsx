"use client";
import {useState,useRef,useEffect,useCallback} from 'react';
import ProductCard from './ProductCard';
export default function LoadMoreProducts({children,category,query,initialCount,total}){
 const [items,setItems]=useState([]),[count,setCount]=useState(initialCount),[limit,setLimit]=useState(total),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const pending=useRef(false), sentinel=useRef(null);
 const load=useCallback(async function load(){
  if(pending.current||count>=limit)return;pending.current=true;setBusy(true);setError('');
  try{const params=new URLSearchParams({category,q:query,offset:String(count)});const res=await fetch('/api/catalogue-page?'+params,{cache:'no-store'});if(!res.ok)throw new Error('Request failed');const data=await res.json();if(!Array.isArray(data.items))throw new Error('Invalid response');setItems(old=>[...old,...data.items]);setCount(n=>n+data.items.length);setLimit(data.items.length?data.total:count);}
  catch{setError('Could not load products. Please try again.');}finally{pending.current=false;setBusy(false);}
 },[category,query,count,limit]);
 useEffect(()=>{
  if(busy||error||count>=limit||!sentinel.current)return;
  const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting))load();},{rootMargin:'0px 0px 300px 0px'});
  observer.observe(sentinel.current);return ()=>observer.disconnect();
 },[busy,error,count,limit,load]);
 return <><div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">{children}{items.map((p,i)=><ProductCard key={p.category+'|'+p.name+'|'+i} product={p}/>)}</div><div className="flex flex-col items-center gap-3 py-6 text-sm text-forest"><p aria-live="polite">Showing {count} of {limit} products</p>{count<limit&&<div ref={sentinel} className="min-h-4 w-full text-center" aria-live="polite">{busy?'Loading products...':''}</div>}{error&&<><p role="alert">{error}</p><button type="button" onClick={load} className="rounded-full bg-forest text-white px-6 py-3 font-semibold">Retry</button></>}</div></>;
}
