import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const nextConfig={reactStrictMode:true,devIndicators:false,outputFileTracingRoot:root,async headers(){return [{source:'/assets/:path*',headers:[{key:'Cache-Control',value:'public, max-age=86400, stale-while-revalidate=604800'}]}]}};
export default nextConfig;
