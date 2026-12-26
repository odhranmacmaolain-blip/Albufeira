import worker from './dist/server/index.js'
import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('drizzle/0000_club.sql','utf8'))
const env={CLUB_CODE:'test',DB:{prepare(q){const st=db.prepare(q);return {bind:(...args)=>({run:()=>st.run(...args)}),all:()=>({results:st.all()})}}}}
const call=data=>worker.fetch(new Request('https://test/api/challenges',{method:'POST',body:JSON.stringify({pass:'test',...data})}),env)
const row={author:'Aodhán',mission:'x'.repeat(200)}
assert.equal((await call({pass:'no'})).status,403)
assert.equal((await call({...row,author:'Other'})).status,400)
assert.equal((await call(row)).status,200)
assert.deepEqual(await (await call({})).json(),[row])
new Function(fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0])
console.log('Passed')
