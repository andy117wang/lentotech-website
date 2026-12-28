// Reserved endpoint. Do not enable model calls before server-side Turnstile,
// per-IP throttling, budget accounting, data retention and provider secrets have been verified.
export function onRequest({request}){
 if(request.method!=='POST')return new Response(JSON.stringify({error:'Method not allowed'}),{status:405,headers:{allow:'POST','content-type':'application/json','cache-control':'no-store'}});
 return new Response(JSON.stringify({status:'disabled',message:'Use the technical inquiry form.',inquiry:'/contact'}),{status:501,headers:{'content-type':'application/json','cache-control':'no-store'}});
}
