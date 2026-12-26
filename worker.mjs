export default {
 async fetch(req,env){
 const path=new URL(req.url).pathname
 const headers={'Cache-Control':'no-store'}
 if(path==='/'||path==='/index.html')return new Response(HTML,{headers:{...headers,'Content-Type':'text/html;charset=utf-8'}})
 if(path!='/api/challenges'||req.method!=='POST')return new Response(null,{status:404})
 const data=await req.json().catch(()=>null)
 if(!env.CLUB_CODE||data?.pass!==env.CLUB_CODE)return new Response(null,{status:403})
 if('mission' in data){
 const {mission,author}=data
 if(typeof mission!=='string'||!mission.trim()||mission.length>200||!['Odhrán','Ollie','Seb','Eoin','Aodhán','Vincent'].includes(author))return new Response(null,{status:400})
 await env.DB.prepare('INSERT INTO challenges(author,mission) VALUES(?,?)').bind(author,mission.trim()).run()
 return Response.json(true,{headers})
 }
 return Response.json((await env.DB.prepare('SELECT author,mission FROM challenges ORDER BY id').all()).results,{headers})
 }}
