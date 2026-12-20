import {unstable_cache} from 'next/cache'
import {sanityClient} from './sanity'
import {clean,number,photo} from './catalogue'
const productQuery=`*[_type == "product" && !(_id in path("drafts.**"))]|order(select(displayOrder > 0 => 0, 1) asc, select(displayOrder > 0 => displayOrder, coalesce(sortOrder, 999999)) asc, _createdAt desc, _id asc){_id,productId,name,category,sourceCategory,imageUrl,description,material,featured,status,archivedVariant,size,storage,price,mrp,enabled,offerLabel,offerActive,variants[]{size,storage,price,mrp,enabled,material,offerLabel,offerActive},"photos": images[].asset->url}`
// Cache only the fields used by the website, not entire Sanity documents.
const fetchCatalogueRecords=unstable_cache(async()=>{
 const records=await sanityClient.fetch(productQuery,{}, {signal:AbortSignal.timeout(5000)})
 if(!Array.isArray(records)) throw Error('Invalid catalogue')
 return records
},['saksham-public-catalogue-v3'],{revalidate:60})
let cached=null, stamp=0, pending=null;
export async function getSanityProducts(){
 if(cached&&Date.now()-stamp<15000)return cached;
 if(!pending)pending=loadProducts().then(v=>{cached=v;stamp=Date.now();return v}).catch(e=>{if(cached){stamp=Date.now()-10000;return cached;}throw e}).finally(()=>{pending=null});
 return pending;
}
async function loadProducts(){
 const records=await fetchCatalogueRecords()
 return normalizeProducts(records)
}
export async function freshOrderProducts(){
 const records=await sanityClient.withConfig({useCdn:false}).fetch(productQuery,{}, {cache:"no-store",signal:AbortSignal.timeout(9000)})
 return normalizeProducts(records)
}
function normalizeProducts(records){
 const cat=p=>clean(clean(p.sourceCategory)==='teakwood-sofa'&&clean(p.category)==='sofa'?'teakwood-sofa':p.category)
 const key=p=>cat(p)+'|'+String(p.name).trim().toLowerCase()
 // Index legacy variants once instead of scanning every main product for every row.
 const normalized=v=>String(v||'').trim().toLowerCase()
 const variantKey=(p,v)=>JSON.stringify([key(p),p.imageUrl,normalized(v.size),normalized(v.storage)])
 const coveredVariants=new Set()
 for(const m of records)if(m.variants?.length&&m.imageUrl)for(const v of m.variants)coveredVariants.add(variantKey(m,v))
 const covered=p=>Boolean(p.imageUrl)&&coveredVariants.has(variantKey(p,p))
 return records.filter(p=>p.name && !p.archivedVariant && !['inactive','hidden','draft'].includes(String(p.status).toLowerCase()) && (p.variants?.length||!covered(p))).flatMap(p=>{
 const category=cat(p), images=(p.photos||[]).filter(Boolean), image=images[0]||photo(p.imageUrl,category)
 const common={id:p.productId||p._id,name:p.name,category,image,images,description:p.description||'',material:p.material||'',featured:p.featured?'yes':'no',status:p.status||'active'}
 const variants=(p.variants?.length?p.variants:[p]).filter(v=>v.enabled!==false&&number(v.price)>0).map(v=>({...common,size:v.size||'',storage:category==='dining'?'':v.storage||'',price:number(v.price),mrp:number(v.mrp),material:v.material||common.material,offer_label:v.offerLabel||'',offer_active:v.offerActive??p.offerActive??true}))
 if(!variants.length)return []
 return [{...common,...variants[0],variants}]
 })
}
