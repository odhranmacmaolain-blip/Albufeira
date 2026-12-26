const clean=(v,n)=>typeof v==='string'&&v.trim().length<=n?v.trim().normalize('NFC'):''
export default {async fetch(req,{DB}){
 const path=new URL(req.url).pathname
 const headers={'Cache-Control':'no-store'}
 if(path==='/'||path==='/index.html')return new Response(HTML,{headers:{...headers,'Content-Type':'text/html;charset=utf-8'}})
 const reply=(v,status=200)=>Response.json(v,{status,headers})
 const fail=error=>reply({error},400)
 if(path!='/api/club'||req.method!=='POST'||!req.headers.get('Content-Type')?.startsWith('application/json'))return reply({},404)
 const {trip={},hostKey,action,code,name,title,mission,shared}=await req.json().catch(()=>null)||{}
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
 return reply({isHost,issued,trip:info?{destination:info.destination,timing:info.timing,scene:info.scene}:{},title:club.title,user,names:people.map(p=>p.label),rows:(await q('SELECT mission,author,shared FROM missions WHERE club=? ORDER BY id',key).all()).results})
}}
