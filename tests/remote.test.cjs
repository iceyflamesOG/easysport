const test = require('node:test');
const assert = require('node:assert/strict');
const {syncOnce} = require('../sync/client.js');
const {merge3} = require('../store.js');
const body = { days:{}, goal:2000, templates:[] };
async function setup(){
  const {backupRemote} = await import('../sync/remote.mjs');
  const state={id:'a', calls:[], result:{data:null}};
  const db={
    rpc(name,args){state.calls.push([name,args]);return state.result},
    from(name){assert.equal(name,'copies');return this},
    select(fields){assert.equal(fields,'rev,body');return this},
    eq(key,value){assert.deepEqual([key,value],['user_id','a']);return this},
    maybeSingle(){return state.result}
  };
  state.remote=backupRemote({auth:{getUser:async()=>({data:{user:{id:state.id}}})},
    schema(name){assert.equal(name,'easysport');return db}}, 'a');
  return state;
}
test('signed out or switched accounts cannot transfer data',async()=>{
  const s=await setup();
  for(const id of [null,'b']){
    s.id=id;
    await assert.rejects(s.remote.read());
    await assert.rejects(s.remote.push(0,'operation',body));
    await assert.rejects(s.remote.erase('a'));
  }
  assert.equal(s.calls.length,0);
});
test('failed upload retains the operation for a retry',async()=>{
  const s=await setup(),state={rev:0};
  const sync=()=>syncOnce({state,remote:s.remote,merge:merge3,uid:()=>crypto.randomUUID(),
    keep:async()=>{},local:{get:()=>body}});
  s.result={error:{message:'private'}};
  await assert.rejects(sync(),/Backup request failed/);
  const op=state.op;
  s.result={data:[{ok:true,rev:1,current:null}]};
  assert.equal(await sync(),1);
  assert.deepEqual(s.calls,[['push',{base_rev:0,op,body}],['push',{base_rev:0,op,body}]]);
});
test('pass conflicts to merge, reject invalid replies',async()=>{
  const s=await setup();
  s.result={data:[{rev:3,current:body,ok:false}]};
  assert.deepEqual((await s.remote.push(1,'op',body)).current,body);
  for(const row of [null,{ok:true,rev:3},{ok:true,rev:0},{ok:false,rev:4,current:[]}]) {
    s.result={data:[row]};
    await assert.rejects(s.remote.push(1,'op',body));
  }
});
test('read is scoped and erasure requires matching confirmation',async()=>{
  const s=await setup();
  assert.equal(await s.remote.read(),null);
  s.result={data:{rev:1,body}};
  assert.deepEqual(await s.remote.read(),s.result.data);
  await assert.rejects(s.remote.erase('b'));
  await s.remote.erase('a');
  assert.deepEqual(s.calls,[['erase',undefined]]);
});
