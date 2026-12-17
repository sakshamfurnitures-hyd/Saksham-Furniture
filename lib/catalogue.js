const API=process.env.GOOGLE_SHEETS_API_URL||'https://script.google.com/macros/s/AKfycbyN490oB-oX7vb7RsPKrMazJHXoxC2Fl820isPc22HsAkewKUpthtiC2BKsL3HlqjbD/exec';
import {clean,number,photo,money} from './product-display';
export * from './product-display';
const value=(r,...keys)=>{const normalized=Object.fromEntries(Object.entries(r||{}).map(([k,v])=>[String(k).toLowerCase().replace(/[^a-z0-9]/g,''),v]));for(const k of keys){const v=normalized[String(k).toLowerCase().replace(/[^a-z0-9]/g,'')];if(v!==undefined&&v!==null&&String(v).trim()!=='')return v}return ''};
const truthy=v=>/^(yes|true|1|y|best selling|bestselling)$/i.test(String(v||'').trim());
const normalizeRow=r=>{const mrp=value(r,'mrp','original price','original_price');const offer=value(r,'offer price','offer_price','offerprice','price','starting price');const price=number(offer)>0?offer:mrp;return {id:value(r,'id'),name:String(value(r,'name','product_name','product name','title')).trim(),category:clean(value(r,'category')),price,mrp,offer_label:value(r,'offer_label'),offer_active:value(r,'offer_active'),image:value(r,'image_url','image url','image'),size:value(r,'size'),storage:value(r,'storage'),material:value(r,'material'),description:value(r,'description','details'),status:value(r,'status'),featured:truthy(value(r,'best selling','best_selling','bestselling','featured'))?'yes':'no'};};
let lastGood=null,lastSuccess=0,inflight=null;
const FRESH_MS=60_000;
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function fetchCatalogue(){let error;for(let attempt=0;attempt<1;attempt++){try{
 const response=await fetch(API,{cache:'no-store',signal:AbortSignal.timeout(5000)});
 if(!response.ok)throw new Error('Sheet API HTTP '+response.status);
 const data=await response.json();
 if(data&&data.error)throw new Error('Sheet API error');
 const rows=Array.isArray(data)?data:Array.isArray(data.products)?data.products:Array.isArray(data.data)?data.data:Array.isArray(data.rows)?data.rows:null;
 if(!rows)throw new Error('Unexpected catalogue API format');
 const products=rows.map(normalizeRow).filter(p=>p.name&&number(p.price)>0&&!['inactive','hidden','draft'].includes(String(p.status).toLowerCase().trim()));
 // A suddenly empty API response must not erase a previously valid catalogue.
 if(!products.length&&lastGood?.length)throw new Error('Unexpected empty catalogue');
 lastGood=products;lastSuccess=Date.now();return products;
 }catch(e){error=e;if(attempt<2)await delay(450*(attempt+1));}}
 console.error('Catalogue fetch failed after retries:',error?.message);
 if(lastGood)return lastGood;
 throw new Error('CATALOGUE_TEMPORARILY_UNAVAILABLE');
}
export async function getProducts(){if(lastGood&&Date.now()-lastSuccess<FRESH_MS)return lastGood;if(!inflight)inflight=fetchCatalogue().finally(()=>{inflight=null});return inflight;}

export async function getCatalogueState() {
  try {
    const products = await getWebsiteProducts()
    return { products, unavailable: false }
  } catch (error) {
    console.error('Catalogue unavailable:', error.message)
    return { products: [], unavailable: true }
  }
}


const groupedCache=new WeakMap();
export function groupProducts(rows) {
  const existing=groupedCache.get(rows);if(existing)return existing;
  const groups = new Map()

  for (const p of rows) {
    const key = p.category + '|' + p.name.toLowerCase()

    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(p)
  }

  const grouped=[...groups.values()].map(items => {
    const variants = [...items].sort((a,b)=>(a.variants?.length||0)-(b.variants?.length||0)).flatMap(p =>
      Array.isArray(p.variants) && p.variants.length
        ? p.variants
        : [p]
    ).map(v=>v.category==='dining'?{...v,storage:''}:v)

    const base =
      variants.find(p =>
        /queen/i.test(String(p.size)) &&
        /without\s*storage|no\s*storage|non[ -]?storage/i.test(
          String(p.storage)
        )
      ) ||
      variants.reduce((a, b) =>
        number(b.price) < number(a.price) ? b : a,
        variants[0]
      )

    return {
      ...items[0],
      ...base,
      variants: [...new Map(variants.map(v=>[String(v.size).toLowerCase().trim()+"|"+String(v.storage).toLowerCase().trim()+"|"+String(v.material).toLowerCase().trim(),v])).values()],
      slug: encodeURIComponent(items[0].name),
    }
  })
  groupedCache.set(rows,grouped);return grouped;
}

export function productPath(p){return '/product?category='+encodeURIComponent(p.category)+'&name='+encodeURIComponent(p.name)}
export function orderLink(p,customize=false){const url='https://sakshamfurniture.in'+productPath(p)+'&preview='+encodeURIComponent(String(p.id||p.image||p.name).slice(0,80));const msg=[customize?'Hello Saksham Furniture, I want to customize this product:':'Hello Saksham Furniture, I want to order this product:', 'Product: '+p.name,p.size?'Size: '+p.size:'',p.category!=='dining'&&p.storage?'Storage: '+p.storage:'',p.material?'Material: '+p.material:'',number(p.mrp)>number(p.price)?'MRP: '+money(p.mrp):'','Offer Price: '+money(p.price),'Product photo and details: '+url,customize?'Please share customization options for size, material, colour and design.':'Please confirm availability and delivery.'].filter(Boolean).join('\n');return 'https://wa.me/918523001836?text='+encodeURIComponent(msg)}

export async function getWebsiteProducts() {
  try {
    const { getSanityProducts } = await import('./sanity-catalogue')
    const products = await getSanityProducts()
    return products
  } catch (error) {
    console.error('Sanity unavailable, using Google Sheets:', error.message)
  }
  return getProducts()
}


// Only fields required by listing cards cross the server/client boundary.
export function listingCard(p){return {name:p.name,category:p.category,image:p.image,price:p.price,mrp:p.mrp,offer_active:p.offer_active};}
