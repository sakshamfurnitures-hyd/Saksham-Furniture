import {cache} from 'react'
import {unstable_cache} from 'next/cache'
import {sanityClient} from './sanity'
import {categories as defaults,mergeCategories} from './categories'
// Persist the small public settings payload across route/server instances.
// Keep the existing one-minute refresh interval. Failed requests must never overwrite good data.
const fetchSiteRecords=unstable_cache(async()=>{
 const data=await sanityClient.fetch(`{"banners": *[_type=="banner" && !(_id in path("drafts.**"))]|order(order asc){_id,title,active,category,start,end,"image":desktop.asset->url,"mobile":mobile.asset->url},"categories": *[_type=="furnitureCategory" && !(_id in path("drafts.**"))]|order(order asc){title,code,active,order,"image":image.asset->url},"categoryRecords": *[_type=="catalogueCategory" && !(_id in path("drafts.**")) && !(_id in path("versions.**"))]|order(_updatedAt asc,_id asc){title,slug,active,order,"image":photo.asset->url},"settings": *[_type=="siteSettings" && !(_id in path("drafts.**"))]|order(_updatedAt desc)[0],"analyticsSettings": *[_type=="websiteSettings" && !(_id in path("drafts.**")) && !(_id in path("versions.**"))]|order(_updatedAt desc,_id asc)[0]{ga4,metaPixel,searchConsole}}`,{}, {signal:AbortSignal.timeout(5000)})
 if(!data || !Array.isArray(data.categories) || !Array.isArray(data.categoryRecords))throw new Error('Invalid site content')
 return data
},['saksham-site-records-v3'],{revalidate:60});
let cached, expires=0, pending, retryAfter=0;
const fallback={categories:defaults,hiddenCategories:[],banners:null,settings:{}};
export const getSiteContent=cache(async()=>{
 if(cached && Date.now()<expires)return cached;
 if(Date.now()<retryAfter)return cached||fallback;
 if(!pending)pending=loadSiteContent().finally(()=>{pending=null});
 return pending;
});
async function loadSiteContent(){
 try{
 const data=await fetchSiteRecords();
 const {categories,hiddenCategories}=mergeCategories(data.categories||[],data.categoryRecords||[])
 const now=Date.now(); const banners=data.banners?.length?data.banners.filter(b=>b.active!==false&&b.image&&(!b.start||Date.parse(b.start)<=now)&&(!b.end||Date.parse(b.end)>now)).map(b=>({...b,slug:b.category||'bed'})):null
 // Current Studio field names override legacy settings only when present.
 const legacy=data.settings||{}, analytics=data.analyticsSettings||{};
 const settings={...legacy,gaId:analytics.ga4??legacy.gaId,pixelId:analytics.metaPixel??legacy.pixelId,searchVerification:analytics.searchConsole??legacy.searchVerification};
 cached={categories,hiddenCategories,banners,settings};expires=Date.now()+10000;retryAfter=0;return cached
 }catch(e){retryAfter=Date.now()+5000;return cached||fallback}
}
