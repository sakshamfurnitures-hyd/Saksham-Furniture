export const categoryLabels={'bed':'Beds','sagwan-bed':'Sagwan Wood Bed','upholstery-bed':'Upholstery Bed','sofa':'Sofas','teakwood-sofa':'Teakwood Sofas','dining':'Dining','mattress':'Mattress','dressing-table':'Dressing Table','chairs':'Chairs','wardrobe':'Wardrobe'};
export const categoryImages={'bed':'bed.webp','sagwan-bed':'category-sagwan-bed.webp','upholstery-bed':'category-upholstery-bed.webp','sofa':'sofa.webp','teakwood-sofa':'category-teakwood-sofa.webp','dining':'dining.webp','mattress':'mattress.webp','dressing-table':'category-dressing-table.webp','chairs':'category-chairs.webp','wardrobe':'category-wardrobe.webp'};
export function clean(v){v=String(v||'').toLowerCase().trim();if(/^[a-z0-9]+$/.test(v)&&!['beds','cots','sofas','mattresses','dressers','wardrobes','cupboards','almirah','chair'].includes(v))return v;if(/^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(v)&&!['teak-wood-sofa','teak-sofa','sagwan-sofa','teak-wood-bed','teakwood-bed'].includes(v))return v;return /teak[ -]?wood[ -]?sofa|teak[ -]?sofa|sagwan[ -]?sofa/.test(v)?'teakwood-sofa':/sagwan|teak wood bed|teakwood bed/.test(v)?'sagwan-bed':/upholst|fabric bed|cushion bed/.test(v)?'upholstery-bed':/dressing|dresser|vanity table/.test(v)?'dressing-table':/wardrobe|almirah|cupboard/.test(v)?'wardrobe':/chair|seating chair/.test(v)?'chairs':/bed|cot/.test(v)?'bed':v.includes('sofa')?'sofa':v.includes('dining')?'dining':v.includes('mattress')?'mattress':v||'other'}
export function number(v){return Number(String(v??'').replace(/[^0-9.]/g,''))||0}
export function money(v){return '₹'+number(v).toLocaleString('en-IN')}
export function photo(url,c){
 const u=String(url||'').trim();
 return u.startsWith('/assets/')||/^https?:\/\//i.test(u)?u:'/assets/'+(categoryImages[clean(c)]||'bed.webp');
}
