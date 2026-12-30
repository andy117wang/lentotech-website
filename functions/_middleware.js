export async function onRequest(context){
  const url=new URL(context.request.url);
  const method=context.request.method;
  // Old supplier-offer links must not open the buyer intake. Only preserve the public material field.
  if((method==='GET'||method==='HEAD')&&/^\/contact(?:\.html)?\/?$/.test(url.pathname)&&url.searchParams.get('source')==='procurement-demand'&&url.searchParams.get('role')==='supply'){
    const product=url.searchParams.get('product');
    url.pathname='/supplier-partners';url.search='';
    if(product)url.searchParams.set('product',product.slice(0,180));
    if(url.hostname==='www.lentotech.com')url.hostname='lentotech.com';
    return Response.redirect(url,301);
  }
  // The technology-transfer demo has been retired from public access. Preserve old inbound URLs.
  if((method==='GET'||method==='HEAD')&&/^\/tech-transfer-workbench(?:\.html)?\/?$/.test(url.pathname)){
    url.pathname='/procurement-demand';
    url.hash='';
    if(url.hostname==='www.lentotech.com')url.hostname='lentotech.com';
    return Response.redirect(url,301);
  }
  // Functions can handle a route before Pages' static redirects. Keep old
  // discovery links and canonical file/directory URLs consistent here too.
  if(method==='GET'||method==='HEAD'){
    const base=url.pathname.startsWith('/zh/')?'/zh':'';
    const part=url.pathname.slice(base.length);
    const aliases=new Map([['cdmo','services'],['intelligence','news'],['manufacturing-network','sourcing/cdmo/manufacturing-network/'],['supplier-qualification','supplier-partners'],['guides','insights/'],['privacy-policy','privacy'],['terms-of-use','terms'],['sourcing/research-cdmo','sourcing/phase-3-pipeline/']]);
    const alias=aliases.get(part.slice(1).replace(/\/$/,''));
    let target=url.pathname;
    if(alias)target=base+'/'+alias;
    else if(/^\/zh\/cdmo-guide\/?$/.test(url.pathname))target='/zh/services';
    else if(/^\/zh\/api-second-source\/?$/.test(url.pathname))target='/zh/insights/second-source-api-qualification/';
    else if(/^\/(?:products(?:\/[a-z0-9-]+)?|about|services|contact|news(?:-[a-z0-9-]+)?|privacy|terms|supplier-partners|procurement-demand)\/$/.test(part))target=base+part.slice(0,-1);
    else if(/^\/(?:quality|sourcing|insights)(?:\/[a-z0-9-]+)*$/.test(part)||url.pathname==='/zh')target+='/';
    if(target!==url.pathname){
      url.pathname=target;
      if(url.hostname==='www.lentotech.com')url.hostname='lentotech.com';
      return Response.redirect(url,301);
    }
  }
  // Preserve the path and query, including inquiry and catalog context.
  if(url.hostname==='www.lentotech.com'&&(method==='GET'||method==='HEAD')){
    url.hostname='lentotech.com';
    url.protocol='https:';
    return Response.redirect(url,301);
  }
  let response=await context.next();
  if(response.status===404&&method==='GET'&&url.pathname.startsWith('/zh/')&&context.env?.ASSETS){
    const localized=await context.env.ASSETS.fetch(new URL('/zh/404',url).href);
    if(localized.ok&&localized.headers.get('content-type')?.includes('text/html')){
      response=new Response(localized.body,{status:404,headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'zh-CN'}});
    }
  }
  const headers=new Headers(response.headers);
  if(url.hostname.endsWith('.pages.dev')||url.pathname.startsWith('/manage')||(/^\/(?:zh\/)?supplier-partners(?:\.html)?\/?$/.test(url.pathname)&&url.searchParams.has('ref'))||response.status===404){
    headers.set('X-Robots-Tag','noindex, nofollow');
  }else if(url.hostname==='lentotech.com'||url.hostname==='www.lentotech.com'){
    // Cloudflare may supply the preview-wide header before this middleware.
    if(headers.get('X-Robots-Tag')==='noindex, nofollow')headers.delete('X-Robots-Tag');
  }
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
