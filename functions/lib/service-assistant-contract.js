// Public visitor-assistant adapter contract. No provider is configured or called.
// An adapter may be implemented only using an official, authorized HTTPS API.
// Request: {message:string, locale:'en'|'zh', sourcePage:string, turnstileToken:string}
// Response: {answer:string, citations:[{title:string,path:string}], handoff:boolean}
// Validate citations against the generated public knowledge index; never expose
// API keys, private records, customer data or administrator identity. Server
// must enforce budget, rate limit, Turnstile, content boundaries and retention.
export const CHAT_ENABLED_DEFAULT=false;
export const CHAT_MAX_MESSAGE=1200;
export const CHAT_CONTRACT_VERSION=1;
export function providerUnavailable(){return {answer:'Please use the technical inquiry form.',citations:[{title:'Technical inquiry',path:'/contact'}],handoff:true}}
