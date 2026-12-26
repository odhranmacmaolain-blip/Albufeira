import worker from './dist/server/index.js'
import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:')
for(const file of fs.readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())db.exec(fs.readFileSync('drizzle/'+file,'utf8'))
const DB={prepare(sql){const stmt=db.prepare(sql);return {bind(...args){return {all:()=>({results:stmt.all(...args)}),first:()=>stmt.get(...args),run:()=>({meta:stmt.run(...args)})}},all:()=>({results:stmt.all()})}},batch(items){db.exec('BEGIN');try{items.forEach(i=>i.run());db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}}}
const call=async(action,opts={})=>(await worker.fetch(new Request('https://test/api/club',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Sam',code:'000001',action,...opts})}),{DB})).json()
assert.ok((await call('join')).error)
await call('create',{title:'Beach'})
assert.ok((await call('create',{title:'Taken',name:'Alex'})).error)
await call('join',{name:'Kim'})
assert.deepEqual((await call('invite',{title:'Jo'})).names,['Sam','Kim','Jo'])
assert.equal((await call('join',{name:'kim'})).names.length,3)
await call('add',{mission:'Private'})
await call('add',{mission:'Public',shared:true,name:'Kim'})
assert.deepEqual(await call('feed'),[{mission:'Public'}])
assert.equal((await call('sync')).rows[1].author,'Kim')
const other={title:'Friends',code:'000002'}
assert.equal((await call('create',other)).rows.length,0)
assert.ok((await call('import',{...other,mission:'Private'})).error)
assert.equal((await call('import',{...other,mission:'Public'})).rows[0].shared,0)
new Function(fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0])
console.log('Tests passed')
const trip={destination:'Lisbon',timing:'August',scene:'sunset'}
const created=await call('create',{code:'travel1',title:'Trip',trip})
assert.equal(created.isHost,true)
assert.deepEqual(created.trip,trip)
const hostKey=created.issued
const guest=await call('join',{code:'travel1'})
assert.equal(guest.isHost,false)
assert.equal(guest.issued,undefined)
assert.ok((await call('editTrip',{code:'travel1',title:'Wrong'})).error)
assert.ok((await call('editTrip',{code:'travel1',name:'Other',hostKey,title:'Wrong'})).error)
assert.equal((await call('join',{code:'travel1',hostKey})).isHost,true)
assert.equal((await call('editTrip',{code:'travel1',hostKey,title:'Trip',trip:{scene:'city'}})).trip.scene,'city')
assert.equal((await call('sync',{code:'travel1'})).trip.destination,'')
console.log('Host checks passed')
