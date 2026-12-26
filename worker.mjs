const clean=(v,n)=>typeof v==='string'&&v.trim().length<=n?v.trim().normalize('NFC'):''
export default {async fetch(req,{DB}){
 const path=new URL(req.url).pathname
 const headers={'Cache-Control':'no-store'}
 if(path==='/'||path==='/index.html')return new Response(HTML,{headers:{...headers,'Content-Type':'text/html;charset=utf-8'}})
 const reply=(v,status=200)=>Response.json(v,{status,headers})
 const fail=error=>reply({error},400)
 if(path!='/api/club'||req.method!=='POST'||!req.headers.get('Content-Type')?.startsWith('application/json'))return reply({},404)
 const {version,mode,completed,options,trip={},hostKey,action,code,name,title,mission,shared}=await req.json().catch(()=>null)||{}
 const q=(sql,...args)=>DB.prepare(sql).bind(...args)
 if(action==='feed')return reply((await DB.prepare('SELECT mission FROM missions WHERE shared=1 GROUP BY mission ORDER BY max(id) DESC').all()).results)
 if(typeof code!=='string'||!/^[a-zA-Z0-9_-]{6,40}$/.test(code))return fail('Use 6–40 letters, numbers, underscores or hyphens for the code.')
 const digest=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,'0')).join('')
 const key=await digest(code)
 let issued
 const fields=()=>[clean(trip?.destination,42),clean(trip?.timing,38),['beach','sunset','city','peaks'].includes(trip?.scene)?trip.scene:'beach']
 const label=clean(name,26),nick=label.toLowerCase()
 if(!label)return fail('Enter your name.')
 const member=q('INSERT OR IGNORE INTO members(club,nick,label) VALUES(?,?,?)',key,nick,label)
 if(action==='create'){
 const group=clean(title,50)
 if(!group)return fail('Enter a group name.')
 issued=crypto.randomUUID().replaceAll('-','').slice(0,20)
 const proof=await digest(issued)
 try{await DB.batch([q('INSERT INTO clubs(key,title) VALUES(?,?)',key,group),member,q('INSERT INTO trips(club,host,proof,destination,timing,scene) VALUES(?,?,?,?,?,?)',key,nick,proof,...fields())])}
 catch(e){if(/unique/i.test(e.message))return fail('Code taken. Choose a different one.');throw e}
 }
 const club=await q('SELECT title FROM clubs WHERE key=?',key).first()
 if(!club)return fail('No group found. Check the code, including capitals.')
 const info=await q('SELECT * FROM trips WHERE club=?',key).first()
 const isHost=!!issued||!!(info&&info.host===nick&&typeof hostKey==='string'&&hostKey.length===20&&info.proof===await digest(hostKey))
 if(action==='join'&&hostKey&&!isHost)return fail('Check your host key and original name, or leave the key blank to join as a member.')
 if(action==='editTrip'){
 if(!isHost)return fail('Only the host can edit the trip.')
 const group=clean(title,50)
 if(!group)return fail('Enter a group name.')
 const values=fields()
 await DB.batch([q('UPDATE clubs SET title=? WHERE key=?',group,key),q('UPDATE trips SET destination=?,timing=?,scene=? WHERE club=?',...values,key)])
 club.title=group
 ;[info.destination,info.timing,info.scene]=values
 }
 if(action==='join')await member.run()
 const people=(await q('SELECT label,nick FROM members WHERE club=? ORDER BY rowid',key).all()).results
 const user=people.find(p=>p.nick===nick)?.label
 if(!user)return fail('Join the group first.')
 if(action==='invite'){
 const other=clean(title,26)
 if(!other)return fail('Enter a name.')
 if(!(await q('INSERT OR IGNORE INTO members(club,nick,label) VALUES(?,?,?)',key,other.toLowerCase(),other).run()).meta.changes)return fail('Already in the group.')
 people.push({label:other})
 }
 if(action==='add'||action==='import'){
 const text=clean(mission,200)
 if(!text)return fail('Enter a challenge of up to 200 characters.')
 if(action==='import'&&!await q('SELECT id FROM missions WHERE shared=1 AND mission=?',text).first())return fail('That challenge is unavailable.')
 if(!(await q('INSERT OR IGNORE INTO missions(club,author,mission,shared) VALUES(?,?,?,?)',key,user,text,Number(action==='add'&&shared===true)).run()).meta.changes)return fail('Already on your wheel.')
 }
 const rows=(await q('SELECT id,mission,author,shared FROM missions WHERE club=? ORDER BY id',key).all()).results
 const names=people.map(p=>p.label)
 const saved=await q('SELECT revision,state FROM games WHERE club=?',key).first()
 let revision=saved?.revision||0
 const defaults={target:10,auto:true,when:'fail',count:1,loss:0,weights:{},tasks:['Do a robot dance','Speak in rhyme for one turn','Give a 20-second weather report','Do your best celebrity impression','Narrate the next spin like a commentator','Pose like a statue for 15 seconds']}
 const game=saved?JSON.parse(saved.state):{rules:defaults,scores:[],round:{},queue:[],history:[],ended:false}
 const pick=arr=>arr[Math.floor(Math.random()*arr.length)]
 const score=n=>game.scores.find(s=>s.name===n)?.points||0
 const event=text=>{game.history.unshift(text);game.history.length=Math.min(12,game.history.length)}
 function finish(){
 game.ended=true
 game.final=names.map(name=>({name,points:score(name)})).sort((a,b)=>b.points-a.points)
 const top=game.final[0].points
 if(['end','both'].includes(game.rules.when)){
 const losers=game.final.filter(s=>s.points<top)
 while(losers.length&&game.queue.length<game.rules.count){
 const next=pick(losers.filter(s=>s.points===losers.at(-1).points))
 game.queue.push(next.name);losers.splice(losers.indexOf(next),1)
 }
 }
 game.round={}
 }
 if(['settings','draw','answer','end','punish','skip','restart','cancel'].includes(action)){
 if(['settings','end','restart','cancel'].includes(action)&&!isHost)return fail('Only the host can do this.')
 if(version!==revision)return fail('The game changed. Refresh and try again.')
 const r=game.round
 if(game.queue.length&&!['punish','skip'].includes(action))return fail('Finish or skip the punishment first.')
 if(game.ended&&!['restart','punish','skip'].includes(action))return fail('Game over.')
 if(action==='settings'){
 const {target,auto,when,count,loss,weights,tasks}=options||{}
 const valid=(n,max)=>Number.isInteger(n)&&n>=1&&n<=max
 if(!valid(target,9999)||typeof auto!=='boolean'||!['fail','end','both','off'].includes(when)||!valid(count,100)||![0,1].includes(loss)||!Array.isArray(tasks)||!tasks.length||tasks.length>30||!tasks.every(t=>clean(t,120)))return fail('Check settings. Use 1–30 punishments of up to 120 characters each.')
 const values={}
 for(const row of rows){
 const v=weights?.[row.id]??game.rules.weights[row.id]??1
 if(!valid(v,100))return fail('Choose 1–100 points for each challenge.')
 values[row.id]=v
 }
 if(auto&&names.some(n=>score(n)>=target))return fail('Choose a target above the leading score or end the game manually.')
 game.rules={target,auto,when,count,loss,weights:values,tasks:tasks.map(t=>t.trim())}
 }
 if(action==='draw'){
 if(![0,1,2].includes(mode)||r.player&&r.item||mode===2&&(r.player||r.item)||mode===0&&r.player||mode===1&&r.item)return fail('Finish the current draw first.')
 if(mode!==0&&!rows.length)return fail('Add a challenge first.')
 if(mode!==1)r.player=pick(names)
 if(mode!==0)r.item=pick(rows).id
 }
 if(action==='cancel')game.round={}
 if(action==='answer'){
 if(!r.player||!r.item||typeof completed!=='boolean')return fail('Draw a player and challenge first.')
 let s=game.scores.find(s=>s.name===r.player)
 if(!s){s={name:r.player,points:0};game.scores.push(s)}
 const delta=completed?(game.rules.weights[r.item]||1):-Math.min(s.points,game.rules.loss)
 s.points+=delta
 event(r.player+' · '+(completed?'Completed +':'Failed ')+delta+' · '+rows.find(x=>x.id===r.item).mission)
 if(!completed&&['fail','both'].includes(game.rules.when))game.queue.push(r.player)
 game.round={}
 if(game.rules.auto&&s.points>=game.rules.target)finish()
 }
 if(action==='end')finish()
 if(action==='restart'){
 if(!game.ended)return fail('End this game first.')
 Object.assign(game,{scores:[],history:[],ended:false,final:null,round:{},queue:[]})
 }
 if(['punish','skip'].includes(action)){
 if(!game.queue.length)return fail('No punishment due.')
 const who=game.queue.shift()
 if(action==='punish'){game.last={who,index:Math.floor(Math.random()*game.rules.tasks.length)};event(who+' · '+game.rules.tasks[game.last.index])}
 else event(who+' · Skipped punishment')
 }
 const state=JSON.stringify(game)
 const write=saved?q('UPDATE games SET state=?,revision=revision+1 WHERE club=? AND revision=?',state,key,revision):q('INSERT OR IGNORE INTO games(club,revision,state) VALUES(?,1,?)',key,state)
 if(!(await write.run()).meta.changes)return fail('The game changed. Refresh and try again.')
 revision++
 }
 return reply({game,revision,rows,names,isHost,issued,trip:info?{destination:info.destination,timing:info.timing,scene:info.scene}:{},title:club.title,user})
}}
