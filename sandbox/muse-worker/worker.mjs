// Separate test-worker entry point; never deployed to LentoTech's production Pages project.
import {handleMuseSandbox} from '../../functions/lib/muse-sandbox.js';
export default {async fetch(request,env){
 if(new URL(request.url).pathname!=='/api/muse-sandbox')return Response.json({error:'Not found'},{status:404,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
 return handleMuseSandbox({request,env});
}};
