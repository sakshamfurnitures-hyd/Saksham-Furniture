import {getSiteContent} from '../lib/site-content';
import {getCatalogueState,groupProducts,productPath} from '../lib/catalogue';

export const dynamic='force-dynamic';
const base='https://www.sakshamfurniture.in';

// Next 15's metadata sitemap serializer inserts item.url verbatim.
// Escape once at the XML boundary; product paths themselves stay unchanged.
const xmlEscape=value=>value.replace(/[&<>"']/g,char=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'
}[char]));

export default async function sitemap(){
  const [state,{categories,hiddenCategories}]=await Promise.all([getCatalogueState(),getSiteContent()]);
  const products=groupProducts(state.products).filter(p=>!hiddenCategories.includes(p.category));
  const entries=[
    {url:base+'/',changeFrequency:'weekly',priority:1},
    {url:base+'/category',changeFrequency:'daily',priority:.8},
    ...categories.map(([,c])=>({url:base+'/category?category='+encodeURIComponent(c),priority:.7})),
    ...products.map(p=>({url:base+productPath(p),changeFrequency:'weekly',priority:.6}))
  ];
  return [...new Map(entries.map(entry=>[entry.url,entry])).values()]
    .map(entry=>({...entry,url:xmlEscape(entry.url)}));
}
