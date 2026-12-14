"use client";
import {useState,useEffect,useRef} from 'react';
import Link from 'next/link';

// Original website banners are complete designs (including text and furniture).
// Do not overlay a second text layer or crop them with object-fit:cover.
const defaults=[
  {image:'banner-1.webp',mobile:'banner-1-mobile.webp',slug:'bed',title:'Premium Beds'},
  {image:'banner-2.webp',mobile:'banner-2-mobile.webp',slug:'sofa',title:'Luxury Sofas'},
  {image:'banner-3.webp',mobile:'banner-3-mobile.webp',slug:'dining',title:'Dining Tables'},
  {image:'banner-4.webp',mobile:'banner-4-mobile.webp',slug:'mattress',title:'Mattresses'},
  {image:'banner-5.webp',mobile:'banner-5-mobile.webp',slug:'dressing-table',title:'Dressing Tables'}
];
export default function HeroSlider({customSlides,duration}){
 const slides=customSlides?.length?customSlides:defaults; const src=(v,mobile=false)=>{if(v?.startsWith("https://cdn.sanity.io/images/")){const u=new URL(v);u.searchParams.set('w',mobile?'640':'1600');u.searchParams.set('q','76');u.searchParams.set('auto','format');return u.toString()}return v?.startsWith("https://")?v:"/assets/"+v};
  const [current,setCurrent]=useState(0); const [ready,setReady]=useState(false);
  const touchStartX=useRef(null);
  const onTouchStart=e=>{touchStartX.current=e.touches[0]?.clientX ?? null};
  const onTouchEnd=e=>{if(touchStartX.current===null)return;const delta=e.changedTouches[0].clientX-touchStartX.current;touchStartX.current=null;if(Math.abs(delta)>45)setCurrent(v=>(v+(delta<0?1:slides.length-1))%slides.length)};
  useEffect(()=>{if(!ready)return;const t=setInterval(()=>setCurrent(v=>slides.length?(v+1)%slides.length:0),Math.max(3,Number(duration)||5)*1000);return ()=>clearInterval(t)},[slides.length,duration,ready]);
 if(!slides.length)return null;
  return <section className="premium-hero full-image-hero" aria-label="Furniture collections">
    <div className={"premium-hero-frame "+(!slides[current]?.mobile?"sf-mobile-native":"")} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {slides.map((s,i)=><Link key={s.image} href={'/category?category='+s.slug} prefetch={false} data-banner={s.title} className={'premium-hero-slide '+(current===i?'is-active':'')}  style={{transform:`translateX(${(i===current?0:i===(current-1+slides.length)%slides.length?-1:1)*100}%)`}} aria-hidden={current!==i} tabIndex={current===i?0:-1} aria-label={'Explore '+s.title}>
        {(i===current||i===(current-1+slides.length)%slides.length&&ready||i===(current+1)%slides.length&&ready)&&<picture>{s.mobile&&<source media="(max-width: 767px)" srcSet={src(s.mobile,true)}/>}<img src={src(s.image)} alt={s.title+' at Saksham Furniture'} width={2172} height={724} onLoad={()=>{if(i===current)setReady(true)}} onError={()=>{if(i===current)setReady(true)}} fetchPriority={i===0?'high':'low'} loading={i===current?'eager':'lazy'} decoding="async"/></picture>}
      </Link>)}

      <button type="button" className="sf-banner-prev" aria-label="Previous banner" onClick={()=>setCurrent(v=>(v+slides.length-1)%slides.length)}>‹</button>
      <button type="button" className="sf-banner-next" aria-label="Next banner" onClick={()=>setCurrent(v=>(v+1)%slides.length)}>›</button>
      <div className="sf-banner-dots" aria-label="Choose banner">{slides.map((s,i)=><button type="button" key={i} className={current===i?'active':''} aria-label={'Banner '+(i+1)} aria-current={current===i?'true':undefined} onClick={()=>setCurrent(i)}/>)}</div>
    </div>
  </section>
}
