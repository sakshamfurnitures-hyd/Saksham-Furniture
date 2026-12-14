"use client";
import {useMemo,useState} from 'react';
import {categoryImages,clean} from '../lib/product-display';

import {imageCandidates} from '../lib/image-sources';
function ProductImage({src,category,alt,priority=false,zoom=false,thumbnail=false,className=''}){
 const fallback='/assets/'+(categoryImages[clean(category)]||'bed.webp');
 const candidates=useMemo(()=>imageCandidates(src,zoom?1600:thumbnail?480:priority?800:480),[src,priority,zoom,thumbnail]);
 const [index,setIndex]=useState(0);
 const [failed,setFailed]=useState(false);

 const current=candidates[index]||(!src?fallback:'');
 const onError=()=>{
  if(index+1<candidates.length){setIndex(i=>i+1);return;}
  console.warn('Saksham Furniture: product image could not load', {src,alt});
  setFailed(true);
 };
 // Never show an unrelated category photo when a product's actual Drive image fails.
 if(failed)return <div role="img" aria-label={`${alt||'Product'} photo temporarily unavailable`} className={`sf-photo-retry ${className}`}><button type="button" onClick={()=>{setIndex(0);setFailed(false)}} aria-label="Retry loading product photo">Retry photo</button></div>;
 const responsive=thumbnail&&index===0&&String(src||'').startsWith('https://cdn.sanity.io/images/');
 const srcSet=responsive?[240,360,480,640,800].map(w=>imageCandidates(src,w)[0]+' '+w+'w').join(', '):undefined;
 return <img src={current} srcSet={srcSet} sizes={responsive?'(max-width: 767px) 48vw, (max-width: 1023px) 32vw, 24vw':undefined} alt={alt||'Saksham Furniture product'} width={zoom?1600:thumbnail?480:priority?800:480} height={zoom?1600:thumbnail?480:priority?800:480} fetchPriority={priority?'high':'auto'} loading={priority?'eager':'lazy'} decoding="async" className={className} key={current} onError={onError}/>;
}

export default function SafeProductImage(props){return <ProductImage key={JSON.stringify([props.src,props.priority,props.zoom])} {...props}/>;}
