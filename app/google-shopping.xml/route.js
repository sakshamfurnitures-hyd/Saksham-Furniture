import {groupProducts} from '../../lib/catalogue'
import {freshOrderProducts} from '../../lib/sf-feed-source'
import {getSiteContent} from '../../lib/site-content'
import {feed} from '../../lib/merchant.mjs'
export const dynamic='force-dynamic'
export async function GET(){
 try{
  const [rows,site]=await Promise.all([freshOrderProducts(),getSiteContent()])
  return new Response(feed(groupProducts(rows),site),{headers:{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'public, s-maxage=300, stale-while-revalidate=60'}})
 }catch{
  return new Response('Catalogue temporarily unavailable',{status:503,headers:{'Cache-Control':'no-store'}})
 }
}
