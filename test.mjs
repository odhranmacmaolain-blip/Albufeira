import worker from './dist/server/index.js'
import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:')
for(const file of fs.readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())db.exec(fs.readFileSync('drizzle/'+file,'utf8'))
const DB={prepare(sql){const stmt=db.prepare(sql);return {bind(...args){return {all:()=>({results:stmt.all(...args)}),first:()=>stmt.get(...args),run:()=>({meta:stmt.run(...args)})}},all:()=>({results:stmt.all()})}},batch(items){db.exec('BEGIN');try{const results=items.map(i=>i.run());db.exec('COMMIT');return results}catch(e){db.exec('ROLLBACK');throw e}}}
let clock=Date.now()
Date.now=()=>clock
const tick=()=>{clock+=6500}
const requestGame=async(action,opts={})=>(await worker.fetch(new Request('https://test/api/club',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Sam',code:'000001',seat:'one-test-browser-1234567',action,...(action==='create'?{hostKey:'private test phrase'}:{}),...opts})}),{DB})).json()
const call=async(action,opts={})=>{
 const result=await requestGame(action,opts)
 if(action==='start'&&result.game?.reading)clock=Math.max(clock,result.game.reading.until)
 return result
}
assert.ok((await call('join')).error)
await call('create',{title:'Beach'})
assert.ok((await call('create',{title:'Taken',name:'Alex'})).error)
await call('join',{name:'Kim'})
assert.deepEqual((await call('invite',{title:'Jo'})).names,['Sam','Kim','Jo'])
assert.equal((await call('join',{name:'kim'})).names.length,3)
await call('add',{mission:'Private'})
await call('add',{mission:'Public',shared:true,name:'Kim'})
assert.deepEqual(await call('feed'),[{mission:'Public',challengeType:'both',filters:{}}])
assert.equal((await call('sync')).rows[1].author,'Kim')
const other={title:'Friends',code:'000002'}
assert.equal((await call('create',other)).rows.length,0)
assert.ok((await call('import',{...other,mission:'Private'})).error)
assert.equal((await call('import',{...other,mission:'Public'})).rows[0].shared,0)
new Function(fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0])
console.log('Tests passed')
const trip={purpose:'Lads’ holiday',destination:'Albufeira',timing:'August',scene:'sunset'}
const created=await call('create',{code:'travel1',title:'Trip',trip})
assert.equal(created.isHost,true)
assert.deepEqual(created.trip,trip)
const hostKey='private test phrase'
const guest=await call('join',{code:'travel1'})
assert.equal(guest.isHost,false)
assert.equal(guest.trip.purpose,trip.purpose)
const outingRequest={code:'travel1',trip,kind:2}
assert.ok((await call('outing',{...outingRequest,kind:4})).error)
assert.ok((await call('outing',{...outingRequest,name:'Stranger'})).error)
const pickData=await call('outing',outingRequest)
assert.ok(pickData.outing.index>=0&&pickData.outing.index<12)
assert.equal(pickData.outing.kind,2)
assert.equal(pickData.revision,guest.revision)
assert.ok((await call('outing',outingRequest)).error)
assert.deepEqual((await call('pulse',{code:'travel1',version:guest.revision})).outing,pickData.outing)
assert.equal(guest.issued,undefined)
assert.ok((await call('editTrip',{code:'travel1',title:'Wrong'})).error)
assert.ok((await call('editTrip',{code:'travel1',name:'Other',hostKey,title:'Wrong'})).error)
assert.equal((await call('join',{code:'travel1',hostKey})).isHost,true)
assert.equal((await call('editTrip',{code:'travel1',hostKey,title:'Trip',trip:{scene:'city'}})).trip.scene,'city')
assert.equal((await call('sync',{code:'travel1'})).trip.destination,'')
assert.equal((await call('sync',{code:'travel1'})).outing,null)
console.log('Host checks passed')
async function setupGame(send){
 await send('sit')
 await send('join',{name:'Alex',hostKey:''})
 await send('sit',{name:'Alex',hostKey:'',seat:'second-test-browser-1234567'})
 await send('start')
}
const start=await call('create',{title:'Game',code:'points'})
let state=start
const run=async(action,opts={})=>{tick();
 const result=await call(action,{code:'points',hostKey:'private test phrase',version:state.revision,...opts})
 assert.ok(!result.error,result.error)
 state=result
 return result.game
}
await run('invite',{title:'Alex'})
await run('invite',{title:'Jamie'})
await run('add',{mission:'Sing'})
const options={...state.game.rules,gameMode:"individual",tasks:['Test penalty'],when:'both',samePunishment:false,count:2,target:3,weights:{[state.rows[0].id]:3}}
for(const action of ['end','settings','cancel','restart'])assert.ok((await call(action,{code:'points',version:state.revision,options})).error)
await run('settings',{options})
await setupGame(run)
await run('sit',{name:'Jamie',hostKey:'',seat:'third-browser-token-for-test'})
await run('draw',{mode:0})
await run('draw',{mode:1})
const loser=state.game.round.player
assert.deepEqual((await run('answer',{completed:false})).queue,[loser])
const spinSeat=name=>name==='Sam'?{}:{name,hostKey:'',seat:name==='Alex'?'second-test-browser-1234567':'third-browser-token-for-test'}
assert.equal((await run('punish',spinSeat(loser))).last.who,loser)
const winner=(await run('draw',{mode:2,name:'Alex',hostKey:'',seat:'second-test-browser-1234567'})).round.player
const version=state.revision
const done=await run('answer',{completed:true})
assert.equal(done.finishReason,'target')
assert.equal(state.totals.counts.games,1)
assert.equal(done.final[0].name,winner)
assert.equal(done.final[0].points,3)
assert.equal(done.queue.length,2)
assert.ok(!done.queue.includes(winner))
assert.ok((await call('answer',{code:'points',version,completed:true})).error)
for(const [i,who] of done.queue.entries()){
 if(i){
 tick()
 assert.match((await call('punish',{code:'points',version:state.revision,hostKey:'private test phrase',...spinSeat(who)})).error,/Add another/)
 await run('add',{kind:'punishment',mission:'Another penalty'})
 }
 tick()
 const wrong=who==='Sam'?'Alex':'Sam'
 for(const name of new Set([wrong,winner])){
 assert.match((await call('punish',{code:'points',version:state.revision,hostKey:'private test phrase',...spinSeat(name)})).error,/Only the player/)
 }
 const result=await run('punish',spinSeat(who))
 assert.equal(result.last.who,who)
 assert.equal(result.last.task,i?'Another penalty':'Test penalty')
 assert.equal(result.spin.tasks.length,1)
 assert.equal(result.spin.by,who)
}
await run('restart')
assert.equal(state.game.rules.gameMode,'everyone')
await run('settings',{options:{...options,auto:false}})
await setupGame(run)
await run('draw',{mode:2})
assert.equal((await run('answer',{completed:true})).ended,false)
assert.equal(state.totals.counts.games,1)
assert.equal((await run('end')).ended,true)
assert.equal(state.game.finishReason,'host')
assert.equal(state.totals.counts.games,2)
console.log('Scoring, permissions, duplicate results, punishments and endings passed')
async function deviceRequest(action,body={},cookie=''){
 const res=await worker.fetch(new Request('https://test/api/club',{method:'POST',headers:{'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({action,...body})}),{DB})
 const set=res.headers.get('Set-Cookie')
 return {data:await res.json(),cookie:set?.split(';')[0],set,status:res.status}
}
const fresh=await deviceRequest('create',{name:'Odhrán',hostKey:'host test phrase',title:'Trip',code:'trip99',remember:true})
assert.match(fresh.set,/Max-Age=31536000; Secure; HttpOnly; SameSite=Lax/)
const back=await deviceRequest('restore',{},fresh.cookie)
assert.equal(back.data.user,'Odhrán')
assert.equal(back.data.isHost,true)
assert.equal(back.data.issued,undefined)
assert.equal(back.data.inviteCode,'trip99')
const memberLogin=await deviceRequest('join',{name:'Seb',code:'trip99',remember:true})
assert.equal((await deviceRequest('restore',{},memberLogin.cookie)).data.isHost,false)
assert.equal((await deviceRequest('sync',{name:'Odhrán',code:'trip99',useDevice:true},fresh.cookie)).data.isHost,true)
assert.equal((await deviceRequest('logout',{},fresh.cookie)).set.includes('Max-Age=0'),true)
assert.equal((await deviceRequest('restore',{},fresh.cookie)).data.signedIn,false)
assert.equal((await deviceRequest('restore',{},memberLogin.cookie)).data.user,'Seb')
db.exec('UPDATE devices SET expires=0')
assert.equal((await deviceRequest('restore',{},memberLogin.cookie)).data.signedIn,false)
assert.equal((await deviceRequest('join',{name:'Seb',code:'trip99',remember:false})).set,null)
console.log('Device persistence, host access, expiry, logout and opt-out passed')
const config={code:'test1234',title:'Team',hostKey:'Test phrase 2027'}
assert.ok((await call('create',{...config,hostKey:config.code})).error)
const g=await call('create',config)
assert.deepEqual(g.game.rules.tasks,[])
assert.equal((await call('join',config)).isHost,true)
assert.ok((await call('join',{...config,hostKey:'Not the key'})).error)
const task={code:config.code,kind:'punishment',name:'Jo'}
await call('join',task)
await call('add',{...task,mission:'Private task'})
const updated=await call('add',{...task,mission:'Public task',shared:true})
assert.equal(updated.game.posts[1].author,'Jo')
assert.deepEqual(await call('feed',{kind:'punishment'}),[{mission:'Public task',challengeType:'both',filters:{}}])
assert.deepEqual(await call('feed'),[{mission:'Public',challengeType:'both',filters:{}}])
assert.ok((await call('import',{...other,kind:'punishment',mission:'Private task'})).error)
assert.deepEqual((await call('import',{...other,kind:'punishment',mission:'Public task'})).game.rules.tasks,['Public task'])
const changed=await call('editTrip',{...config,newKey:'New key here',trip:{scene:'aurora'}})
assert.equal(changed.trip.scene,'aurora')
assert.ok((await call('join',config)).error)
assert.equal((await call('join',{...config,hostKey:'New key here'})).isHost,true)
let single=await call('create',{code:'single',title:'Solo'})
const step=async(action,args={})=>{tick();single=await call(action,{code:'single',hostKey:'private test phrase',version:single.revision,...args});assert.ok(!single.error,single.error)}
await step('add',{mission:'Demo'})
await step('settings',{options:{...single.game.rules,gameMode:"individual",loss:4,weights:{[single.rows[0].id]:6}}})
await setupGame(step)
await step('draw',{mode:2})
await step('answer',{completed:true})
const actualRandom=Math.random
Math.random=()=>single.game.scores[0].name==='Alex'?0:0.99
await step('draw',{mode:2,name:'Alex',hostKey:'',seat:'second-test-browser-1234567'})
Math.random=actualRandom
await step('answer',{completed:false})
assert.equal(single.game.scores[0].points,2)
assert.deepEqual(single.game.queue,[])
console.log('Custom keys, feeds, empty wheel and multi-point loss passed')
const old=await call('create',{title:'Original',code:'oldkey',hostKey:'legacy test'})
const oldId=db.prepare("SELECT key FROM clubs WHERE title='Original'").get().key
db.prepare('INSERT INTO games(club,revision,state) VALUES(?,?,?)').run(oldId,1,JSON.stringify({...old.game,posts:undefined,rules:{...old.game.rules,tasks:['Do a robot dance','Our own idea']}}))
assert.deepEqual((await call('sync',{code:'oldkey'})).game.rules.tasks,['Our own idea'])
console.log('Existing custom entries preserved')
const archiveGroup={code:'savegame',title:'Saved games',hostKey:'a private phrase'}
let live=await call('create',archiveGroup)
const move=async(action,args={})=>{tick();
 live=await call(action,{...archiveGroup,version:live.revision,...args})
 assert.ok(!live.error,live.error)
}
await move('add',{mission:'Challenge one'})
await move("settings",{options:{...live.game.rules,gameMode:"individual"}})
await setupGame(move)
await move('draw',{mode:2})
await move('answer',{completed:true})
await move('draw',{mode:2,name:'Alex',hostKey:'',seat:'second-test-browser-1234567'})
const prev=live.revision
await move('restart')
assert.ok((await call('restart',{...archiveGroup,version:prev})).error)
assert.deepEqual(live.game.scores,[])
assert.equal(live.archives.length,1)
const first=live.archives[0]
assert.equal(first.board[0].points,1)
assert.equal(first.mission,'Challenge one')
assert.equal(first.ended,false)
assert.equal(live.totals.counts.games,0)
assert.equal(live.totals.members[0].points,0)
assert.equal(live.game.ended,false)
assert.equal(live.game.finishedAt,null)
assert.equal(live.game.finishReason,null)
assert.equal(live.rows.length,1)
await setupGame(move)
await move('end')
await move('restart')
assert.equal(live.archives.length,2)
assert.equal(live.archives[0].ended,true)
const archiveId=first.id
assert.ok((await call('deleteArchive',{code:'savegame',archiveId})).error)
assert.ok((await call('deleteArchive',{code:'single',hostKey:'private test phrase',archiveId})).error)
const before=live.game
await move('deleteArchive',{archiveId})
assert.deepEqual(live.game,before)
assert.equal(live.archives.length,1)
assert.equal(live.archives[0].number,2)
console.log('Archive, stale request, host-only deletion and group isolation passed')
const stats=new Function(fs.readFileSync('worker.mjs','utf8').split('const clean=')[0]+';return leaderboards')()
const record=(number,when,x,y)=>({number,ended:true,finishedAt:Date.parse(when),board:[{name:'Sam',points:x},{name:'Jo',points:y}]})
const historical=[
 record(1,'2025-12-31T23:59:59Z',1,5),
 record(2,'2026-01-01T00:00:00Z',3,2),
 record(3,'2026-07-05T22:59:59Z',4,4),
 record(4,'2026-07-05T23:00:00Z',7,2),
 {...record(5,'2026-07-06T15:00:00Z',90,0),ended:false},
 {...record(6,'2026-07-06T15:00:00Z',2,1),finishedAt:null,date:Date.parse('2026-07-06T15:00:00Z')}
]
const monday=Date.parse('2026-07-06T17:00:00Z')
const totals=stats(['Sam','Jo','New'],{ended:false},historical,monday)
assert.deepEqual(totals.counts,{games:5,week:2,year:4})
assert.deepEqual(totals.members[0],{name:'Sam',games:5,wins:4,points:17,week:9,year:16})
assert.deepEqual(totals.members[1],{name:'Jo',games:5,wins:2,points:14,week:3,year:9})
assert.equal(totals.members[2].games,0)
assert.equal(live.totals.counts.games,1)
await move('setMode',{mode:'individual'})
await setupGame(move)
await move('draw',{mode:2});await move('answer',{completed:true})
assert.equal(live.totals.members[0].points,0)
await move('end')
const finishedStats=live.totals
assert.equal(finishedStats.members.reduce((a,b)=>a+b.points,0),1)
assert.ok(live.game.finishedAt)
await move('restart')
assert.deepEqual(live.totals,finishedStats)
await move('deleteArchive',{archiveId:live.archives[0].id})
assert.equal(live.totals.members[0].points,0)
console.log('Leaderboard totals, ties, Dublin boundaries, archiving and deletion passed')
const contactRequest=(body,method='POST')=>worker.fetch(new Request('https://test/api/contact',{method,headers:{'Content-Type':'application/json'},body:method==='GET'?undefined:JSON.stringify(body)}),{DB})
const example={topic:'Privacy request',message:'Test question',email:'test@example.com'}
assert.equal((await contactRequest(example,'GET')).status,405)
assert.equal((await contactRequest({...example,message:'  '})).status,400)
assert.equal((await contactRequest({...example,email:'invalid'})).status,400)
assert.equal((await contactRequest({...example,message:'x'.repeat(2001)})).status,400)
assert.equal((await contactRequest(example)).status,201)
assert.equal(db.prepare('SELECT reply_email FROM contact_messages').get().reply_email,example.email)
db.exec('UPDATE contact_messages SET received_at=0')
assert.equal((await contactRequest({...example,email:''})).status,201)
assert.equal(db.prepare('SELECT count(*) AS n FROM contact_messages').get().n,1)
assert.ok(!JSON.stringify(await call('sync')).includes(example.message))
const home=await (await worker.fetch(new Request('https://test/'),{DB})).text()
for(const path of ['about','contact','privacy']){
 assert.ok(home.includes('href="#'+path+'"'))
 assert.ok(home.includes('id="'+path+'"'))
}
console.log('Public pages, contact validation, storage, cleanup and isolation passed')
const roomCode='test-live'
const owner={code:roomCode,hostKey:'a private phrase',seat:'seat-owner-1234567'}
const friend={code:roomCode,name:'Bea',seat:'seat-friend-1234567'}
const viewer={code:roomCode,name:'Tom',seat:'seat-viewer-1234567'}
let liveState=await call('create',{...owner,title:'Live Club'})
const act=(person,action,opts={})=>call(action,{...person,version:liveState.revision,...opts})
async function ok(person,action,opts={}){
 const response=await act(person,action,opts)
 assert.ok(!response.error,response.error)
 liveState=response
}
await ok(owner,'add',{mission:'Demo'})
await ok(owner,'settings',{options:{...liveState.game.rules,gameMode:'individual'}})
await ok(owner,'sit')
assert.ok((await act(owner,'start')).error)
await ok(friend,'join');await ok(friend,'sit');await ok(viewer,'join')
assert.ok((await act(friend,'start')).error)
assert.ok((await act(owner,'draw',{mode:2})).error)
await ok(owner,'start')
assert.deepEqual(liveState.lobby.players,['Sam','Bea'])
assert.equal(liveState.lobby.myTurn,true)
assert.ok((await act(friend,'draw',{mode:2})).error)
assert.ok((await act({...owner,seat:'another-browser-test'},'draw',{mode:2})).error)
const rev=liveState.revision
await ok(owner,'draw',{mode:2})
const watch=await act(friend,'pulse',{version:rev})
assert.deepEqual(watch.game.spin,liveState.game.spin)
assert.ok(watch.game.spin.start>watch.serverTime)
assert.equal(watch.game.seats,undefined)
assert.equal(watch.lobby.myTurn,false)
assert.ok((await act(owner,'answer',{completed:true})).error)
tick()
assert.ok((await act(friend,'answer',{completed:true})).error)
await ok(owner,'answer',{completed:true})
assert.deepEqual(liveState.lobby.players,['Bea','Sam'])
assert.ok((await act(owner,'draw',{mode:2})).error)
await ok(friend,'draw',{mode:2})
tick()
await ok(friend,'answer',{completed:true})
assert.ok(!liveState.game.round.item)
assert.deepEqual(liveState.lobby.players,['Sam','Bea'])
await ok(viewer,'sit')
await ok(owner,'pass')
assert.deepEqual(liveState.lobby.players,['Bea','Tom','Sam'])
await ok(friend,'leave')
await ok(owner,'remove',{player:'Tom'})
assert.equal(liveState.lobby.started,false)
await ok(friend,'sit')
await ok(owner,'start')
await ok(owner,'end')
await ok(owner,'restart')
assert.deepEqual(liveState.lobby.players,[])
assert.equal(liveState.lobby.started,false)
console.log('Shared timestamps, host participation, turn rotation, pause and new lobby passed')
const savedHost=await deviceRequest('create',{name:'Host',title:'Cookie test',code:'cookieQA',hostKey:'test host pass',remember:true})
const savedLogin={code:'cookieQA',name:'Host',useDevice:true}
const seated=await deviceRequest('sit',{...savedLogin,version:0},savedHost.cookie)
assert.equal(seated.data.lobby.joined,true)
const restored=await deviceRequest('restore',{},savedHost.cookie)
assert.equal(restored.data.lobby.joined,true)
assert.equal(restored.data.isHost,true)
console.log('Remembered host seat restored')
const deletionOwner={code:'deleteTest',hostKey:'private host key',title:'Delete test'}
const secondGroup={...deletionOwner,code:'copyTest'}
let deletionGame=await call('create',deletionOwner)
const modify=async(action,opts={})=>{
 tick()
 deletionGame=await call(action,{...deletionOwner,version:deletionGame.revision,...opts})
 assert.ok(!deletionGame.error,deletionGame.error)
}
await call('create',secondGroup)
const challenge={mission:'Test deletion',kind:'challenge'}
const punishment={mission:'Example punishment',kind:'punishment'}
for(const entry of [challenge,punishment]){
 await modify('add',{...entry,shared:true})
 assert.ok(!(await call('import',{...secondGroup,...entry})).error)
}
await modify("settings",{options:{...deletionGame.game.rules,gameMode:"individual"}})
await setupGame(modify)
const entryId=deletionGame.rows[0].id
await modify('draw',{mode:2})
await modify('answer',{completed:true})
const scoresBefore=deletionGame.game.scores
await modify('draw',{mode:2,name:'Alex',hostKey:'',seat:'second-test-browser-1234567'})
for(const entry of [challenge,punishment]){
 const args={...entry,entryId,version:deletionGame.revision}
 assert.ok((await call('deleteEntry',{...deletionOwner,...args,hostKey:''})).error)
 assert.ok((await call('deleteEntry',{...deletionOwner,...args,version:-1})).error)
 await modify('deleteEntry',args)
}
const refreshed=await call('sync',deletionOwner)
assert.deepEqual(refreshed.rows,[])
assert.deepEqual(refreshed.game.round,{})
assert.deepEqual(refreshed.game.scores,scoresBefore)
assert.deepEqual(refreshed.game.rules.tasks,[])
assert.deepEqual(refreshed.game.posts,[])
const copy=await call('sync',secondGroup)
assert.equal(copy.rows[0].mission,challenge.mission)
assert.deepEqual(copy.game.rules.tasks,[punishment.mission])
console.log('Host deletion, stale requests, unscored draw, scores and independent copies passed')
const uniqueHost={code:'unique123',title:'Unique',hostKey:'a private phrase'}
let roundData=await call('create',uniqueHost)
const uniqueStep=async(action,opts={})=>{
 tick()
 roundData=await call(action,{...uniqueHost,version:roundData.revision,...opts})
 assert.ok(!roundData.error,roundData.error)
}
assert.equal(roundData.game.rules.noRepeats,false)
await uniqueStep('add',{mission:'One'})
await uniqueStep('add',{mission:'Two'})
await uniqueStep("settings",{options:{...roundData.game.rules,gameMode:"individual"}})
await setupGame(uniqueStep)
await uniqueStep('settings',{options:{...roundData.game.rules,noRepeats:true}})
await uniqueStep('draw',{mode:2})
const drawnId=roundData.game.round.item
await uniqueStep('answer',{completed:false})
const alex={name:'Alex',hostKey:'',seat:'second-test-browser-1234567'}
await uniqueStep('draw',{...alex,mode:1})
assert.notEqual(roundData.game.round.item,drawnId)
assert.equal(roundData.game.spin.sizes[1],1)
await uniqueStep('draw',{...alex,mode:0})
await uniqueStep('answer',{completed:true})
tick()
assert.match((await call('draw',{...uniqueHost,version:roundData.revision,mode:2})).error,/No challenges left/)
assert.equal(roundData.game.ended,false)
await uniqueStep('settings',{options:{...roundData.game.rules,noRepeats:false}})
await uniqueStep('draw',{mode:2})
assert.equal(roundData.game.spin.sizes[1],2)
await uniqueStep('cancel')
assert.equal(roundData.game.drawn.length,2)
await uniqueStep('settings',{options:{...roundData.game.rules,noRepeats:true}})
await uniqueStep('restart')
assert.deepEqual(roundData.game.drawn,[])
assert.equal(roundData.rows.length,2)
assert.equal(roundData.game.rules.noRepeats,true)
console.log('No-repeat draws, split spins, exhaustion, toggling and reset passed')
assert.ok(!done.flip)
for(const auto of [true,false]){
 await uniqueStep('settings',{options:{...roundData.game.rules,gameMode:"individual",auto,target:1,count:1,when:'end',tasks:['Sing']}})
 await setupGame(uniqueStep)
 await uniqueStep('join',{name:'Jamie',hostKey:''})
 await uniqueStep('sit',{name:'Jamie',hostKey:'',seat:'third-browser-token-for-test'})
 await uniqueStep('draw',{mode:2})
 await uniqueStep('answer',{completed:true})
 if(!auto)await uniqueStep('end')
 const {flip,queue,final,spin}=roundData.game
 assert.equal(spin.kind,'coin')
 assert.deepEqual(flip.faces,final.slice(1).map(s=>s.name))
 assert.deepEqual(queue,[flip.faces[flip.side]])
 const other=await call('sync',{...uniqueHost,...alex})
 assert.deepEqual(other.game.flip,flip)
 assert.deepEqual(other.game.spin,spin)
 assert.ok((await call('skip',{...uniqueHost,version:roundData.revision})).error)
 clock+=10100
 await uniqueStep('punish',spinSeat(queue[0]))
 assert.equal(roundData.game.last.who,flip.faces[flip.side])
 await uniqueStep('restart')
 assert.equal(roundData.game.flip,null)
}
console.log('Shared coin flips, target and manual endings, spin lock and reset passed')

await uniqueStep('settings',{options:{gameMode:'individual',target:1,auto:true,loss:0,when:'end',count:2,samePunishment:true}})
assert.deepEqual(roundData.game.rules.tasks,['Sing'])
await setupGame(uniqueStep)
await uniqueStep('sit',spinSeat('Jamie'))
await uniqueStep('draw',{mode:2})
await uniqueStep('answer',{completed:true})
const groupDue=roundData.game.queue
assert.equal(groupDue.length,2)
await uniqueStep('punish',spinSeat(groupDue[0]))
assert.equal(roundData.game.last.who,groupDue.join(', '))
assert.deepEqual(roundData.game.queue,[])
await uniqueStep('restart')
assert.deepEqual(roundData.game.usedTasks,[])
console.log('Shared punishment, distinct spins, exhausted wheel and task preservation passed')
const crew={code:'crew123',title:'Crew',hostKey:'a private phrase'}
let group=await call('create',crew)
assert.equal(group.game.rules.gameMode,'everyone')
async function crewAction(action,opts={},reject=false){
 tick()
 const result=await call(action,{...crew,version:group.revision,...opts})
 if(reject){assert.ok(result.error,action);return}
 assert.ok(!result.error,result.error)
 group=result
}
await crewAction('join',alex)
await crewAction('setMode',{...alex,mode:'individual'},true)
await crewAction('setMode',{mode:'individual'})
assert.equal(group.game.rules.gameMode,'individual')
await crewAction('setMode',{mode:'everyone'})
await crewAction('add',{...alex,mission:'Typo',shared:true,challengeType:'individual'})
const typedId=group.rows[0].id
const fix={entryId:typedId,mission:'Group activity',challengeType:'everyone'}
await crewAction('join',{name:'Kim',hostKey:''})
await crewAction('editChallenge',{...fix,name:'Kim',hostKey:''},true)
await crewAction('editChallenge',{...fix,...alex})
assert.equal(group.rows[0].author,'Alex')
assert.ok((await call('feed')).some(r=>r.mission===fix.mission&&r.challengeType==='everyone'))
await crewAction('add',{mission:'Solo activity',challengeType:'individual'})
await crewAction('settings',{options:{...group.game.rules,target:2,tasks:['Example'],loss:1}})
await crewAction('settings',{options:{...group.game.rules,when:'fail'}})
await setupGame(crewAction)
await crewAction('setMode',{mode:'individual'},true)
await crewAction('settings',{options:{...group.game.rules,gameMode:'individual'}},true)
await crewAction('draw',{mode:2},true)
await crewAction('draw',{mode:1})
assert.equal(group.game.round.item,typedId)
assert.deepEqual(group.game.round.players,['Sam','Alex'])
assert.deepEqual(group.game.spin.indices,[null,0])
await crewAction('editChallenge',fix,true)
await crewAction('answer',{completed:[true]},true)
await crewAction('answer',{completed:[true,false]})
assert.deepEqual(group.game.queue,['Alex'])
await crewAction('skip',alex)
await crewAction('draw',{...alex,mode:1})
await crewAction('answer',{...alex,completed:[true,true]})
assert.equal(group.game.finishReason,'target')
assert.deepEqual(group.game.final,[{name:'Sam',points:2},{name:'Alex',points:1}])
await crewAction('restart')
await crewAction('settings',{options:{...group.game.rules,gameMode:'individual'}})
await crewAction('settings',{options:{...group.game.rules,when:'fail'}})
await setupGame(crewAction)
await crewAction('draw',{mode:2})
assert.notEqual(group.game.round.item,typedId)
console.log('Challenge editing, shared scoring, rotation and mode filters passed')
const squad={code:'squad70',hostKey:'the squad password',title:'Teams'}
let teamState=await call('create',squad)
async function squadAct(action,opts={},reject=false){
 tick()
 const data=await call(action,{...squad,version:teamState.revision,...opts})
 if(reject){assert.ok(data.error,action);return}
 assert.ok(!data.error,data.error)
 teamState=data
}
const squadPlayers=[{},...['Kai','Eve','Leo','Jo'].map(name=>({name,seat:'test-browser-for-player-'+name,hostKey:''}))]
for(const p of squadPlayers){
 if(p.name)await squadAct('join',p)
 await squadAct('sit',p)
}
await squadAct('add',{mission:'Team test'})
await squadAct('setTeams',{teamCount:3,...squadPlayers[1]},true)
const currentOpening=teamState.game.openLobby.id
await squadAct('setTeams',{teamCount:2,version:teamState.revision-1,openingId:currentOpening})
await squadAct('setTeams',{teamCount:3})
await squadAct('chooseTeam',{team:0})
await squadAct('chooseTeam',{team:2,version:teamState.revision-1,openingId:'old-lobby'},true)
await squadAct('chooseTeam',{team:2,version:teamState.revision-1,openingId:currentOpening})
assert.deepEqual(teamState.game.teams,[[],[],['Sam']])
await squadAct('start',{},true)
await squadAct('randomTeams',squadPlayers[1],true)
await squadAct('randomTeams')
assert.deepEqual(teamState.game.teams.map(t=>t.length),[2,2,1])
assert.equal(new Set(teamState.game.teams.flat()).size,5)
await squadAct('settings',{options:{...teamState.game.rules,target:1}})
await squadAct('start')
await squadAct('chooseTeam',{team:0},true)
await squadAct('draw',{mode:1})
await squadAct('answer',{completed:[true,false]},true)
await squadAct('answer',{completed:[true,false,false]})
assert.equal(teamState.game.ended,true)
assert.equal(teamState.game.final.filter(s=>s.points===1).length,2)
assert.equal(teamState.totals.members.filter(s=>s.wins===1).length,2)
await squadAct('restart')
assert.equal(teamState.archives[0].teams.length,3)
assert.deepEqual(teamState.game.teams,[])
const rememberedKai=await deviceRequest('join',{name:'Kai',code:squad.code,remember:true})
await squadAct('sit',squadPlayers[1])
await squadAct('setTeams',{teamCount:2})
await squadAct('chooseTeam',{team:1,...squadPlayers[1]})
await squadAct('removeMember',{...squadPlayers[2],player:'Kai'},true)
await squadAct('removeMember',{player:'Kai'})
assert.ok(!teamState.names.includes('Kai')&&!teamState.lobby.players.includes('Kai')&&!teamState.game.teams.flat().includes('Kai'))
assert.equal((await deviceRequest('restore',{},rememberedKai.cookie)).data.signedIn,false)
await squadAct('join',squadPlayers[2])
const ticket=teamState.leaveToken
await squadAct('leaveGroup',squadPlayers[2],true)
assert.ok((await call('leaveGroup',{...squad,...squadPlayers[2],version:teamState.revision,leaveToken:ticket})).left)
teamState=await call('sync',squad)
assert.ok(!teamState.names.includes('Eve'))
await squadAct('leaveGroup',{},true)
await squadAct('leaveGroup',{player:'Leo',newKey:'replacement host key'})
assert.ok(teamState.left)
const successor=await call('join',{code:squad.code,name:'Leo',hostKey:'replacement host key'})
assert.ok(successor.isHost&&!successor.names.includes('Sam'))
console.log('Team selection, shuffle, scoring, membership, sign-in removal and host transfer passed')
const editClub={code:'edits123',hostKey:'a private phrase',title:'Edits'}
let edits=await call('create',editClub)
const editStep=async(action,opts={},reject=false)=>{
 const res=await call(action,{...editClub,version:edits.revision,...opts})
 if(reject){assert.ok(res.error);return}
 assert.ok(!res.error,res.error)
 edits=res
}
await editStep('join',alex)
await editStep('join',{name:'Kim',hostKey:''})
await editStep('add',{...alex,kind:'punishment',mission:'Original',shared:true})
await editStep('add',{kind:'punishment',mission:'Private'})
const correction={entryId:'Original',mission:'Corrected',kind:'punishment'}
await editStep('editPunishment',{...correction,name:'Kim',hostKey:''},true)
await editStep('editPunishment',{...correction,mission:'Private'},true)
await editStep('editPunishment',{...correction,mission:'   '},true)
await editStep('editPunishment',{...correction,...alex})
assert.deepEqual(edits.game.rules.tasks,['Corrected','Private'])
await editStep('editPunishment',{...correction,entryId:'Corrected',mission:'Host edit'})
assert.equal(edits.game.posts[0].author,'Alex')
await editStep('editPunishment',{entryId:'Private',mission:'Still private',shared:true})
const publicList=(await call('feed',{kind:'punishment'})).map(t=>t.mission)
assert.ok(publicList.includes('Host edit')&&!publicList.includes('Original')&&!publicList.includes('Corrected')&&!publicList.includes('Still private'))
console.log('Punishment edits, permissions, duplicates and community visibility passed')
const alertGroup={code:'notify77',title:'Notifications',hostKey:'a private phrase'}
let noticeState=await call('create',alertGroup)
const alertStep=async(action,opts={})=>{
 noticeState=await call(action,{...alertGroup,version:noticeState.revision,...opts})
 assert.ok(!noticeState.error,noticeState.error)
}
await alertStep('add',{mission:'Demo'})
await alertStep('join',alex)
await alertStep('sit')
const firstOpen=noticeState.game.openLobby
assert.equal(firstOpen.by,'Sam')
await alertStep('leave')
assert.ok(!noticeState.game.openLobby)
await alertStep('sit')
assert.notEqual(firstOpen.id,noticeState.game.openLobby.id)
assert.ok((await call('sit',{...alertGroup,...alex,version:noticeState.revision,openingId:firstOpen.id})).error)
const secondOpen=noticeState.game.openLobby.id
await alertStep('sit',{...alex,openingId:secondOpen})
assert.equal(noticeState.game.openLobby.id,secondOpen)
await alertStep('start')
assert.ok(!noticeState.game.openLobby)
console.log('Lobby notification lifecycle and stale invites passed')
const flowClub={code:'simplegame',title:'Simple',hostKey:'a private phrase'}
let flow=await call('create',flowClub)
async function flowStep(action,opts={},reject=false){
 tick()
 const data=await call(action,{...flowClub,version:flow.revision,...opts})
 if(reject){assert.ok(data.error,action);return}
 assert.ok(!data.error,data.error)
 flow=data
}
await flowStep('join',alex)
await flowStep('add',{mission:'Demo'})
await flowStep('newGame',alex,true)
await flowStep('newGame')
assert.ok(flow.lobby.joined&&!flow.lobby.started&&flow.game.openLobby)
await flowStep('newGame',{},true)
await flowStep('leave')
assert.ok(flow.game.openLobby)
await flowStep('sit',alex)
await flowStep('cancelGame',alex,true)
await flowStep('cancelGame')
assert.equal(flow.archives.length,0)
assert.ok(!flow.game.openLobby&&!flow.lobby.players.length)
await flowStep('newGame')
await flowStep('sit',alex)
await flowStep('start')
await flowStep('draw',{mode:1})
await flowStep('answer',{completed:[true,false]})
await flowStep('cancelGame')
assert.equal(flow.archives[0].ended,false)
assert.equal(flow.archives[0].board[0].points,1)
assert.equal(flow.totals.counts.games,0)
await flowStep('newGame')
await flowStep('sit',alex)
await flowStep('start')
await flowStep('end')
await flowStep('cancelGame',{},true)
await flowStep('newGame')
assert.equal(flow.totals.counts.games,1)
assert.equal(flow.archives.length,2)
assert.ok(flow.game.openLobby&&flow.lobby.joined&&!flow.lobby.started)
console.log('New game, lobby, cancellation, finished games and reopening passed')
const homeResponse=await worker.fetch(new Request('https://lads-holiday-wheel.live/'),{DB})
const homepage=await homeResponse.text()
const headMarkup=homepage.split('</head>')[0]
assert.match(headMarkup,/name="google-site-verification"/)
assert.match(headMarkup,/name="description"/)
assert.match(headMarkup,/rel="icon" href="\/favicon.svg"/)
assert.match(headMarkup,/rel="canonical" href="https:\/\/lads-holiday-wheel.live\/"/)
const markup=JSON.parse(headMarkup.split('<script type="application/ld+json">')[1].split('</script>')[0])
assert.equal(markup['@graph'][0].name,'Stitch Up')
const logo=await worker.fetch(new Request(markup['@graph'][1].logo),{DB})
assert.equal(logo.headers.get('Content-Type'),'image/svg+xml')
assert.match(await logo.text(),/width="192" height="192"/)
console.log('Public homepage metadata, Google verification and logo passed')
const publicGet=path=>worker.fetch(new Request('https://lads-holiday-wheel.live'+path),{DB})
assert.match(await (await publicGet('/robots.txt')).text(),/Sitemap: https:\/\/lads-holiday-wheel.live\/sitemap.xml/)
const xml=await (await publicGet('/sitemap.xml')).text()
assert.equal(xml.match(/<loc>/g).length,34)
const directory=await (await publicGet('/holiday-activity-picker')).text()
for(const [,link] of [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].slice(4)){
 const route=new URL(link).pathname
 assert.ok(directory.includes('href="'+route+'"'))
 const page=await (await publicGet(route)).text()
 assert.ok(page.includes('rel="canonical" href="'+link+'"'))
 assert.equal(page.match(/<li>/g).length,48)
 assert.ok(page.includes('/#setup-trip?'))
 const controls={}
 const element=()=>({value:'0',style:{},add(){},append(){}})
 new Function('document','Option','matchMedia','setTimeout','Math',page.split('<script>')[1].split('</script>')[0])({getElementById:id=>controls[id]??=element(),createElement:element},function(){},()=>({matches:true}),fn=>fn(),{floor:Math.floor,random:()=>0.999})
 for(let i=0;i<4;i++){
 controls.kind.value=String(i)
 controls.kind.onchange()
 assert.equal(controls.together.hidden,true)
 assert.equal(page.match(/id="setupLink"/g).length,1)
 controls.pick.onclick()
 assert.equal(controls.together.hidden,false)
 assert.ok(controls.result.textContent)
 assert.ok(controls.map.href.includes('google.com/maps'))
 assert.equal(controls.disc.style.transform,'rotate(1470deg)')
 }
}
for(const route of ['/6th-year-holidays','/challenge-wheel','/holiday-activity-picker']){
 const url='https://lads-holiday-wheel.live'+route
 assert.ok(xml.includes('<loc>'+url+'</loc>'))
 assert.ok(homepage.includes('href="'+route+'"'))
 const page=await (await publicGet(route)).text()
 assert.ok(page.includes('rel="canonical" href="'+url+'"'))
 assert.ok(page.includes('href="/#setup-'))
 if(route.endsWith('picker')){
 const script=page.split('<script>')[1].split('</script>')[0]
 const controls={}
 new Function('document','Option',script)({getElementById:id=>controls[id]??={value:id==='city'?'Albufeira':'0',add(){}}},function(){})
 controls.pick.onclick()
 assert.ok(controls.result.textContent)
 }
}
console.log('Public guides, links, sitemap and destination preview passed')
const tagged={code:'tags001',title:'Filter tests'},copied={code:'tags002',title:'Copies'}
await call('create',tagged);await call('create',copied)
for(const kind of ['challenge','punishment']){
 const mission='Filter test '+kind
 const filters={place:'Albufeira',players:6,format:'Teams',duration:'Under 5 minutes',cost:'Free',setting:'Outdoors'}
 const payload={kind,mission,challengeType:'individual',filters}
 const added=await call('add',{...tagged,...payload,shared:true})
 assert.ok(!added.error,added.error)
 const item=(await call('feed',{kind})).find(x=>x.mission===mission)
 assert.deepEqual(item.filters,filters)
 const imported=await call('import',{...copied,kind,...item})
 assert.ok(!imported.error,imported.error)
 const row=kind==='challenge'?imported.rows[0]:imported.game.posts[0]
 assert.deepEqual(row.filters,filters)
 const edited=await call(kind==='challenge'?'editChallenge':'editPunishment',{...copied,...payload,version:imported.revision,filters:{players:4},entryId:row.id||mission,challengeType:'everyone'})
 assert.ok(!edited.error,edited.error)
 assert.deepEqual((kind==='challenge'?edited.rows[0]:edited.game.posts[0]).filters,{players:4})
}
console.log('Filters on shared, imported and edited entries passed')
{
 const club={seat:'one-test-browser-1234567',code:'priority10',title:'Priority',hostKey:'the priority pass'}
 const member={code:club.code,name:'Ben',seat:'different-seat-example'}
 const outside={code:'outside55',title:'Other'}
 await call('create',club);await call('join',member);await call('create',outside)
 const added=await call('add',{...club,mission:'Red',shared:true})
 const state=await call('add',{...club,mission:'Green',shared:true,filters:{players:2}})
 assert.deepEqual((await call('today',club)).secrets,[])
 let round=await call('newGame',{...club,version:state.revision})
 const step=async(action,who=club)=>{
 round=await call(action,{...who,version:round.revision})
 assert.ok(!round.error,round.error)
 }
 await step('sit',member)
 await step('start')
 const daily=await call('today',club)
 const objects=new Map()
 const BUCKET={put:(id,bytes)=>{assert.ok(bytes instanceof Uint8Array);objects.set(id,bytes)},get:id=>({body:objects.get(id)}),delete:id=>objects.delete(id)}
 async function proofCall(action,opts,file){
 const payload=JSON.stringify({...opts,action,name:opts.name||'Sam'})
 const body=new FormData()
 body.append('data',payload)
 if(file)body.append('file',file)
 const res=await worker.fetch(new Request('https://test/api/club',{method:'POST',headers:file?{Origin:'https://test','Content-Length':String(file.size+1024)}:{'Content-Type':'application/json'},body:file?body:payload}),{DB,BUCKET})
 return res.headers.get('Content-Type').includes('json')?res.json():res
 }
 const mark=(number=daily.number,slot=0)=>proofCall('claimSecret',{...club,version:round.revision,options:{number,slot}})
 const submit=async number=>{
 const result=await proofCall('uploadProof',{...club,mission:'Game '+number+' · Secret mission 1'},new Blob([new Uint8Array([255,216,255,1])]))
 assert.ok(result.proof,result.error)
 return result.proof
 }
 assert.equal(daily.secrets.length,3)
 assert.equal(new Set(daily.secrets.map(m=>m.text)).size,3)
 assert.ok((await mark()).error)
 const firstProof=await submit(daily.number)
 assert.equal((await call('today',club)).secrets[0].upload,firstProof)
 assert.deepEqual((await call('proofList',member)).entries,[])
 const view=()=>proofCall('readProof',{...member,entryId:firstProof})
 assert.ok((await view()).error)
 assert.ok((await mark()).error)
 assert.equal(round.game.scores[0]?.points||0,0)
 assert.equal((await call('today',member)).daily,daily.daily)
 assert.deepEqual((await call('today',{...club,seat:member.seat})).secrets,[])
 const done=await call('complete',{...club,options:{day:daily.day},kind:'daily'})
 assert.equal(done.done[0].owner,'Sam')
 clock+=86400000
 assert.notEqual((await call('today',club)).day,daily.day)
 assert.notEqual((await call('today',club)).daily,daily.daily)
 const tomorrow=await call('today',club)
 assert.deepEqual(tomorrow.secrets.map(m=>m.text),daily.secrets.map(m=>m.text))
 assert.equal(tomorrow.secrets[0].upload,firstProof)
 await step('end')
 assert.ok(!round.game.ended&&round.game.jury.hidden)
 assert.ok((await view()).error)
 tick()
 assert.equal((await view()).headers.get('Content-Type'),'image/jpeg')
 assert.ok((await call('secretVote',{...club,entryId:firstProof,mode:1,version:round.revision})).error)
 await step('secretVote',{...member,entryId:firstProof,mode:-1})
 assert.ok(round.game.ended)
 assert.equal(round.game.final[0].points,0)
 assert.ok((await view()).error)
 await proofCall('deleteProof',{...club,entryId:firstProof})
 assert.deepEqual((await call('today',club)).secrets,[])
 await step('newGame')
 await step('settings',{...club,options:{...round.game.rules,secretCount:5,secretPoints:4,target:4,auto:true}})
 await step('sit',member);await step('start')
 const next=await call('today',club)
 assert.equal(next.secrets.length,5)
 assert.ok((await mark()).error)

 const secondProof=await submit(next.number)
 await step('draw',{...club,mode:1})
 tick()
 const movie=await proofCall('uploadProof',{...member,mission:'Round proof',options:{roundId:round.game.round.proofKey}},new Blob([new Uint8Array([26,69,223,163,1])]))
 assert.ok(movie.proof,movie.error)
 round=await call('sync',club)
 const watch=entryId=>proofCall('readProof',{...club,entryId})
 assert.equal(round.game.round.clips[0].owner,'Ben')
 assert.equal(round.game.round.clips[0].media,'video/webm')
 assert.ok(!round.game.round.clips[0].id)
 assert.deepEqual((await call('proofList',club)).entries,[])
 assert.ok((await watch(movie.proof)).error)
 await step('answer',{...club,completed:[false,false]})
 assert.ok(round.game.jury.normal)
 assert.equal(round.game.jury.items.length,1)
 assert.equal((await watch(movie.proof)).headers.get('Content-Type'),'video/webm')
 assert.ok((await watch(secondProof)).error)
 assert.ok((await call('draw',{...member,mode:1,version:round.revision})).error)
 clock=round.game.jury.items[0].voteAt
 round=await proofCall('roundVote',{...club,entryId:movie.proof,mode:1,version:round.revision})
 assert.ok(!round.error,round.error)
 assert.ok(!round.game.jury&&round.game.started)
 assert.equal(round.game.scores.find(r=>r.name==='Ben').points,1)
 assert.ok((await watch(movie.proof)).error)
 assert.ok((await watch(secondProof)).error)
 await step('end')
 tick()
 await step('secretVote',{...member,entryId:secondProof,mode:1})
 assert.ok((await call('secretVote',{...member,entryId:secondProof,mode:1,version:round.revision})).error)
 assert.ok(round.game.ended)
 assert.equal(round.game.final[0].points,4)
 for(const entryId of [firstProof,secondProof])await proofCall('deleteProof',{...club,entryId})
 const ids=state.rows.map(r=>r.id)
 assert.ok((await call('publishPack',{...member,title:'Bad',options:{ids}})).error)
 const pack=await call('publishPack',{...club,options:{ids}})
 assert.ok(pack.pack)
 assert.equal((await call('packs',club))[0].owned,true)
 assert.equal((await call('importPack',{...outside,entryId:pack.pack})).added,2)
 assert.equal((await call('importPack',{...outside,entryId:pack.pack})).added,0)
 assert.equal((await call('sync',outside)).rows[1].shared,0)
 assert.ok((await call('removePack',{...outside,entryId:pack.pack})).error)
 assert.ok((await call('removePack',{...club,entryId:pack.pack})).ok)
 const rating={...member,mission:'Green',filters:{players:2},kind:'challenge'}
 for(const mode of [1,-1,0]){
 assert.ok((await call('rate',{...rating,mode})).ok)
 assert.equal((await call('rankedFeed',rating)).find(r=>r.mission==='Green').score,mode)
 }
 const upload=await proofCall('uploadProof',{...club,mission:'Green'},new Blob([new Uint8Array([255,216,255,1])]))
 assert.ok(upload.proof,upload.error)
 const entryId=upload.proof
 assert.ok((await proofCall('readProof',{...outside,entryId})).error)
 assert.equal((await proofCall('readProof',{...member,entryId})).headers.get('Content-Type'),'image/jpeg')
 assert.ok((await call('voteProof',{...club,entryId,mode:1})).error)
 await call('voteProof',{...member,entryId,mode:1})
 assert.equal((await call('proofList',club)).entries[0].yes,1)
 await proofCall('deleteProof',{...club,entryId})
 assert.equal(objects.size,0)
 const clip=new Uint8Array(40*1024*1024)
 clip.set([26,69,223,163]);clip[clip.length-1]=91
 const saved=await proofCall('uploadProof',{...club,mission:'Limit test'},new Blob([clip]))
 assert.ok(saved.proof,saved.error)
 const replay=await proofCall('readProof',{...member,entryId:saved.proof})
 assert.deepEqual(new Uint8Array(await replay.arrayBuffer()),clip)
 await proofCall('deleteProof',{...club,entryId:saved.proof})
 assert.match((await proofCall('uploadProof',{...club,mission:'Oversize'},new Blob([clip,'!']))).error,/40 MB/)
 assert.equal(objects.size,0)
 console.log('40 MB upload and replay, oversized rejection passed')
 console.log('Daily and private missions, packs, voting and proof isolation passed')
}
{
 const manifest=await (await publicGet('/app.webmanifest')).json()
 assert.equal(manifest.display,'standalone')
 for(const icon of manifest.icons)assert.equal((await publicGet(icon.src)).headers.get('Content-Type'),'image/png')
 assert.ok((await (await publicGet('/qr.js')).text()).includes('createSvgTag'))
 new Function(await (await publicGet('/sw.js')).text())
 const admin={code:'timer123',title:'Clock',hostKey:'clock host pass'}
 const pal={code:admin.code,seat:'test-clock-other-device',name:'Alex'}
 let g=await call('create',{...admin,trip:{starts:'2030-07-01'}})
 assert.equal(g.trip.starts,'2030-07-01')
 async function act(action,opts={},as=admin){
 tick()
 const data=await call(action,{...as,...opts,version:g.revision})
 assert.ok(!data.error,action+' '+data.error)
 g=data
 }
 await act('join',{},pal)
 await act('add',{mission:'Clock test',filters:{seconds:45},shared:true})
 const item=g.rows[0].id
 const configure=options=>act('settings',{options:{...g.game.rules,...options}})
 await configure({preset:'teams',timer:'fixed',seconds:60})
 assert.equal(g.game.teams.length,2)
 await configure({preset:'quick',timer:'suggested',seconds:30,overrides:{}})
 assert.equal(g.game.teams.length,0)
 await act('newGame')
 await act('sit',{},pal)
 await act('start')
 await act('draw',{mode:1})
 assert.equal(g.game.round.deadline,g.game.spin.end+45000)
 const entryId=g.game.spin.id
 const reaction=await call('react',{...pal,entryId,mode:'🔥'})
 assert.equal(reaction.reactions[0].total,1)
 const pulse=await call('pulse',{...admin,entryId,version:g.revision})
 assert.ok(pulse.unchanged)
 assert.equal(pulse.reactions[0].mine,0)
 assert.equal((await call('react',{...pal,entryId,mode:''})).reactions.length,0)
 await act('cancel')
 await configure({overrides:{[item]:17}})
 await act('draw',{mode:1})
 assert.equal(g.game.round.deadline,g.game.spin.end+17000)
 assert.equal(g.rows[0].filters.seconds,45)
 await act('cancel')
 await configure({overrides:{[item]:0}})
 await act('draw',{mode:1})
 assert.ok(!g.game.round.deadline)
 console.log('Install assets, invitations, starts, live reactions, team presets and timers passed')
}
{
 const players=['Odhrán','Ollie','Seb','Eoin','Aodhán','Vincent']
 const files=new Map()
 const BUCKET={put:(id,bytes)=>files.set(id,bytes),get:id=>files.has(id)?{body:files.get(id)}:null,delete:id=>files.delete(id)}
 let state,photo
 const frames={}
 async function send(i,action,options={},fail=false){
 const payload=JSON.stringify({name:players[i],code:'sixplayers',seat:'browser-test-seat-'+i,...(i?{}:{hostKey:'a private host pass'}),action,version:state?.revision,...options})
 const upload=action==='uploadProof'
 const body=new FormData()
 body.append('data',payload)
 body.append('file',new Blob([Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64')]))
 const res=await worker.fetch(new Request('https://test/api/club',{method:'POST',headers:upload?{Origin:'https://test'}:{'Content-Type':'application/json'},body:upload?body:payload}),{DB,BUCKET})
 const value=res.headers.get('Content-Type').includes('json')?await res.json():res
 assert.equal(!!value.error,fail,action+' '+value.error)
 if(value.game)state=value
 return value
 }
 await send(0,'create',{title:'Trip'})
 assert.equal(state.game.rules.when,'end')
 assert.equal(state.game.rules.samePunishment,true)
 for(let i=1;i<6;i++)await send(i,'join')
 for(let i=0;i<15;i++)await send(i%6,'add',{mission:'Challenge '+i})
 await send(0,'newGame')
 await send(0,'settings',{options:{...state.game.rules,tasks:['Tell a joke','Do an impression'],loss:1,count:2,target:15,noRepeats:true}})
 for(let i=1;i<6;i++)await send(i,'sit')
 frames.intro=await send(0,'start')
 await send(0,'draw',{mode:1},true)
 const secrets=[]
 for(let i=0;i<6;i++){
 const daily=await send(i,'today')
 if(!i)frames.today=daily
 assert.equal(new Set(daily.secrets.map(s=>s.text)).size,3)
 await send(i,'ready')
 for(let n=1;n<=3;n++)secrets.push((await send(i,'uploadProof',{mission:'Game '+daily.number+' · Secret mission '+n})).proof)
 }
 assert.ok(!state.game.reading)
 const draws=new Set()
 async function vote(item,pass){
 if(item.voteAt)clock=item.voteAt
 let n=0
 for(let i=0;i<6;i++)if(players[i]!==item.owner)await send(i,state.game.jury.normal?'roundVote':'secretVote',{entryId:item.id,mode:++n<=(pass?3:2)?1:-1})
 }
 for(let t=0;t<15;t++){
 assert.equal(state.lobby.players[0],players[t%6])
 await send(t%6,'draw',{mode:1});tick()
 const r=state.game.round;draws.add(r.item)
 const pass=r.players.map(name=>t>=[1,2,0,6,7,4][players.indexOf(name)])
 const {proof}=await send(t%6,'uploadProof',{mission:'Attempt',options:{roundId:r.proofKey,recap:t===0}})
 if(!t)photo=proof
 await send(0,'sync')
 await send(1,'readProof',{entryId:proof},true)
 await send(0,'answer',{completed:pass})
 await send(0,'readProof',{entryId:secrets[0]},true)
 await vote(state.game.jury.items[0],pass[0])
 await send(1,'readProof',{entryId:proof},true)
 }
 assert.equal(draws.size,15);tick()
 await send(0,'sync')
 assert.equal(state.game.jury.items.length,18)
 for(const item of state.game.jury.items)await vote(item,item.slot<[3,2,1,2,1,3][players.indexOf(item.owner)])
 frames.final=await send(0,'sync')
 assert.deepEqual(state.game.final.map(r=>r.points),[17,16,15,14,11,9])
 assert.equal(state.game.recap.attempts,90)
 assert.equal(state.game.recap.secrets,12)
 assert.equal(state.game.recap.photos.length,1)
 assert.deepEqual(state.game.queue,['Aodhán','Eoin'])
 clock+=14000
 await send(0,'punish',{},true)
 await send(4,'punish')
 assert.equal(state.game.last.who,'Aodhán, Eoin')
 tick()
 await send(0,'newGame')
 assert.equal(state.totals.counts.games,1)
 assert.equal(files.size,1)
 assert.ok((await send(1,'readProof',{entryId:photo})).ok)
 await send(0,'deleteArchive',{archiveId:state.archives[0].id})
 assert.equal(files.size,0)
 console.log('Six players, reading, 15 rounds, 165 votes, recap photo consent and shared punishment passed')
}
{
 const html=fs.readFileSync('index.html','utf8')
 const {destinations,destinationFor}=new Function(html.slice(html.indexOf('const mallorcaFood='),html.indexOf('let outingCity,'))+';return {destinations,destinationFor}')()
 assert.equal(Object.keys(destinations).length,30)
 for(const [name,values] of Object.entries(destinations)){
 assert.equal(destinationFor(name),name)
 assert.equal(values.length,6)
 for(const wheel of values.slice(2)){
 const choices=wheel.split('|')
 assert.equal(choices.length,12)
 assert.equal(new Set(choices.filter(x=>x.trim())).size,12,name)
 }
 }
 console.log('30 destination matches and 120 wheels passed')
}
{
 const page=await (await publicGet('/invite')).text()
 const head=page.split('</head>')[0]
 assert.match(head,/property="og:title" content="Join your group on Stitch Up"/)
 assert.equal(head.match(/property="og:image"/g).length,1)
 assert.match(head,/name="robots" content="noindex"/)
 assert.ok(!xml.includes('/invite'))
 const res=await publicGet('/invite-v1.png')
 assert.equal(res.headers.get('Content-Type'),'image/png')
 const image=Buffer.from(await res.arrayBuffer())
 assert.equal(image.readUInt32BE(16),1200)
 assert.equal(image.readUInt32BE(20),630)
 console.log('Private invitation preview metadata and image passed')
}

{
 const room={code:'audit123',title:'Review',hostKey:'a private phrase'}
 let current=await call('create',room)
 const step=async(action,opts={})=>{
 tick()
 current=await call(action,{...room,version:current.revision,...opts})
 assert.ok(!current.error,current.error)
 }
 await step('add',{mission:'Once only'})
 await step('settings',{options:{...current.game.rules,noRepeats:true,secretCount:0,when:'end',tasks:['Tell a joke']}})
 await setupGame(step)
 await step('join',{name:'Jamie',hostKey:''})
 await step('sit',spinSeat('Jamie'))
 await step('draw',{mode:1})
 await step('cancel')
 assert.deepEqual(current.game.drawn,[])
 await step('draw',{mode:1})
 await step('answer',{completed:[true,true,false]})
 await step('leave',spinSeat('Jamie'))
 await step('end')
 assert.deepEqual(current.game.queue,[])
 assert.equal(current.game.final.length,3)
 const html=fs.readFileSync('index.html','utf8')
 const podium=new Function(html.slice(html.indexOf('function podiumPlaces('),html.indexOf('function openStory('))+';return podiumPlaces')()
 assert.deepEqual(podium(current.game.final),[{value:1,position:0},{value:0,position:2}])
 assert.deepEqual(podium([5,4,4,2].map(points=>({points}))).map(r=>r.position),[0,1])
 console.log('Cancelled spins, departed players and tied podium positions passed')
}
{
 const files=new Map(),BUCKET={put:(id,bytes)=>files.set(id,bytes),get:id=>({body:files.get(id)}),delete:id=>files.delete(id)}
 let g
 async function move(i,action,opts={},reject=false){
 const payload=JSON.stringify({name:['Jo','Sam','Ben','Alex'][i],seat:'test-secret-browser-'+i,code:'contest99',hostKey:i?'':'private host pass',version:g?.revision,action,...opts})
 const upload=action==='uploadProof',form=new FormData()
 form.append('data',payload);form.append('file',new Blob([new Uint8Array([255,216,255,1])]))
 const res=await worker.fetch(new Request('https://test/api/club',{method:'POST',headers:upload?{Origin:'https://test'}:{'Content-Type':'application/json'},body:upload?form:payload}),{DB,BUCKET})
 const value=await res.json()
 assert.equal(!!value.error,reject,action+' '+value.error)
 if(value.game)g=value
 return value
 }
 await move(0,'create',{title:'Contest'})
 for(let i=1;i<4;i++)await move(i,'join')
 await move(0,'add',{mission:'Best photo',filters:{competition:true}})
 const id=g.rows[0].id
 assert.equal(g.rows[0].challengeType,'everyone')
 for(const custom of [0,5,1]){
 await move(0,'newGame')
 if(custom===1)await move(0,'editChallenge',{entryId:id,mission:'Photo',filters:{}})
 await move(0,'settings',{options:{...g.game.rules,secretCount:0,weights:custom===5?{[id]:5}:{},loss:1}})
 assert.equal(g.game.rules.weights[id],custom||3)
 for(let i=1;i<(custom===1?3:4);i++)await move(i,'sit')
 if(custom===5){
 await move(0,'setTeams',{teamCount:2})
 for(let i=0;i<4;i++)await move(i,'chooseTeam',{team:i%2})
 }
 await move(0,'start');await move(0,'draw',{mode:1});tick()
 const submit=(i,reject)=>move(i,'uploadProof',{mission:'Proof',options:{roundId:g.game.round.proofKey}},reject)
 const first=await submit(0)
 if(custom===5)await submit(2,true)
 const second=await submit(1)
 await move(0,'sync')
 await move(0,'answer',{completed:Array(custom===5?2:custom===1?3:4).fill(false)})
 const vote=(i,entryId,mode=1,reject=false)=>move(i,'roundVote',{entryId,mode},reject)
 await vote(1,first.proof,1,true)
 if(custom===1){
 clock=g.game.jury.items[0].voteAt
 await vote(1,first.proof,-1)
 await vote(2,first.proof,1)
 clock=g.game.jury.deadline
 await move(0,'expireVote')
 assert.deepEqual(g.game.scores.map(s=>s.points),[1,1,0])
 }else{
 clock=g.game.jury.deadline
 await vote(0,second.proof)
 await vote(0,first.proof,1,true)
 for(let i=1;i<4;i++)await vote(i,first.proof)
 assert.match(g.game.contestResult,/won/)
 assert.equal(g.game.scores.find(s=>s.name==='Jo').points,custom||3)
 if(custom===5)assert.equal(g.game.scores.find(s=>s.name==='Ben').points,5)
 }
 await move(0,'end')
 }
 console.log('Timed votes, competition scores and team proof passed')
}
{
 const html=fs.readFileSync('index.html','utf8')
 const init=new Function('document','localStorage','globalThis',html.slice(html.indexOf('const fx=(()=>'),html.indexOf('function theme('))+';return fx')
 let count=0,playing=false,setting
 const button={},events={},doc={getElementById:()=>button,addEventListener:(k,f)=>events[k]=f,querySelectorAll:()=>playing?[{paused:false,ended:false}]:[]}
 const parameter={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}
 class AudioContext{
 state='running'
 createGain(){return {gain:parameter,connect(){}}}
 createOscillator(){return {frequency:parameter,connect(){},start(){count++},stop(){}}}
 async close(){}
 }
 const load=()=>init(doc,{getItem:()=>setting,setItem:(k,v)=>setting=v},{AudioContext})
 let sound=load()
 events.click()
 const tick=sound.wheel()
 tick(.2);tick(1);tick(1)
 assert.equal(count,2)
 playing=true;sound.play('clock');playing=false
 assert.equal(count,2)
 button.onclick()
 sound=load();events.click();sound.play('land')
 assert.equal(count,2)
 button.onclick();sound.play('win')
 assert.equal(count,4)
 console.log('Sound timing, muted reload and video suppression passed')
}
