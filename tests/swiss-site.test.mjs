import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import {join} from 'node:path';
import {onRequest} from '../functions/api/chat.js';
test('visitor chat endpoint is fail-closed with no model, storage or notifications',async()=>{
 const r=onRequest({request:new Request('https://lentotech.com/api/chat',{method:'POST',body:'{}'})});assert.equal(r.status,501);assert.equal((await r.json()).status,'disabled');assert.equal(r.headers.get('cache-control'),'no-store');
 assert.equal(onRequest({request:new Request('https://lentotech.com/api/chat')}).status,405);
});
