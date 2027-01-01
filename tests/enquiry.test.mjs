import test from 'node:test';
import assert from 'node:assert/strict';
import {handle} from '../server/enquiry.mjs';

const form = {name:'Test', org:'', email:'example@example.com', message:'Test message', topic:'Trellis · Profit optimization'};
const env = {RESEND_API_KEY:'test', RESEND_FROM:'test@example.com', ENQUIRY_LIMITER:{limit:async()=>({success:true})}};
function request(change = {}, origin = 'https://aventric.io'){
  return new Request('https://example.com/enquiry', {
    method:'POST', headers:{origin,'CF-Connecting-IP':'192.0.2.1','content-type':'application/json'},
    body:JSON.stringify({...form,...change})
  });
}
test('recipient and subject are controlled by the service', async()=>{
  let sent;
  const response = await handle(request({to:'other@example.com'}),env,async(url,opts)=>{
    sent=JSON.parse(opts.body);
    return Response.json({id:'test-id'});
  });
  assert.equal(response.status,200);
  assert.deepEqual(sent.to,['hello@aventric.io']);
  assert.equal(sent.reply_to,form.email);
  assert.equal(sent.subject,form.topic+' — Test');
});
for (const [name,input,bindings,status] of [
  ['staging',request({},'https://preview.example.com'),env,403],
  ['missing credentials',request(),{},503],
  ['missing limiter',request(),{...env,ENQUIRY_LIMITER:null},503],
  ['rate limit',request(),{...env,ENQUIRY_LIMITER:{limit:async()=>({success:false})}},429],
  ['blank name',request({name:' '}),env,400],
  ['header injection',request({org:'a\nb'}),env,400],
  ['unknown topic',request({topic:'other'}),env,400],
  ['invalid address',request({email:'x'}),env,400],
  ['long message',request({message:'x'.repeat(1201)}),env,400],
  ['oversized body',request({message:'x'.repeat(8193)}),env,413]
]) test('rejects '+name,async()=>{
  let called=false;
  const response=await handle(input,bindings,async()=>{called=true});
  assert.equal(response.status,status);
  assert.equal(called,false);
});
test('delivery failure does not produce a success receipt',async()=>{
  const response=await handle(request(),env,async()=>Response.json({error:'error'},{status:503}));
  assert.equal(response.status,502);
});
