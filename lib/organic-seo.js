// Organic search only. No stock, shop-address, or review claims are inferred.
export const SITE = 'https://www.sakshamfurniture.in'
export const categoryPath = cat => SITE+'/category'+(cat?'?category='+encodeURIComponent(cat):'')
export const productUrl = p => SITE+'/product?category='+encodeURIComponent(p.category)+'&name='+encodeURIComponent(p.name)
export const jsonLd = data => JSON.stringify(data).replace(/</g,'\\u003c')
export function categoryMetadata(cat,label,search,known=true){
  if(search || !known)return {title:search?'Furniture Search | Saksham Furniture':'Furniture Collection | Saksham Furniture',robots:{index:false,follow:true}}
  const name=cat?label:'Furniture'
  const title=name+' in Hyderabad | Saksham Furniture'
  const description='Explore '+name.toLowerCase()+' from Saksham Furniture in Hyderabad. Factory-direct furniture, made to order, with customised options. Contact us for prices and delivery.'
  return {title,description,alternates:{canonical:categoryPath(cat)},openGraph:{title,description,url:categoryPath(cat),type:'website',siteName:'Saksham Furniture'}}
}
export function productSchema(p,categoryName){
  const variants=p.variants||[]
  // Mirror VariantSelector's initial selection rather than guessing an offer.
  const selected=variants.find(v=>/queen/i.test(String(v.size))&&/without\s*storage|no\s*storage|non[ -]?storage/i.test(String(v.storage)))||variants[0]||p
  const price=Number(String(selected.price??'').replace(/[^0-9.]/g,''))
  const images=[...(p.images||[]),p.image].filter(v=>typeof v==='string'&&/^https:\/\//i.test(v))
  const data={'@context':'https://schema.org','@type':'Product',name:p.name,url:productUrl(p),category:categoryName,description:String(selected.description||p.description||'').trim()||undefined,image:[...new Set(images)].length?[...new Set(images)]:undefined}
  if(Number.isFinite(price)&&price>0)data.offers={'@type':'Offer',price,priceCurrency:'INR',url:productUrl(p),seller:{'@type':'Organization',name:'Saksham Furniture'}}
  return data
}
export function breadcrumbSchema(p,label){return {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{name:'Home',item:SITE+'/'},{name:label,item:categoryPath(p.category)},{name:p.name,item:productUrl(p)}].map((item,i)=>({'@type':'ListItem',position:i+1,...item}))}}
export const organizationSchema={'@context':'https://schema.org','@type':'Organization',name:'Saksham Furniture',url:SITE+'/',telephone:'+91 85230 01836',sameAs:['https://www.facebook.com/sakshamfurnitures/','https://www.instagram.com/sakshamfurnitures/','https://www.youtube.com/@sakshamfurnitures']}
