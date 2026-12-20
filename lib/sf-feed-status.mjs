export function orderable(p){
 return !!p&&Number.isFinite(p.price)&&p.price>0&&/^(active|available|in[ _-]?stock|published|made[ _-]?to[ _-]?order)$/i.test(String(p.status||'active').trim())
}
