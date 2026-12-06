'use strict';
// Build self-contained trusted model documents. The opaque sandbox makes no authenticated subresource requests.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const mime={'.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.gif':'image/gif','.avif':'image/avif','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.mp4':'video/mp4','.webm':'video/webm','.ico':'image/x-icon'};
module.exports=function bundleModel(source,slug,root,fontCss){
 const cache=new Map(),base=new URL('https://studio.invalid/'),asset=(raw,from=base)=>{const v=raw.trim();if(!v||/^(?:data:|#)/i.test(v))return v;const u=new URL(v,from);if(u.origin!==base.origin)return '';const p=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())throw Error(slug+': recurso ausente '+u.pathname);const m=mime[path.extname(p).toLowerCase()];if(!m)throw Error(slug+': tipo de recurso inesperado '+u.pathname);if(!cache.has(p))cache.set(p,'data:'+m+';base64,'+fs.readFileSync(p).toString('base64'));return cache.get(p)};
 function readLocal(raw,from=base){const u=new URL(raw,from);if(u.origin!==base.origin)throw Error(slug+': código remoto não autorizado');const p=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!p.startsWith(root+path.sep)||!fs.existsSync(p))throw Error(slug+': código ausente '+u.pathname);return [fs.readFileSync(p,'utf8'),u]}
 function css(s,from=base,depth=0){if(depth>5)throw Error('CSS import depth');return s.replace(/@import\s+(?:url\(\s*["']?([^"')]+)["']?\s*\)|["']([^"']+)["'])\s*([^;]*);/gi,(_,a,b,media)=>{const u=new URL(a||b,from);if(u.origin!==base.origin)return '';const [t,loc]=readLocal(u.href);const v=css(t,loc,depth+1);return media.trim()?'@media '+media.trim()+'{'+v+'}':v}).replace(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)"']+))\s*\)/gi,(m,a,b,c)=>{const v=(a??b??c).trim();if(/^(data:|#)/i.test(v))return m;return 'url("'+asset(v,from)+'")'})}
 const attr=(tag,key)=>tag.match(new RegExp('\\s'+key+'\\s*=\\s*(?:"([^"]*)"|\\x27([^\\x27]*)\\x27)','i'))?.slice(1).find(x=>x!==undefined);
 const deferred=[];
 // Existing external scripts are trusted local repository code. Preserve deferred execution at the end.
 let h=source.replace(/<script\b([^>]*?)>([\s\S]*?)<\/script\s*>/gi,(tag,attrs,body)=>{const src=attr(tag,'src');if(!src)return tag;const [script]=readLocal(src);const code=script.replace(/\bpexels\(\s*(['"])(\d+)\1\s*\)/g,(_,q,id)=>q+asset('/assets/projetos/pexels-'+id+'.webp')+q).replace(/(["'])(\/?assets\/[^"'\\\r\n]+)\1/g,(m,q,p)=>{try{return q+asset(p)+q}catch{return m}}).replace(/<\/script/gi,'<\\/script');const inline='<script>'+code+'</script>';if(/\bdefer\b/i.test(attrs)){deferred.push(inline);return ''}return inline});
 h=h.replace(/<link\b[^>]*>/gi,tag=>{const rel=attr(tag,'rel')||'',href=attr(tag,'href');if(rel==='stylesheet'&&href){const u=new URL(href,base);if(u.origin!==base.origin)return '';const [s,loc]=readLocal(href);return '<style>'+css(s,loc).replace(/<\/style/gi,'<\\/style')+'</style>'}if(/preconnect|dns-prefetch|preload|icon|manifest|modulepreload/i.test(rel))return '';return tag});
 h=h.replace(/<style\b([^>]*)>([\s\S]*?)<\/style\s*>/gi,(_,a,s)=>'<style'+a+'>'+css(s).replace(/<\/style/gi,'<\\/style')+'</style>');
 // Preserve the source photographs, using the existing original src instead of duplicating the responsive variants.
 h=h.replace(/<(?:img|source|video|audio|input|button|div|a|figure|section|svg|image)\b[^>]*>/gi,tag=>{
   let t=tag;
   if(/^<(?:img|source)\b/i.test(t)){const ss=attr(t,'srcset');if(ss){if(!attr(t,'src')&&/^<source\b/i.test(t))return '';t=t.replace(/\s+srcset\s*=\s*(?:"[^"]*"|'[^']*')/gi,'').replace(/\s+sizes\s*=\s*(?:"[^"]*"|'[^']*')/gi,'')}}
   t=t.replace(/\s(src|poster|data-gallery-src|data-image|data-src|data-full|xlink:href)\s*=\s*(["'])([^"']*)\2/gi,(m,k,q,v)=>{if(!v||v.startsWith('#')||!(/^(?:\/?assets\/|https?:|data:)/i.test(v)))return m;return ' '+k+'='+q+asset(v)+q});
   t=t.replace(/\sstyle\s*=\s*(["'])([\s\S]*?)\1/gi,(m,q,v)=>{const updated=css(v);return ' style='+q+updated.replaceAll(q,q==='"'?'&quot;':'&#39;')+q});
   return t;
 });
 h=h.replace(/<body\b/i,'<body data-project="'+slug+'"');
 h=h.replace(/<\/head>/i,'<style data-studio-bundled-fonts>'+fontCss+'</style></head>');
 const bridge=fs.readFileSync(path.join(root,'js/studio-modelo.js'),'utf8'),pages=fs.readFileSync(path.join(root,'js/studio-paginas.js'),'utf8');
 h=h.replace(/<\/body>/i,()=>deferred.join('\n')+'<script>'+bridge.replace(/<\/script/gi,'<\\/script')+'</script><script>'+pages.replace(/<\/script/gi,'<\\/script')+'</script></body>');
 const hashes=[...h.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)].map(m=>"'sha256-"+crypto.createHash('sha256').update(m[1].replace(/\r\n?/g,'\n')).digest('base64')+"'");
 const policy="default-src 'none'; script-src "+[...new Set(hashes)].join(' ')+"; style-src 'unsafe-inline'; img-src data:; font-src data:; media-src data:; connect-src 'none'; form-action 'none'; object-src 'none'; base-uri 'none'; frame-src 'none'";
 h=h.replace(/<head\b[^>]*>/i,tag=>tag+'<meta http-equiv="Content-Security-Policy" content="'+policy+'">');
 if(Buffer.byteLength(h)>24*1024*1024)throw Error(slug+': modelo maior que o limite seguro de publicação');
 return h;
};