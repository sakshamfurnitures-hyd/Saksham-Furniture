export const categories=[['Beds','bed'],['Sagwan Beds','sagwan-bed'],['Upholstered Beds','upholstery-bed'],['Sofas','sofa'],['Teakwood Sofas','teakwood-sofa'],['Dining Tables','dining'],['Mattresses','mattress'],['Dressing Tables','dressing-table'],['Chairs','chairs'],['Wardrobes','wardrobe'],['Recliners','recliner'],['Centre Tables','centre-table']];

// Overlay published category records onto built-in categories without changing their keys.
export function mergeCategories(legacy=[],current=[]){
 const map=new Map(categories.map(([title,code],order)=>[code,{title,code,order,active:true}]))
 for(const row of [...legacy,...current]){
   const code=row.code||row.slug
   if(!code||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(code))continue
   const prior=map.get(code)
   map.set(code,{code,title:row.title||prior?.title||code,order:row.order??prior?.order??99,
     active:row.active!==false,image:row.image||prior?.image})
 }
 const records=[...map.values()].sort((a,b)=>a.order-b.order)
 return {categories:records.filter(c=>c.active!==false).map(c=>[c.title,c.code,c.image]),
   hiddenCategories:records.filter(c=>c.active===false).map(c=>c.code)}
}
