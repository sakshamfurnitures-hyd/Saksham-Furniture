import {createHash} from 'node:crypto'
import {orderable} from './sf-feed-status.mjs'
import {productUrl,SITE,productSchema} from './organic-seo.js'
const escapeXml=v=>String(v).replace(/[^\x09\x0a\x0d\x20-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&apos;")
const trim=(v,n)=>Array.from(String(v).trim()).slice(0,n).join('')
export function feed(groups,{hiddenCategories,categories}){
 const items=[]
 for(const p of groups){
  if(!p.name.trim()||!p.category||hiddenCategories.includes(p.category))continue
  const label=categories.find(c=>c[1]===p.category)?.[0]||p.category
  const schema=productSchema(p,label)
  const v=p.variants.find(x=>/queen/i.test(String(x.size))&&/without\s*storage|no\s*storage|non[ -]?storage/i.test(String(x.storage)))||p.variants[0]
  if(!v||!schema.offers||schema.offers.price!==v.price)continue
  const images=[...new Set([...(p.images||[]),p.image].filter(x=>/^https?:\/\//i.test(x)&&URL.canParse(x)).map(x=>new URL(x).href))]
  if(!images.length)continue
  const title=[p.name,v.size,v.storage].filter(Boolean).join(' - ')
  const id='sf-'+createHash('sha256').update(JSON.stringify([p.category,v.id||p.name,v.size,v.storage,v.material])).digest('hex').slice(0,32)
  const fields={id,title:trim(title,150),description:trim(schema.description||[title,v.material,label,'Made to order by Saksham Furniture'].filter(Boolean).join('. '),5000),
   link:productUrl(p),image_link:images[0],availability:orderable(v)?'in_stock':'out_of_stock',
   price:v.price.toFixed(2)+' INR',condition:'new',brand:'Saksham Furniture',product_type:label}
  items.push('<item>'+Object.entries(fields).map(([k,val])=>'<g:'+k+'>'+escapeXml(val)+'</g:'+k+'>').join('')+
   images.slice(1,11).map(x=>'<g:additional_image_link>'+escapeXml(x)+'</g:additional_image_link>').join('')+'</item>')
 }
 if(!items.length)throw Error('Empty feed')
 return '<?xml version="1.0" encoding="UTF-8"?>\n<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0"><channel><title>Saksham Furniture</title><link>'+SITE+'</link><description>Made-to-order furniture</description>\n'+items.join('\n')+'\n</channel></rss>'
}
