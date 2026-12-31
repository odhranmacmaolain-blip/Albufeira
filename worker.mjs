function leaderboards(names,game,archives,now){
 const calendar=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Dublin',year:'numeric',month:'2-digit',day:'2-digit'})
 function dayStamp(time){
 const [day,month,year]=calendar.format(time).split('/').map(Number)
 return Date.UTC(year,month-1,day)
 }
 const today=dayStamp(now),date=new Date(today)
 const monday=today-((date.getUTCDay()+6)%7)*86400000
 const january=Date.UTC(date.getUTCFullYear(),0,1)
 const totals=new Map(names.map(name=>[name,{name,games:0,wins:0,points:0,week:0,year:0}]))
 const counts={games:0,week:0,year:0}
 const finished=archives.filter(a=>a.ended)
 if(game.ended)finished.unshift({number:game.number||1,board:game.final,finishedAt:game.finishedAt})
 const seen=new Set()
 for(const match of finished){
 if(seen.has(match.number)||!match.board?.length)continue
 seen.add(match.number)
 const when=match.finishedAt||match.date
 const day=when?dayStamp(when):null
 const week=day!==null&&day>=monday&&day<=today
 const year=day!==null&&day>=january&&day<=today
 counts.games++
 if(week)counts.week++
 if(year)counts.year++
 const high=match.board.reduce((best,row)=>Math.max(best,row.points),0)
 for(const row of match.board){
 const member=totals.get(row.name)
 if(!member)continue
 member.games++
 if(row.points===high)member.wins++
 member.points+=row.points
 if(week)member.week+=row.points
 if(year)member.year+=row.points
 }
 }
 return {members:[...totals.values()],counts}
}
const privateTask=/^Game (\d+) · Secret mission (\d+)$/
const secretCaption=(number,slot)=>'Game '+number+' · Secret mission '+(slot+1)
const clean=(v,n)=>typeof v==='string'&&v.trim().length<=n?v.trim().normalize('NFC'):''
const siteRoot='https://lads-holiday-wheel.live'
const guides={
 '/6th-year-holidays':{
 title:'6th Year Holiday Games After the Leaving Cert',label:'6th year holiday games',purpose:'holiday',
 description:'Plan a week of challenges with your mates after the Leaving Cert. Set up teams, share a live wheel and track scores from the first day to the last.',
 heading:'One leaderboard for your 6th year holiday',
 intro:'Six mates, seven days and a group chat full of half-made plans. Here’s how to run a holiday competition without spending the week keeping score.',
 body:`<h2>Before the last exam</h2><p>Create a group, choose <b>6th year holiday</b> and add your destination. Send the invite link in the group chat. Each friend enters their own name and adds two challenges. With six people, that gives you twelve rounds before anyone has to come up with another idea.</p>
 <h2>On day one</h2><p>Open a new game and wait for everyone to join the lobby. For six friends, try three teams of two in <b>Everyone</b> mode. Each spin gives all three pairs the same task. Turn off repeats if you want to get through the whole wheel.</p>
 <h2>For the rest of the week</h2><p>Play two rounds a day for six days. For a single leaderboard, keep the same game open and set the target above the points available. If each round is worth one point, a target of 13 leaves the host in control of when to finish.</p>
 <p>Prefer a fresh start each day? Use <b>End game</b> after the last round. Compare finished games under Scores using Total Wins or Total Points. Unfinished games don’t count.</p>
 <h2>What if nobody can agree on a plan?</h2><p>Try the <a href="/holiday-activity-picker">holiday activity picker</a> for Albufeira, Zante and 28 more destinations. Inside a group, everyone can see the latest pick without spending a turn.</p>`
 },
 '/challenge-wheel':{
 title:'Challenge Wheel and Forfeit Game for Friends',label:'Challenge and forfeit wheels',purpose:'night',
 description:'Make a custom challenge wheel for a party or game night. Spin together on separate phones, pick teams, set points and add optional forfeits.',
 heading:'How to play a live challenge wheel with friends',
 intro:'One person hosts. Everyone joins from a link and sees the wheel spin on their own phone. You can play in the same room or from different places.',
 body:`<h2>Which game mode fits your group?</h2><p><b>Everyone</b> is the quickest way to get a big group involved. One wheel picks the task. Everyone attempts it, either solo or in teams. The host or spinner records the results.</p>
 <p><b>Individual</b> puts one person in the spotlight. The first wheel picks a player and the second picks their challenge. The player who presses Spin can be different from the one who gets picked.</p>
 <h2>Set up a quick game night</h2><ol><li>Create a group, share the invite and ask each person to add a challenge under Wheels. Choose <b>Both</b> if you want to use it in either mode.</li><li>For a short game, make each success worth one point and set the target to three. Leave repeats on if your wheel is small.</li><li>Open a new game. Once at least two people join the lobby and a challenge is available, the host can start. Take turns spinning.</li></ol>
 <h2>How does the forfeit wheel work?</h2><p>Agree on forfeits before you start. Add them separately under Wheels, then use Game settings to decide whether to spin after a failed challenge or at the end. You can also play for points alone.</p>
 <h2>Can we keep our entries private?</h2><p>Untick the Community box before submitting each challenge or forfeit. Keep the invite link in your group chat because it contains your join code.</p>`
 },
 '/holiday-activity-picker':{
 title:'Holiday Activity Picker for Albufeira, Zante and More',label:'Holiday activity picker',purpose:'trip',
 description:'Choose a destination and randomly pick a beach, local dish, activity or sight. Try 30 holiday destinations with no sign-in.',
 heading:'What should we do today?',
 intro:'Choose a holiday destination and a category for a random pick. Try it here without signing in.',
 body:`<div id="picker" hidden><label>Destination<select id="city"></select></label><label>Category<select id="kind"></select></label><button id="pick">Pick a plan</button><output aria-live="polite" id="result"></output></div>
 <h2>Where can we use it?</h2><p>Choose Albufeira in Portugal, Ayia Napa in Cyprus, Hvar in Croatia, Zante, Malia or Hersonissos in Greece, or Santa Ponsa, Magaluf, Ibiza or Tenerife in Spain. Also available in Lagos, Faro, Cascais, Barcelona, Málaga, Alicante, Valencia, Nice, Split and Dubrovnik. You can also pick Benidorm, Salou, Lloret de Mar, Marbella, Lanzarote, Gran Canaria, Corfu, Rhodes, Paphos or Malta.</p>
 <h2>Four ways to narrow it down</h2><p>Choose <b>Beaches &amp; waterfront</b> for a day by the water, <b>Activities</b> for quick group games and excursions, <b>Sights</b> for a place to explore or <b>Local food</b> for a dish to look for. Each category has twelve picks per destination.</p><p>Picks cover the surrounding area. Check travel time, availability and opening hours before setting off.</p>
 <h2>Want the whole group to see the pick?</h2><p>Set your destination when you create a group. Open Wheels and choose your destination tab. Spins there are shared with your friends and don’t affect game scores.</p>`
 }
}
const soundScript=HTML.slice(HTML.indexOf('const fx=(()=>'),HTML.indexOf('function theme('))
const pickerScript=HTML.slice(HTML.indexOf('const mallorcaFood='),HTML.indexOf('function destinationFor('))+`
const get=id=>document.getElementById(id)
const city=get('city'),kind=get('kind'),result=get('result')
Object.keys(destinations).forEach(name=>city.add(new Option(name,name)))
outingTypes.forEach((name,i)=>kind.add(new Option(name,i)))
city.onchange=kind.onchange=()=>result.textContent=''
get('pick').onclick=()=>{
 fx.play('land')
 const items=destinations[city.value][2+Number(kind.value)].split('|')
 result.textContent=items[Math.floor(Math.random()*items.length)]
 get('pick').textContent='Pick again'
}
const applyCity=()=>document.getElementById('setupLink').href='/#setup-trip?'+encodeURIComponent(city.value)
city.onchange=()=>{result.textContent='';applyCity()}
applyCity()
get('picker').hidden=false
`
const missions={
 Albufeira:'From Pau da Bandeira, frame a postcard with the beach, white houses and a splash of blue. Give everyone the same three colours to find in the old town.',
 Zante:'On a walk through Zakynthos Town, find a bell tower, a stone arch and a boat name. Turn the three clues into a film title.',
 'Ayia Napa':'Pick a sculpture at the Sculpture Park and recreate its silhouette with your team. Let the other team find the original.',
 Malia:'Design a three-stop photo trail between the old village and the coast using a bright door, a flower and a sea view.',
 Hersonissos:'At the harbour, choose three colours from a fishing boat. Give the other team ten minutes to match them in shop signs.',
 'Santa Ponsa':'Draw the curve of the bay from memory. Compare the sketches from the promenade and vote on the closest match.',
 Magaluf:'Make a travel poster using a view of the island offshore. Each team gets a six-word headline and one photo.',
 Ibiza:'Find three different shapes in the walls of Dalt Vila and turn them into a photo alphabet.',
 Tenerife:'Frame a volcanic rock, a palm and an ocean view in a three-photo story about the south coast.',
 Hvar:'Find a detail on a building in St Stephen’s Square and photograph it close up. Swap screens and race to identify the building.',
 Lagos:'At Ponta da Piedade, give a rock formation a nickname from the marked viewpoint. See who can match the nickname to the right photo.',
 Faro:'Use the arches and tiles of the old town to build a photo puzzle. Give your friends one clue per image.',
 Cascais:'Make a silent ten-second weather report on the seafront using only the waves and flags as clues.',
 Barcelona:'Find a mosaic pattern and rebuild its colours using things the group is carrying. Take a side-by-side photo.',
 'Málaga':'Choose a colour from a Soho mural and find the same shade in three details on the way towards the harbour.',
 Alicante:'Use the waves of the Explanada paving as the background for a trick-perspective group photo.',
 Valencia:'Photograph a reflection at the City of Arts and Sciences. Flip the photo and see who can tell which way is up.',
 Nice:'Find three shades of blue on the Promenade des Anglais. Let the group name each one like a paint sample.',
 Split:'Find a stone carving in Diocletian’s Palace. Draw it in 30 seconds and have the others hunt for the original.',
 Dubrovnik:'Create a miniature film trailer on Stradun. Use a doorway, a clock and footsteps as your three shots.',
 Benidorm:'Sketch the skyline from the promenade in one continuous line, then match the drawings to the viewpoints.',
 Salou:'Use the palms along Passeig Jaume I to frame a symmetrical album cover with your whole group.',
 'Lloret de Mar':'Photograph three colours on the church of Sant Romà and match them to details near the beach.',
 Marbella:'Find an orange, a flower and a tiled sign in the old town. Compose a postcard without using a filter.',
 Lanzarote:'Make a three-frame colour study of volcanic stone, white walls and painted shutters.',
 'Gran Canaria':'From a marked path at Maspalomas, photograph a pattern in the sand. Recreate it as a drawing for your friends to recognise.',
 Corfu:'Use the arches of the Liston as a frame for a group portrait. Each team gets one shot and no retakes.',
 Rhodes:'Find a coat of arms on the Street of the Knights. Design a version for your group using three symbols.',
 Paphos:'Choose a mosaic motif at the archaeological park. Recreate it later with a grid of emojis for friends to decode.',
 Malta:'Pick three different balcony colours in Valletta. Build a photo collage in the order you spotted them.'
}
const escapeText=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const directory=[]
for(const [city,values] of Object.entries(PLACES.destinations)){
 const path='/'+city.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll(' ','-')
 directory.push('<li><a href="'+path+'">'+city+'</a></li>')
 guides[path]={
 city,title:city+' Holiday Challenges & Things to Do with Friends',label:city,purpose:'trip',
 description:'Plan a group holiday in '+city+' with 48 picks for activities, beaches, sights and food. Try a photo challenge and pick your next stop for free.',
 heading:city+' holiday wheel',intro:'Choose a category and spin for one of 12 ideas in and around '+city+'. No sign-in needed.',
 body:`<div id="picker" hidden>
 <label for="kind">What do you want to pick?</label><select id="kind"></select>
 <div class="dial" aria-hidden="true"><div id="disc"></div></div>
 <button id="pick">Spin the wheel</button><output aria-live="polite" id="result"></output>
 <a id="map" hidden target="_blank" rel="noopener noreferrer">Search on Google Maps ↗</a>
 <aside id="together" hidden><a id="setupLink" href="/#setup-trip?${encodeURIComponent(city)}">Spin with friends in ${escapeText(city)} →</a>
 <span>Start a group on Stitch Up so everyone sees the next spin on their phone.</span></aside></div>
 <h2>Browse all 48 ideas</h2><p>Check travel times and opening hours before you go. Some picks are outside the centre.</p>`+
 PLACES.outingTypes.map((name,i)=>'<details><summary>'+escapeText(name)+' · 12</summary><ul>'+values[2+i].split('|').map(v=>'<li>'+escapeText(v)+'</li>').join('')+'</ul></details>').join('')+
 '<p><a href="/holiday-activity-picker">Choose another destination</a></p><blockquote><b>Try this in '+city+'</b><br>'+escapeText(missions[city])+'</blockquote>',
 script:'const wheels='+JSON.stringify(values.slice(2).map(s=>s.split('|')))+',categories='+JSON.stringify(PLACES.outingTypes)+',city='+JSON.stringify(city)+`
 const get=id=>document.getElementById(id)
 const kind=get('kind'),out=get('result'),disc=get('disc'),spin=get('pick'),map=get('map')
 categories.forEach((v,i)=>kind.add(new Option(v,i)))
 let rotation=0
 kind.onchange=()=>{
 get('together').hidden=true;out.textContent='';map.hidden=true;spin.textContent='Spin the wheel'
 disc.textContent='';disc.style.transition='none';disc.style.transform='rotate(0deg)';rotation=0
 wheels[kind.value].forEach((v,i)=>{
 const label=document.createElement('span')
 const title=v.split(' · ')[0].replace(/^(Praia|Playa|Platja) (de |da |do )?/,'')
 label.textContent=title.length>14?title.slice(0,13).trim()+'…':title
 label.style.transform='rotate('+(i*30-90)+'deg)'
 disc.append(label)
 })
 }
 spin.onclick=()=>{
 if(spin.disabled)return
 const options=wheels[kind.value],index=Math.floor(Math.random()*options.length)
 const ms=matchMedia('(prefers-reduced-motion: reduce)').matches?0:2600
 rotation+=1440+(360-index*30-rotation%360+360)%360
 spin.disabled=kind.disabled=true;spin.textContent='Spinning…';out.textContent='';map.hidden=true
 disc.style.transition='transform '+ms+'ms cubic-bezier(.15,.65,.15,1)'
 disc.style.transform='rotate('+rotation+'deg)'
 if(ms){
 const tick=fx.wheel(),begin=performance.now()
 requestAnimationFrame(function step(now){
 const t=Math.max(0,(now-begin)/ms)
 if(t>=1||!spin.disabled)return
 tick(1-(1-t)**3)
 requestAnimationFrame(step)
 })
 }
 setTimeout(()=>{
 fx.play('land')
 const pick=options[index]
 out.textContent=pick
 map.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(pick.split(' · ').pop()+', '+city)
 get('together').hidden=false;map.hidden=false;spin.disabled=kind.disabled=false;spin.textContent='Spin again'
 },ms)
 }
 kind.onchange();get('picker').hidden=false`

 }
}
guides['/holiday-activity-picker'].body+='<h2>Explore all 30 destinations</h2><ul style="columns:2;column-width:140px">'+directory.sort().join('')+'</ul>'

function guidePage(path){
 const g=guides[path],url=siteRoot+path,title=g.title+' | Stitch Up'
 return `<!doctype html><html lang="en-IE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <title>${title}</title><meta name="description" content="${g.description}"><link rel="canonical" href="${url}"><link rel="icon" href="/favicon.svg">
 <meta property="og:title" content="${title}"><meta property="og:description" content="${g.description}"><meta property="og:url" content="${url}"><meta property="og:site_name" content="Stitch Up"><meta property="og:type" content="website">
 <style>*{box-sizing:border-box}body{margin:auto;max-width:760px;padding:20px;color:#102741;background:#f8f8f2;font:17px/1.6 system-ui,sans-serif}a{color:#00675e;text-underline-offset:3px}nav,nav a{display:flex;align-items:center;gap:8px}nav{justify-content:space-between;margin-bottom:32px}nav a:first-child{color:#102741;font:italic 950 25px system-ui;letter-spacing:-.06em;text-decoration:none}header{background:#102741;color:white;padding:clamp(20px,5vw,36px);border-radius:24px}h1,h2{letter-spacing:-.045em;line-height:1.12}h1{font-size:clamp(30px,6vw,48px);margin:0;color:#ffcf49}h2{margin-top:36px}header p{margin-bottom:0}li{margin:12px 0}button,.start,select{display:block;font:700 16px system-ui;border:0;border-radius:12px;padding:14px 18px;background:#ffcf49;color:#102741;text-decoration:none;cursor:pointer;text-align:center}select{background:white;border:1px solid #879eaa;width:100%;margin:5px 0 16px}#picker{padding:22px;background:#dfefeb;margin-top:20px;border-radius:20px}output{display:block;font-weight:bold;font-size:22px}output:not(:empty){margin-top:18px}footer{margin:32px 0}footer a{display:block;margin:10px 0}${g.city?`#together{border-top:1px solid #10274133;margin:16px auto 0;padding:13px 0 0;max-width:400px}#together a{font-weight:750}#together span{display:block;font-size:14px;line-height:1.45;margin:4px auto;color:#375469}body{padding:14px}nav{margin-bottom:14px}header{padding:16px 20px}header p{font-size:16px;line-height:1.35;margin-top:8px}#picker{text-align:center;padding:14px;margin-top:12px}#picker label,summary{font-weight:750}#kind,#pick{width:100%;max-width:380px;margin:6px auto;padding:12px}#pick{box-shadow:0 3px #102741}#pick:disabled{box-shadow:none}details{border-bottom:1px solid #bacbc9;padding:12px 0}summary{cursor:pointer}blockquote{margin:18px 0;padding:16px;background:#dfefeb;border-radius:14px}
.dial{width:min(100%,350px,43svh);aspect-ratio:1;margin:20px auto 16px;position:relative;container-type:inline-size}
#disc{position:absolute;inset:0;border:6px solid #102741;border-radius:50%;box-shadow:0 4px #102741;background:repeating-conic-gradient(from -15deg,#102741 0 1deg,#ffcf49 1deg 30deg,#102741 30deg 31deg,#ff896b 31deg 60deg,#102741 60deg 61deg,#83dfce 61deg 90deg,#102741 90deg 91deg,#fff3ca 91deg 120deg)}
#disc span{position:absolute;top:45%;height:10%;left:50%;width:48%;padding-left:12%;display:flex;align-items:center;justify-content:center;transform-origin:left center;font:800 3.25cqi/1.05 system-ui;overflow-wrap:break-word}
.dial:before,.dial:after{content:'';position:absolute;z-index:1;left:50%;transform:translateX(-50%)}
.dial:before{top:-3%;border:5cqi solid transparent;border-top:10cqi solid #102741}
.dial:after{top:40%;width:20%;height:20%;box-sizing:border-box;border-radius:50%;border:1.5cqi solid #102741;background:#fff url(/favicon.svg) center/85% no-repeat}
`:''}</style></head>
 <body><nav><a href="/"><img src="/favicon.svg" width="36" height="36" alt="">Stitch Up</a>${g.purpose==='trip'?'<button id="soundBtn" type="button" aria-label="Sound effects" style="background:transparent;padding:6px;margin-left:auto">🔊</button>':''}<a href="/">Join game</a></nav>
 <main><header><h1>${g.heading}</h1><p>${g.intro}</p></header>${g.body}${g.city?'':'<a id="setupLink" class="start" href="/#setup-'+g.purpose+'">Set up your group</a>'}</main>
 <footer><b>More from Stitch Up</b>${Object.entries(guides).filter(([key])=>key!==path&&!guides[key].city).map(([key,v])=>'<a href="'+key+'">'+v.label+'</a>').join('')}<a href="/#privacy">Privacy policy</a></footer>
 ${g.purpose==='trip'?'<script>'+soundScript+(g.script||pickerScript)+'</script>':''}</body></html>`
}
export default {async fetch(req,{DB,BUCKET}){
 const path=new URL(req.url).pathname
 const headers={'Cache-Control':'no-store'}
 if(path==='/favicon.svg')return new Response(`<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 96 96">
 <circle cx="48" cy="50" r="46" fill="#112f48"/>
 <g stroke="#112f48" stroke-width="3" stroke-linejoin="round">
 <circle cx="48" cy="50" r="40" fill="#ffcc43"/>
 <path fill="#38c9bc" d="M48 50 13.36 30A40 40 0 0 1 48 10ZM48 50 82.64 70A40 40 0 0 1 48 90Z"/>
 <path fill="#ff7554" d="M48 50 48 10A40 40 0 0 1 82.64 30ZM48 50 48 90A40 40 0 0 1 13.36 70Z"/>
 <circle cx="48" cy="50" r="12" fill="#fff8e6" stroke-width="5"/>
 <path d="M35 3H61L48 26Z" fill="#fff8e6" stroke-width="5"/>
 </g></svg>`,{headers:{'Content-Type':'image/svg+xml','Cache-Control':'public, max-age=86400'}})
 const publicPage=(body,type)=>new Response(req.method==='HEAD'?null:body,{headers:{'Content-Type':type+'; charset=utf-8','Cache-Control':'public, max-age=300'}})
 if(path==='/invite-v1.png')return new Response(req.method==='HEAD'?null:Uint8Array.from(atob(INVITE_PNG),c=>c.charCodeAt(0)),{headers:{'Content-Type':'image/png','Cache-Control':'public, max-age=86400'}})
 if(path==='/invite'){
 const title='Join your group on Stitch Up'
 const desc='Spin live with your friends, take on challenges and reveal secret missions. Tap to join for free. No download needed.'
 const preview=HTML.replace(/<title>.*?<\/title>/,'<title>'+title+'</title>').replace(/<meta (?:name="description"|property="og:(?:title|description|url)") [^>]+>/g,'').replace(/<link rel="canonical" [^>]+>/,`<meta name="robots" content="noindex">
 <meta name="description" content="${desc}">
 <meta property="og:url" content="${siteRoot}/invite">
 <meta property="og:title" content="${title}">
 <meta property="og:description" content="${desc}">
 <meta property="og:image" content="${siteRoot}/invite-v1.png">
 <meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
 <meta property="og:image:alt" content="Your crew. Your spin. Join the group on Stitch Up.">
 <meta name="twitter:card" content="summary_large_image">
 <meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${desc}">
 <meta name="twitter:image" content="${siteRoot}/invite-v1.png">`)
 return publicPage(preview,'text/html')
 }
 if(path==='/qr.js')return publicPage(QR,'text/javascript')
 if(path==='/app.webmanifest')return publicPage(JSON.stringify({
 id:'/',name:'Stitch Up',short_name:'Stitch Up',start_url:'/',scope:'/',display:'standalone',
 background_color:'#102741',theme_color:'#102741',
 icons:[192,512].map(n=>({src:'/app-'+n+'.png',type:'image/png',sizes:n+'x'+n}))
 }),'application/manifest+json')
 const icon=path.match(/^\/app-(192|512)\.png$/)
 if(icon)return new Response(Uint8Array.from(atob(ICONS[icon[1]]),c=>c.charCodeAt(0)),{headers:{'Content-Type':'image/png','Cache-Control':'public, max-age=86400'}})
 if(path==='/sw.js')return publicPage(`self.addEventListener('fetch',event=>{
 if(event.request.mode==='navigate')event.respondWith(fetch(event.request).catch(()=>new Response('<meta name="viewport" content="width=device-width"><title>Stitch Up</title><body style="font:18px system-ui;padding:30px;background:#102741;color:white"><h1>Stitch Up</h1><p>Reconnect to see your group and play live.</p><button onclick="location.reload()">Try again</button>',{headers:{'Content-Type':'text/html'}})))
 })`,'text/javascript')
 if(path==='/sitemap.xml')return publicPage('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['/',...Object.keys(guides)].map(key=>'<url><loc>'+siteRoot+key+'</loc></url>').join('')+'</urlset>','application/xml')
 if(Object.hasOwn(guides,path))return publicPage(guidePage(path),'text/html')
 if(path==='/robots.txt')return new Response('User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+siteRoot+'/sitemap.xml\n',{headers:{'Content-Type':'text/plain'}})
 if(path==='/'||path==='/index.html')return new Response(HTML,{headers:{...headers,'Content-Type':'text/html;charset=utf-8'}})
 const reply=(v,status=200)=>Response.json(v,{status,headers})
 const fail=error=>reply({error},400)
 if(path==='/api/contact'){
 if(req.method!=='POST'||!req.headers.get('Content-Type')?.startsWith('application/json'))return reply({},405)
 if(Number(req.headers.get('Content-Length'))>16000)return fail('Message too long.')
 const input=await req.json().catch(()=>null)
 const topic=clean(input?.topic,40),message=clean(input?.message,2000),email=clean(input?.email,254)
 if(!['General question','Report a bug','Report a post','Privacy request','Suggest a feature'].includes(topic)||!message)return fail('Choose a topic and enter a message of up to 2,000 characters.')
 if(input.email&&(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))return fail('Check your email address or leave it blank.')
 const now=Date.now()
 const writes=await DB.batch([
 DB.prepare('DELETE FROM contact_messages WHERE received_at < ?').bind(now-90*86400000),
 DB.prepare('INSERT INTO contact_messages(id,received_at,topic,reply_email,message) SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM contact_messages WHERE received_at>?)<30').bind(crypto.randomUUID(),now,topic,email,message,now-60000)
 ])
 if(!writes[1].meta.changes)return reply({error:'Too many messages. Please try again in a minute.'},429)
 return reply({ok:true},201)
 }
 if(path!=='/api/club'||req.method!=='POST')return reply({},404)
 const maxProofBytes=40*1024*1024
 const multipart=req.headers.get('Content-Type')?.startsWith('multipart/form-data')
 if(!multipart&&!req.headers.get('Content-Type')?.startsWith('application/json'))return reply({},404)
 let upload,payload
 if(multipart){
 if(req.headers.get('Origin')!==new URL(req.url).origin)return fail('Reopen the site and try uploading again.')
 // Allow room for the multipart headers and session data in addition to the file.
 if(Number(req.headers.get('Content-Length'))>maxProofBytes+1024*1024)return fail('Choose a photo or video up to 40 MB.')
 const form=await req.formData().catch(()=>null)
 upload=form?.get('file')
 try{payload=JSON.parse(form?.get('data'))}catch{return fail('Invalid upload.')}
 if(payload?.action!=='uploadProof')return fail('Invalid upload.')
 }else payload=await req.json().catch(()=>null)
 let {filters:rawFilters={},outingId,openingId,teamCount,team,leaveToken,challengeType="both",entryId,seat,player,archiveId,kind,newKey,useDevice,remember,version,mode,completed,options,trip={},hostKey,action,code,name,title,mission,shared}=payload||{}
 const q=(sql,...args)=>DB.prepare(sql).bind(...args)
 const filters={}
 const choices={format:['Teams','Solo','Either'],setting:['Indoors','Outdoors','Either'],duration:['Under 5 minutes','5–15 minutes','Over 15 minutes'],cost:['Free','Costs money']}
 for(const [field,options] of Object.entries(choices)){
 const value=rawFilters?.[field]
 if(!value)continue
 if(!options.includes(value))return fail('Invalid filter.')
 filters[field]=value
 }
 if(rawFilters?.place){
 filters.place=clean(rawFilters.place,60)
 if(!filters.place)return fail('Enter a location up to 60 characters.')
 }
 if(rawFilters?.players!=null&&rawFilters.players!==''){
 const n=Number(rawFilters.players)
 if(!Number.isSafeInteger(n)||n<1||n>9999)return fail('Enter a whole player count between 1 and 9999.')
 filters.players=n
 }
 if(kind!=='punishment'&&rawFilters?.seconds!=null&&rawFilters.seconds!==''){
 const seconds=Number(rawFilters.seconds)
 if(!Number.isInteger(seconds)||seconds<1||seconds>3600)return fail('Choose 1 to 3600 seconds.')
 filters.seconds=seconds
 }
 if(kind!=='punishment'&&rawFilters?.competition===true){
 filters.competition=true;challengeType='everyone'
 }
 const encoded=JSON.stringify(filters)
 const publicTasks="SELECT json_extract(t.value,'$.text') AS mission,coalesce(json_extract(t.value,'$.challengeType'),'both') AS challengeType,coalesce(json_extract(t.value,'$.filters'),'{}') AS filters FROM games g,json_each(g.state,'$.posts') t WHERE json_extract(t.value,'$.shared')=1"
 const digest=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,'0')).join('')
 if(action==='packs'&&!code){
 const packs=(await DB.prepare('SELECT id,title,items,created FROM packs ORDER BY created DESC LIMIT 100').all()).results
 return reply(packs.map(p=>({...p,items:JSON.parse(p.items).map(r=>r.mission)})))
 }
 if(action==='feed'||action==='rankedFeed'){
 const sql=kind==='punishment'?publicTasks+" GROUP BY mission,challengeType,filters ORDER BY MAX(json_extract(t.value,'$.time')) DESC":`SELECT mission,challengeType,filters FROM missions WHERE shared=1 GROUP BY challengeType,mission,filters ORDER BY max(id) DESC`
 const entries=(await DB.prepare(sql).all()).results
 if(action==='feed')return reply(entries.map(r=>({...r,filters:JSON.parse(r.filters)})))
 const voter=typeof code==='string'&&typeof name==='string'?await digest(JSON.stringify([await digest(code),name.trim().toLowerCase()])):''
 const totals=(await q('SELECT item,sum(value) AS score,sum(CASE WHEN created>? THEN value ELSE 0 END) AS trending,max(CASE WHEN voter=? THEN value END) AS mine FROM ratings GROUP BY item',Date.now()-604800000,voter).all()).results
 const byItem=new Map(totals.map(t=>[t.item,t]))
 return reply(entries.map(r=>{
 const t=byItem.get(JSON.stringify([kind,r.mission,r.challengeType,r.filters]))
 return {...r,filters:JSON.parse(r.filters),score:t?.score||0,trending:t?.trending||0,mine:t?.mine||0}
 }))
 }
 const cookieName='__Host-mission'
 const cookie=(value,age)=>{headers['Set-Cookie']=cookieName+'='+value+'; Path=/; Max-Age='+age+'; Secure; HttpOnly; SameSite=Lax'}
 const token=req.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-mission=([0-9a-f]{64})(?:;|$)/)?.[1]
 const id=token?await digest(token):null
 if(action==='logout'){
 if(id)await q('DELETE FROM devices WHERE id=?',id).run()
 cookie('',0);return reply({ok:true})
 }
 const restoring=action==='restore'
 const device=restoring&&id?await q('SELECT * FROM devices WHERE id=? AND expires>?',id,Date.now()).first():null
 if(restoring&&!device)return reply({signedIn:false})
 // Keep the invite recoverable only when the returning browser supplies its secret.
 const inviteKey=secret=>crypto.subtle.importKey('raw',Uint8Array.from(secret.match(/../g),h=>parseInt(h,16)),'AES-GCM',false,['encrypt','decrypt'])
 if(device){
 const bytes=Uint8Array.from(atob(device.invite),c=>c.charCodeAt(0))
 code=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},await inviteKey(token),bytes.slice(12)))
 name=device.nick
 }
 if(typeof code!=='string'||!/^[a-zA-Z0-9_-]{6,40}$/.test(code))return fail('Use 6–40 letters, numbers, underscores or hyphens for the code.')
 const key=await digest(code)
 const reactionSummary=async subject=>(await q('SELECT emoji,count(*) AS total,max(CASE WHEN owner=? THEN 1 ELSE 0 END) AS mine FROM reactions WHERE club=? AND subject=? GROUP BY emoji',clean(name,26).toLowerCase(),key,subject).all()).results
 if(action==='pulse'){
 const row=await q('SELECT g.revision,t.outing FROM trips t LEFT JOIN games g ON t.club=g.club WHERE t.club=?',key).first()
 if(version===(row?.revision||0)&&(!outingId&&!row?.outing||outingId===JSON.parse(row?.outing||'null')?.id))return reply({unchanged:true,serverTime:Date.now(),reactions:entryId?await reactionSummary(clean(entryId,50)):undefined})
 }
 const validKey=k=>typeof k==='string'&&k.length>=8&&k.length<=100&&k.trim()===k&&k.toLowerCase()!==code.toLowerCase()
 const makeProof=async (pass,salt=crypto.randomUUID())=>{
 const enc=new TextEncoder()
 const material=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveBits'])
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:100000},material,256)
 return salt+':'+btoa(String.fromCharCode(...new Uint8Array(bits)))
 }
 const keyError='Choose a private host key of 8–100 characters, different from the group code.'

 const starts=clean(trip?.starts,10)
 if(starts&&(!/^\d{4}-\d{2}-\d{2}$/.test(starts)||!Number.isFinite(Date.parse(starts))||new Date(starts).toISOString().slice(0,10)!==starts))return fail('Choose a valid start date.')
 const fields=()=>[clean(trip?.destination,42),clean(trip?.timing,38),['beach','sunset','city','peaks','dunes','aurora','sail','canyon','stadium','island'].includes(trip?.scene)?trip.scene:'beach',clean(trip?.purpose,32),starts||null]
 const label=clean(name,26),nick=label.toLowerCase()
 if(!label)return fail('Enter your name.')
 const member=q('INSERT OR IGNORE INTO members(club,nick,label) VALUES(?,?,?)',key,nick,label)
 if(action==='create'){
 const group=clean(title,50)
 if(!group)return fail('Enter a group name.')
 if(!validKey(hostKey))return fail(keyError)
 const proof=await makeProof(hostKey)
 try{await DB.batch([q('INSERT INTO clubs(key,title) VALUES(?,?)',key,group),member,q('INSERT INTO trips(club,host,proof,destination,timing,scene,purpose,starts) VALUES(?,?,?,?,?,?,?,?)',key,nick,proof,...fields())])}
 catch(e){if(/unique/i.test(e.message))return fail('Code taken. Choose a different one.');throw e}
 }
 const [club,info]=await Promise.all([
 q('SELECT title FROM clubs WHERE key=?',key).first(),
 q('SELECT * FROM trips WHERE club=?',key).first()
 ])
 if(!club)return fail('No group found. Check the code, including capitals.')
 if((action==='join'||action==='create')&&useDevice)return fail('Sign in again.')
 const trusted=device||(useDevice&&id?await q('SELECT club,nick,admin FROM devices WHERE id=? AND expires>?',id,Date.now()).first():null)
 if(useDevice&&(!trusted||trusted.club!==key||trusted.nick.toLowerCase()!==nick))return reply({error:'Please sign in again.'},401)
 const isHost=!!(trusted?.admin&&info?.host===nick)||action==='create'||!!(info&&info.host===nick&&typeof hostKey==='string'&&hostKey.length>=8&&hostKey.length<=100&&info.proof===(info.proof.includes(':')?await makeProof(hostKey,info.proof.split(':')[0]):await digest(hostKey)))
 if(action==='join'&&hostKey&&!isHost)return fail('Check your host key and original name, or leave the key blank to join as a member.')
 if(action==='editTrip'){
 if(!isHost)return fail('Only the host can edit the trip.')
 const group=clean(title,50)
 if(!group)return fail('Enter a group name.')
 if(newKey&&!validKey(newKey))return fail(keyError)
 const rotate=newKey?[q('UPDATE trips SET proof=? WHERE club=?',await makeProof(newKey),key),q('DELETE FROM devices WHERE club=? AND admin=1 AND id<>?',key,trusted?id:'')]:[]
 const values=fields()
 await DB.batch([q('UPDATE clubs SET title=? WHERE key=?',group,key),q('UPDATE trips SET destination=?,timing=?,scene=?,purpose=?,starts=?,outing=CASE WHEN destination=? THEN outing END WHERE club=?',...values,values[0],key),...rotate])
 club.title=group
 if(info.destination!==values[0])info.outing=null
 ;[info.destination,info.timing,info.scene,info.purpose,info.starts]=values
 }
 if(action==='join')await member.run()
 const people=(await q('SELECT label,nick FROM members WHERE club=? ORDER BY rowid',key).all()).results
 const user=people.find(p=>p.nick===nick)?.label
 if(!user)return action==='sync'||action==='pulse'?reply({error:'You are no longer in this group.'},401):fail('Join the group first.')
 // Group features use the same membership check as gameplay. Only the requesting
 // device receives its secret. No object storage URLs are exposed to clients.
 if(action==='react'||action==='reactionList'){
 const subject=clean(entryId,50)
 if(!subject)return fail('Choose a spin or proof.')
 if(action==='react'){
 if(!['👏','😂','🔥','😮','💀',''].includes(mode))return fail('Choose a reaction.')
 const spin=await q("SELECT 1 FROM games WHERE club=? AND json_extract(state,'$.spin.id')=?",key,subject).first()
 if(!spin&&!await q('SELECT 1 FROM evidence WHERE club=? AND id=?',key,subject).first())return fail('That draw or upload is no longer available.')
 if(mode)await q('INSERT OR REPLACE INTO reactions VALUES(?,?,?,?)',key,subject,nick,mode).run()
 else await q('DELETE FROM reactions WHERE club=? AND subject=? AND owner=?',key,subject,nick).run()
 }
 return reply({reactions:await reactionSummary(subject)})
 }
 const hubNow=Date.now()
 const day=['today','complete'].includes(action)?new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Dublin'}).format(hubNow):null
 if(action==='packs'){
 const packs=(await q('SELECT * FROM packs WHERE club=? OR id IN (SELECT id FROM packs ORDER BY created DESC LIMIT 100) ORDER BY created DESC',key).all()).results
 return reply(packs.map(p=>({id:p.id,title:p.title,created:p.created,items:JSON.parse(p.items).map(r=>r.mission),owned:p.club===key&&(isHost||p.owner===user)})))
 }
 const deviceTag=()=>digest(JSON.stringify([key,nick,trusted&&id?id:seat]))
 if(action==='today'||action==='complete'){
 if(typeof seat!=='string'||seat.length<16)return fail('Reopen the group to access missions.')
 const tag=await deviceTag()
 const match=JSON.parse((await q('SELECT state FROM games WHERE club=?',key).first())?.state||'{}')
 const inGame=!match.jury&&!match.ended&&(match.started||match.participants?.length)
 const seatHash=await digest(trusted&&id?'seat:'+id:'temporary:'+seat)
 const playing=!!inGame&&match.seats.some(s=>s.name===user&&s.key===seatHash)
 const number=playing?(match.number||1):null
 if(action==='complete'){
 if(kind!=='daily'||options?.day!==day)return fail('Reopen missions to refresh.')
 if(!await q("SELECT 1 FROM assignments WHERE club=? AND day=? AND owner=''",key,day).first())return fail('Open today’s challenge first.')
 await q('INSERT OR IGNORE INTO completions VALUES(?,?,?,?)',key,day,user,kind).run()
 }
 const dailyPick=()=>q("SELECT mission FROM assignments WHERE club=? AND day=? AND owner=''",key,day).first()
 let daily=await dailyPick()
 if(!daily){
 const chosen=await q("SELECT mission FROM missions WHERE club=? ORDER BY mission IN (SELECT mission FROM assignments WHERE club=? AND owner='' AND day<? ORDER BY day DESC LIMIT 1),random() LIMIT 1",key,key,day).first()
 if(chosen){
 await q("INSERT OR IGNORE INTO assignments VALUES(?,?,'','',?)",key,day,chosen.mission).run()
 daily=await dailyPick()
 }
 }
 const count=match.rules?.secretCount??3
 const points=match.rules?.secretPoints??1
 let secrets=[],other=false
 if(playing&&count){
 const period='deck:'+number
 const read=()=>q('SELECT device,mission FROM assignments WHERE club=? AND day=? AND owner=?',key,period,user).first()
 let deck=await read()
 if(!deck){
 const ids=SECRET_POOL.map((_,i)=>i)
 for(let i=ids.length-1;i>0;i--){
 const j=Math.floor(Math.random()*(i+1))
 ;[ids[i],ids[j]]=[ids[j],ids[i]]
 }
 // The meta task needs a main mission alongside it.
 if(ids[0]===99)[ids[0],ids[1]]=[ids[1],ids[0]]
 await q('INSERT OR IGNORE INTO assignments VALUES(?,?,?,?,?)',key,period,user,tag,JSON.stringify(ids.slice(0,count))).run()
 deck=await read()
 }
 other=deck.device!==tag
 if(!other)secrets=JSON.parse(deck.mission).map((id,slot)=>({
 slot,text:SECRET_POOL[id],completed:!!match.secretDone?.some(c=>c.name===user&&c.slot===slot)
 }))
 }
 if(secrets.length){
 const uploads=(await q('SELECT id,mission FROM evidence WHERE club=? AND owner=?',key,user).all()).results
 for(const m of secrets)m.upload=uploads.find(e=>e.mission===secretCaption(number,m.slot))?.id
 }
 const done=(await q("SELECT owner,kind FROM completions WHERE club=? AND day=? AND kind='daily'",key,day).all()).results
 return reply({day,number,daily:daily?.mission,secrets,count,points,other,done})
 }
 if(action==='publishPack'){
 const ids=options?.ids
 const label=clean(title,60)
 if(!label||!Array.isArray(ids)||ids.length<2||ids.length>30||!ids.every(Number.isSafeInteger))return fail('Name your pack and choose 2–30 challenges.')
 const list=(await q('SELECT mission,challengeType,filters FROM missions WHERE club=? AND author=? AND shared=1 AND id IN ('+ids.map(()=>'?').join(',')+') ORDER BY id',key,user,...ids).all()).results
 if(list.length!==ids.length)return fail('Only public challenges can be published. Refresh and retry.')
 const pack=crypto.randomUUID()
 await q('INSERT INTO packs VALUES(?,?,?,?,?,?)',pack,key,user,label,JSON.stringify(list),hubNow).run()
 return reply({pack})
 }
 if(['importPack','removePack'].includes(action)){
 const pack=await q('SELECT * FROM packs WHERE id=?',clean(entryId,50)).first()
 if(!pack)return fail('Pack unavailable.')
 if(action==='removePack'){
 if(pack.club!==key||!isHost&&pack.owner!==user)return fail('Only the publisher or their host can remove a pack.')
 await q('DELETE FROM packs WHERE id=?',pack.id).run()
 return reply({ok:true})
 }
 const writes=JSON.parse(pack.items).map(row=>q('INSERT OR IGNORE INTO missions(club,author,mission,shared,challengeType,filters) VALUES(?,?,?,0,?,?)',key,user,row.mission,row.challengeType,row.filters))
 const results=await DB.batch(writes)
 return reply({added:results.reduce((n,x)=>n+x.meta.changes,0)})
 }
 if(action==='rate'){
 if(![-1,0,1].includes(mode)||!['challenge','punishment'].includes(kind))return fail('Invalid rating.')
 const text=clean(mission,200)
 const exists=kind==='punishment'?await q('SELECT 1 FROM ('+publicTasks+') WHERE mission=? AND challengeType=? AND filters=? LIMIT 1',text,challengeType,encoded).first():await q('SELECT id FROM missions WHERE shared=1 AND mission=? AND challengeType=? AND filters=?',text,challengeType,encoded).first()
 if(!exists)return fail('This entry is no longer shared.')
 const item=JSON.stringify([kind,text,challengeType,encoded])
 const voter=await digest(JSON.stringify([key,nick]))
 await q('INSERT OR REPLACE INTO ratings VALUES(?,?,?,?)',item,voter,mode,hubNow).run()
 return reply({ok:true})
 }
 if(action==='proofList'){
 const entries=(await q('SELECT e.id,e.owner,e.mission,e.created,e.media,SUM(CASE WHEN v.value=1 THEN 1 ELSE 0 END) AS yes,SUM(CASE WHEN v.value=-1 THEN 1 ELSE 0 END) AS no,MAX(CASE WHEN v.owner=? THEN v.value END) AS mine FROM evidence e LEFT JOIN verdicts v ON v.proof=e.id WHERE e.club=? GROUP BY e.id ORDER BY e.created DESC LIMIT 100',user,key).all()).results
 const votes=(await q('SELECT subject,emoji,count(*) AS total,max(CASE WHEN owner=? THEN 1 ELSE 0 END) AS mine FROM reactions WHERE club=? AND subject IN (SELECT id FROM evidence WHERE club=?) GROUP BY subject,emoji',nick,key,key).all()).results
 return reply({entries:entries.filter(e=>!e.id.startsWith('R')&&!privateTask.test(e.mission)).map(e=>({...e,reactions:votes.filter(v=>v.subject===e.id)}))})
 }
 if(action==='uploadProof'){
 if(!BUCKET||!upload||typeof upload.arrayBuffer!=='function'||!upload.size||upload.size>maxProofBytes)return fail('Choose a photo or video up to 40 MB.')
 const caption=clean(mission,200)
 const secret=privateTask.exec(caption)
 if(secret){
 const match=JSON.parse((await q('SELECT state FROM games WHERE club=?',key).first())?.state||'{}')
 const deck=await q('SELECT device,mission FROM assignments WHERE club=? AND day=? AND owner=?',key,'deck:'+secret[1],user).first()
 const slot=Number(secret[2])-1
 if(!match.started||match.jury||Number(secret[1])!==(match.number||1)||!deck||deck.device!==await deviceTag()||JSON.parse(deck.mission)[slot]===undefined||caption!==secretCaption(match.number||1,slot))return fail('Open your own mission during the live game.')
 }
 if(!caption)return fail('Name the challenge.')
 const bytes=new Uint8Array(await upload.arrayBuffer())
 const mark=String.fromCharCode(...bytes.slice(0,16))
 const media=mark.startsWith('\xff\xd8\xff')?'image/jpeg':mark.startsWith('\x89PNG\r\n\x1a\n')?'image/png':mark.startsWith('RIFF')&&mark.slice(8,12)==='WEBP'?'image/webp':mark.startsWith('\x1aE\xdf\xa3')?'video/webm':mark.slice(4,8)==='ftyp'&&/^(isom|iso[2-9]|mp4[12]|avc1|M4V |qt  )/.test(mark.slice(8))?(mark.slice(8,10)==='qt'?'video/quicktime':'video/mp4'):null
 if(!media)return fail('Use JPG, PNG, WebP, MP4, MOV or WebM.')
 const clip=!secret&&options?.roundId
 const proof=(clip?'R':'')+crypto.randomUUID(),path='proof/'+key+'/'+proof
 try{await BUCKET.put(path,bytes)}catch{return fail('Upload failed. Please retry.')}
 if(clip){
 const seatId=await digest(trusted&&id?'seat:'+id:'temporary:'+seat)
 for(let tries=0;tries<4;tries++){
 const current=await q('SELECT revision,state FROM games WHERE club=?',key).first()
 const match=JSON.parse(current?.state||'{}'),r=match.round
 if(!match.started||match.jury||r?.proofKey!==clip||!match.seats.some(s=>s.name===user&&s.key===seatId))break
 const target=r.player||user
 if(!r.player&&!r.players?.includes(user))break
 const players=r.teams?.find(t=>t.members.includes(target))?.members||[target]
 r.clips??=[]
 if(r.clips.some(c=>c.players.includes(target)))break
 r.clips.push({owner:user,players,media,id:proof,duration:media.startsWith('video')?Math.max(5,Math.min(600,Math.ceil(Number(options.duration)||10))):4,keep:options?.recap===true&&media.startsWith('image/')})
 const result=await DB.batch([
 q('UPDATE games SET state=?,revision=revision+1 WHERE club=? AND revision=?',JSON.stringify(match),key,current.revision),
 q('INSERT INTO evidence SELECT ?,?,?,?,?,? WHERE changes()=1',proof,key,user,caption,media,hubNow)
 ])
 if(result[0].meta.changes)return reply({proof})
 }
 await BUCKET.delete(path)
 return fail('This round has closed, or proof was already submitted for this attempt.')
 }
 const inserted=await q(`INSERT INTO evidence SELECT ?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM evidence WHERE club=? AND id NOT LIKE 'R%')<100
 AND (?=0 OR (NOT EXISTS(SELECT 1 FROM evidence WHERE club=? AND owner=? AND mission=?)
 AND EXISTS(SELECT 1 FROM games WHERE club=? AND json_extract(state,'$.started')=1 AND json_extract(state,'$.jury') IS NULL AND coalesce(json_extract(state,'$.number'),1)=?)))`,proof,key,user,caption,media,hubNow,key,Number(!!secret),key,user,caption,key,Number(secret?.[1]||0)).run()
 if(!inserted.meta.changes){await BUCKET.delete(path);return fail('Check the game is live, the mission has no proof yet and the group has fewer than 100 uploads.')}
 return reply({proof})
 }
 if(['readProof','voteProof','deleteProof'].includes(action)){
 const proof=await q('SELECT * FROM evidence WHERE club=? AND id=?',key,clean(entryId,50)).first()
 if(!proof)return fail('Proof unavailable.')
 if(proof.id.startsWith('R')||privateTask.test(proof.mission)){
 const match=JSON.parse((await q('SELECT state FROM games WHERE club=?',key).first())?.state||'{}')
 const jury=match.jury
 const seatKeyForProof=await digest(trusted&&id?'seat:'+id:'temporary:'+seat)
 const present=match.seats?.some(s=>s.name===user&&s.key===seatKeyForProof)
 const published=proof.id.startsWith('R')&&proof.media.startsWith('image/')&&(
 match.ended&&match.recap?.photos?.some(p=>p.id===proof.id)||
 await q("SELECT 1 FROM archives a,json_each(a.snapshot,'$.recap.photos') p WHERE a.club=? AND json_extract(a.snapshot,'$.ended')=1 AND json_extract(p.value,'$.id')=? LIMIT 1",key,proof.id).first())
 const visible=published||jury&&hubNow>=jury.opens&&jury.items.some(i=>i.id===proof.id)&&(present||isHost)
 if(action==='voteProof'||action==='readProof'&&!visible||action==='deleteProof'&&!isHost&&!(proof.owner===user&&(present||published)))return fail('Proof can only be viewed during its vote.')
 }
 const path='proof/'+key+'/'+proof.id
 if(action==='readProof'){
 const object=await BUCKET.get(path)
 if(!object)return fail('Media unavailable.')
 return new Response(object.body,{headers:{...headers,'Cache-Control':'private, no-store','Content-Type':proof.media,'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"}})
 }
 if(action==='voteProof'){
 if(user===proof.owner||![1,-1].includes(mode))return fail('Only other members can vote.')
 await q('INSERT OR REPLACE INTO verdicts VALUES(?,?,?)',proof.id,user,mode).run()
 }else{
 if(!isHost&&user!==proof.owner)return fail('Only the host or uploader can delete proof.')
 await BUCKET.delete(path)
 await DB.batch([q('DELETE FROM reactions WHERE club=? AND subject=?',key,proof.id),q('DELETE FROM verdicts WHERE proof=?',proof.id),q('DELETE FROM evidence WHERE id=?',proof.id)])
 }
 return reply({ok:true})
 }
 if(action==='outing'){
 if(!info?.destination||trip?.destination!==info.destination||!Number.isInteger(kind)||kind<0||kind>3)return fail('Refresh your destination wheels.')
 const byte=new Uint8Array(1)
 do{crypto.getRandomValues(byte)}while(byte[0]>=252)
 const now=Date.now()
 const result=JSON.stringify({id:crypto.randomUUID(),kind,index:byte[0]%12,by:user,at:now})
 const saved=await q("UPDATE trips SET outing=? WHERE club=? AND destination=? AND (outing IS NULL OR json_extract(outing,'$.at')<=?)",result,key,info.destination,now-3000).run()
 if(!saved.meta.changes)return fail('Someone just spun. Check the latest pick.')
 info.outing=result
 }
 if(action==='invite'){
 const other=clean(title,26)
 if(!other)return fail('Enter a name.')
 if(!(await q('INSERT OR IGNORE INTO members(club,nick,label) VALUES(?,?,?)',key,other.toLowerCase(),other).run()).meta.changes)return fail('Already in the group.')
 people.push({label:other})
 }
 if(!['both','individual','everyone'].includes(challengeType))return fail('Choose a challenge type.')
 if(kind!=='punishment'&&(action==='add'||action==='import')){
 const text=clean(mission,200)
 if(!text)return fail('Enter a challenge of up to 200 characters.')
 if(action==='import'&&!await q('SELECT id FROM missions WHERE shared=1 AND mission=? AND challengeType=? AND filters=?',text,challengeType,encoded).first())return fail('That challenge is unavailable.')
 if(!(await q('INSERT OR IGNORE INTO missions(club,author,mission,shared,challengeType,filters) VALUES(?,?,?,?,?,?)',key,user,text,Number(action==='add'&&shared===true),challengeType,encoded).run()).meta.changes)return fail('Already on your wheel.')
 }
 const names=people.map(p=>p.label)
 async function removePhotos(list){
 for(const photo of list||[]){
 try{await BUCKET.delete('proof/'+key+'/'+photo.id);await q('DELETE FROM evidence WHERE club=? AND id=?',key,photo.id).run()}catch{}
 }
 }
 if(action==='deleteArchive'){
 if(!isHost)return fail('Only the host can delete previous games.')
 const old=typeof archiveId==='string'&&await q('SELECT snapshot FROM archives WHERE club=? AND id=?',key,archiveId).first()
 if(!old||!(await q('DELETE FROM archives WHERE club=? AND id=?',key,archiveId).run()).meta.changes)return fail('That game is no longer available.')
 await removePhotos(JSON.parse(old.snapshot).recap?.photos)
 }
 let snapshot
 const [saved,{results:rows}]=await Promise.all([
 q('SELECT revision,state FROM games WHERE club=?',key).first(),
 q('SELECT id,mission,author,shared,challengeType,filters FROM missions WHERE club=? ORDER BY id',key).all()
 ])
 for(const row of rows)row.filters=JSON.parse(row.filters)
 let revision=saved?.revision||0
 const defaults={noRepeats:false,target:10,auto:true,when:'end',samePunishment:true,count:1,loss:0,weights:{},tasks:[]}
 const legacy=['Do a robot dance','Speak in rhyme for one turn','Give a 20-second weather report','Do your best celebrity impression','Narrate the next spin like a commentator','Pose like a statue for 15 seconds']
 const game=saved?JSON.parse(saved.state):{rules:defaults,scores:[],round:{},queue:[],history:[],ended:false}
 game.rules.secretCount??=3
 game.rules.secretPoints??=1
 game.rules.gameMode??=game.started||game.participants?.length||game.ended?'individual':'everyone'
 const eligibleTasks=()=>game.posts.filter(p=>!p.challengeType||eligible(p)).map(p=>p.text)
 const eligible=row=>row.challengeType==='both'||row.challengeType===game.rules.gameMode
 game.drawn??=[]
 game.rules.noRepeats??=false
 game.rules.samePunishment??=false
 game.usedTasks??=[]
 if(!game.posts){
 game.rules.tasks=game.rules.tasks.filter(t=>!legacy.includes(t))
 game.posts=game.rules.tasks.map(text=>({text,author:info?.host||'Host',shared:false,time:0}))
 if(!game.rules.tasks.length)game.queue=[]
 }
 // A lobby belongs to just one game. Only return player names and the caller's own seat status.
 const seats=game.seats??=[]
 const roster=()=>seats.map(s=>s.name)
 const seatKey=trusted&&id?await digest('seat:'+id):typeof seat==='string'&&seat.length>=16?await digest('temporary:'+seat):null
 const joined=()=>!!seatKey&&seats.some(s=>s.name===user&&s.key===seatKey)
 const hasTurn=()=>joined()&&seats[0]?.name===user
 const locked=()=>!!(game.started||game.participants?.length)
 const teams=()=>game.rules.gameMode==='everyone'&&game.teams?.length>=2
 const removeTeamMember=name=>{for(const t of game.teams||[]){const i=t.indexOf(name);if(i>=0)t.splice(i,1)}}
 const teamReady=()=>game.teams.filter(t=>t.some(n=>roster().includes(n))).length>=2&&roster().every(n=>game.teams.some(t=>t.includes(n)))
 const advance=()=>{
 if(seats.length>1)seats.push(seats.shift())
 game.turn=(game.turn||1)+1
 game.round={}
 }
 const participants=()=>game.participants?.length?game.participants:names
 const beginSpin=(kind,indices,sizes)=>{
 const start=Date.now()+1700+(kind==='coin'?(game.bonuses?9100:10100):0)
 game.spin={id:crypto.randomUUID(),kind,start,end:start+4100,indices,sizes,by:user}
 }
 const spinning=game.spin&&Date.now()<game.spin.end
 const adding=kind==='punishment'&&['add','import'].includes(action)
 const pick=arr=>arr[Math.floor(Math.random()*arr.length)]
 const score=n=>game.scores.find(s=>s.name===n)?.points||0
 const event=text=>{game.history.unshift(text);game.history.length=Math.min(12,game.history.length)}
 async function scoreRound(r,players,results,end){
 game.recap??={rounds:0,passes:0,forfeits:0};game.recap.rounds++
 const task=rows.find(x=>x.id===r.item).mission
 let reached=false
 players.forEach((name,i)=>{
 if(end&&!r.clips.some(c=>c.players.includes(name)))return
 let s=game.scores.find(s=>s.name===name)
 if(!s){s={name,points:0};game.scores.push(s)}
 const passed=results[i]
 game.recap.attempts=(game.recap.attempts||0)+1
 game.recap.records??=[]
 let stat=game.recap.records.find(s=>s.name===name)
 if(!stat){stat={name,attempts:0,passed:0,streak:0,best:0};game.recap.records.push(stat)}
 stat.attempts++;stat.passed+=Number(passed);stat.streak=passed?stat.streak+1:0;stat.best=Math.max(stat.best,stat.streak)
 if(passed)game.recap.passes++
 const delta=passed?(game.rules.weights[r.item]||(r.competition?3:1)):r.competition?0:-Math.min(s.points,game.rules.loss)
 s.points+=delta
 if(!r.teams)event(name+' · '+(passed?'Completed +':'Failed ')+delta+' · '+task)
 if(!passed&&!r.competition&&roster().includes(name)&&eligibleTasks().length&&['fail','both'].includes(game.rules.when))game.queue.push(name)
 if(passed&&game.rules.auto&&s.points>=game.rules.target)reached=true
 })
 if(r.teams)r.teams.filter(t=>!end||r.clips.some(c=>c.players.includes(t.members[0]))).forEach((t,i)=>event('Team '+t.number+' · '+(results[players.indexOf(t.members[0])]?'Completed':'Failed')+' · '+task))
 advance()
 if(reached||end)await endRounds(reached?'target':'host')
 }
 async function endRounds(reason){
 delete game.reading
 const number=game.number||1
 const proofs=(await q('SELECT e.id,e.media,e.owner,e.mission,a.mission AS deck FROM evidence e JOIN assignments a ON a.club=e.club AND a.owner=e.owner AND a.day=? WHERE e.club=? ORDER BY e.created', 'deck:'+number,key).all()).results
 const items=[]
 for(const e of proofs){
 const slot=Number(privateTask.exec(e.mission)?.[2])-1
 if(!Number.isInteger(slot)||e.mission!==secretCaption(number,slot)||!participants().includes(e.owner)||game.secretDone?.some(d=>d.name===e.owner&&d.slot===slot)||items.some(i=>i.owner===e.owner&&i.slot===slot))continue
 const text=SECRET_POOL[JSON.parse(e.deck)[slot]]
 if(text)items.push({id:e.id,owner:e.owner,media:e.media,slot,text,votes:[]})
 }
 game.regular=participants().map(name=>({name,points:score(name)}))
 if(!items.length||!roster().length)return finish(reason)
 game.jury={opens:Date.now()+5000,reason,items,waiting:game.queue}
 game.queue=[];game.started=false;game.round={}
 }
 async function settle(){
 const j=game.jury
 const valid=new Set((await q('SELECT id FROM evidence WHERE club=?',key).all()).results.map(e=>e.id))
 if(j.normal){
 game.recap??={rounds:0,passes:0,forfeits:0}
 game.recap.photos??=[]
 for(const item of j.items)if(item.keep&&valid.has(item.id))game.recap.photos.push({id:item.id,owner:item.owner,round:game.recap.rounds+1})
 const r=game.round,players=r.players||[r.player]
 let winner
 if(j.competition){
 j.results.fill(false)
 const eligible=j.items.filter(i=>valid.has(i.id))
 const high=Math.max(...eligible.map(i=>i.votes.length))
 const best=eligible.filter(i=>i.votes.length===high)
 if(best.length&&high>0){
 winner=pick(best)
 const label=r.teams?'Team '+r.teams.find(t=>t.members.includes(winner.players[0])).number:winner.players[0]
 game.contestResult=label+' won · '+high+' vote'+(high===1?'':'s')+' · +'+(game.rules.weights[r.item]||3)+' pts'+(best.length>1?' · Random tiebreak':'')
 }else game.contestResult='No votes counted · No winner'
 }
 for(const item of j.items){
 const passed=j.competition?item===winner:valid.has(item.id)&&item.votes.filter(v=>!v.yes).length*2<=roster().filter(n=>n!==item.owner).length
 players.forEach((name,i)=>{if(item.players.includes(name))j.results[i]=passed})
 }
 delete game.jury
 await scoreRound(r,players,j.results,j.end)
 if(j.competition)event(game.contestResult)
 return
 }
 game.bonuses=[]
 game.recap??={rounds:0,passes:0,forfeits:0}
 game.recap.secrets=0
 for(const item of j.items){
 const yes=item.votes.filter(v=>v.yes).length,no=item.votes.length-yes
 const points=valid.has(item.id)&&yes>no?game.rules.secretPoints:0
 game.bonuses.push({name:item.owner,slot:item.slot,yes,no,points})
 if(!points)continue
 game.recap.secrets++
 for(const name of (teams()?game.teams.find(t=>t.includes(item.owner))||[]:[item.owner])){
 let row=game.scores.find(r=>r.name===name)
 if(!row){row={name,points:0};game.scores.push(row)}
 row.points+=points
 }
 }
 game.queue=j.waiting
 delete game.jury
 finish(j.reason)
 }
 function finish(reason){
 game.started=false;game.ended=true;game.finishReason=reason;game.finishedAt=Date.now()
 game.final=participants().map(name=>({name,points:score(name)})).sort((a,b)=>b.points-a.points)
 const top=game.final[0].points
 if(eligibleTasks().length&&['end','both'].includes(game.rules.when)){
 const losers=game.final.filter(s=>s.points<top&&roster().includes(s.name)&&!game.queue.includes(s.name))
 while(losers.length&&game.queue.length<game.rules.count){
 const tied=losers.filter(s=>s.points===losers.at(-1).points)
 const next=pick(tied)
 if(tied.length===2&&game.rules.count-game.queue.length===1&&game.final.filter(s=>s.points===next.points&&roster().includes(s.name)).length===2){
 beginSpin('coin',[],[])
 game.flip={faces:tied.map(s=>s.name),side:tied.indexOf(next)}
 event('Coin flip · '+game.flip.faces.join(' vs ')+' · '+next.name+' gets the punishment')
 }
 game.queue.push(next.name);losers.splice(losers.indexOf(next),1)
 }
 }
 game.round={}
 }
 const deleting=action==='deleteEntry'
 const editing=action==='editChallenge'||action==='editPunishment'
 const departing=action==='leaveGroup'||action==='removeMember'
 let departureWrites
 let deleteMission
 const previousClips=game.round.clips
 const ballot=['expireVote','secretVote','roundVote','closeVoting'].includes(action)
 if(action==='claimSecret')return fail('Proof is scored by vote at the end.')
 if(departing||editing||deleting||adding||ballot||['ready','setTeams','chooseTeam','randomTeams','setMode','sit','leave','remove','start','pass','settings','draw','answer','end','punish','skip','restart','newGame','cancelGame','cancel'].includes(action)){
 if((deleting||['setTeams','randomTeams','removeMember','setMode','start','pass','remove','settings','end','restart','newGame','cancelGame','cancel'].includes(action))&&!isHost)return fail('Only the host can do this.')
 // A team pick only moves the requesting seat. Reapply it to the latest roster
 // in the same open lobby, retaining the revision check on the database write.
 const sameLobby=openingId&&openingId===game.openLobby?.id
 if(openingId&&!sameLobby&&['chooseTeam','setTeams','randomTeams'].includes(action))return fail('That lobby has closed.')
 const enablingTeams=action==='setTeams'&&teamCount===2&&!game.teams?.length
 const canMerge=sameLobby&&!locked()&&(enablingTeams||action==='chooseTeam'&&joined())
 if(!adding&&!canMerge&&version!==revision)return fail('The game changed. Refresh and try again.')
 if(game.reading&&Date.now()>=game.reading.until)delete game.reading
 if(action==='ready'){
 if(!joined()||!game.started)return fail('Join the live game first.')
 if(game.reading&&!game.reading.ready.includes(user))game.reading.ready.push(user)
 }
 if(game.reading&&roster().every(n=>game.reading.ready.includes(n)))delete game.reading
 if(game.reading&&['draw','pass'].includes(action))return fail('Give everyone time to read their secret missions.')
 const r=game.round
 if(!departing&&!editing&&!deleting&&!adding&&game.queue.length&&!['restart','cancelGame','punish','skip'].includes(action))return fail('Finish or skip the punishment first.')
 if(!departing&&!editing&&!deleting&&!adding&&game.ended&&!['restart','newGame','punish','skip'].includes(action))return fail('Game over.')
 if(spinning)return fail('Wait for the wheels to stop.')
 if(game.jury&&!ballot)return fail('Finish the vote first.')
 if(ballot){
 const j=game.jury
 if(!j||Date.now()<j.opens)return fail('Voting is not open.')
 const now=Date.now()
 if(action==='expireVote'){
 if(!j.normal||j.competition||!j.deadline||now<j.deadline||(!joined()&&!isHost))return fail('Voting is still open.')
 }else if(action==='closeVoting'){
 if(j.normal&&!j.competition&&j.deadline||!isHost||now<(j.competition?j.deadline:j.opens)+60000)return fail('Voting is still open.')
 }else{
 if((action==='roundVote')!==!!j.normal)return fail('This vote has closed.')
 const item=j.items.find(i=>i.id===entryId)
 if(!item||!joined()||![1,-1].includes(mode))return fail('Invalid ballot.')
 if(j.competition){
 if(now<j.deadline||mode!==1||j.items.some(i=>i.votes.some(v=>v.name===user)))return fail('Wait for all entries. One vote per person.')
 }else{
 if(item.owner===user||item.votes.some(v=>v.name===user))return fail('You cannot vote on this entry.')
 if(j.normal&&item.voteAt&&(now<item.voteAt||now>=item.voteAt+10000))return fail('This voting window is closed.')
 }
 item.votes.push({name:user,yes:mode===1})
 }
 const complete=j.competition?j.items.reduce((n,i)=>n+i.votes.length,0)===roster().length:j.items.every(i=>roster().every(n=>n===i.owner||i.votes.some(v=>v.name===n)))
 if(action==='closeVoting'||action==='expireVote'||complete)await settle()
 }
 if(action==='editPunishment'){
 const index=game.posts.findIndex(post=>post.text===entryId)
 const post=game.posts[index]
 if(!post||game.rules.tasks[index]!==entryId)return fail('That punishment is no longer on the wheel.')
 if(!isHost&&post.author!==user)return fail('Only the author or host can edit this punishment.')
 const text=clean(mission,120).replace(/[\r\n]+/g,' ')
 if(!text)return fail('Enter a punishment of 1–120 characters.')
 if(text!==entryId&&game.rules.tasks.includes(text))return fail('Already on your wheel.')
 Object.assign(post,{text,challengeType,filters})
 game.rules.tasks[index]=text
 game.usedTasks=game.usedTasks.map(t=>t===entryId?text:t)
 }
 if(action==='editChallenge'){
 const row=rows.find(x=>x.id===entryId)
 if(!row||(!isHost&&row.author!==user))return fail('Only the author or host can edit this challenge.')
 if(r.item===entryId)return fail('Finish or cancel the current draw first.')
 const text=clean(mission,200)
 if(!text)return fail('Enter a challenge of up to 200 characters.')
 if(rows.some(x=>x.id!==entryId&&x.mission===text))return fail('Already on your wheel.')
 deleteMission=q('UPDATE missions SET mission=?,challengeType=?,filters=? WHERE changes()=1 AND club=? AND id=?',text,challengeType,encoded,key,entryId)
 if(!!row.filters?.competition!==!!filters.competition)delete game.rules.weights[row.id]
 Object.assign(row,{mission:text,challengeType,filters})
 }
 if(deleting){
 if(kind==='challenge'){
 const index=rows.findIndex(row=>row.id===entryId&&row.mission===mission)
 if(index<0)return fail('That challenge is no longer on this wheel.')
 rows.splice(index,1)
 delete game.rules.weights[entryId]
 if(game.rules.overrides)delete game.rules.overrides[entryId]
 game.drawn=game.drawn.filter(id=>id!==entryId)
 if(r.item===entryId)game.round={}
 deleteMission=q('DELETE FROM missions WHERE changes()=1 AND club=? AND id=? AND mission=?',key,entryId,mission)
 }else if(kind==='punishment'){
 const index=game.rules.tasks.indexOf(mission)
 if(index<0)return fail('That punishment is no longer on this wheel.')
 game.rules.tasks.splice(index,1)
 game.posts.splice(index,1)
 if(!game.rules.tasks.length)game.queue=[]
 }else return fail('Choose a wheel entry.')
 }
 if(departing){
 const leaving=action==='leaveGroup'
 const who=leaving?user:player
 const current=people.find(p=>p.label===who)
 if(!current)return fail('That person is no longer a member.')
 if(!leaving&&(who===user||current.nick===info?.host))return fail('Use Leave group to leave as host.')
 if(leaving&&!isHost&&!trusted&&!joined()&&(!info?.proof||leaveToken!==await digest(JSON.stringify([info.proof,key,nick,seat]))))return fail('Sign in again before leaving this group.')
 const transfer=current.nick===info?.host
 if(transfer&&!isHost)return fail('Sign in with the host key to leave as host.')
 let successor,proof
 if(transfer&&names.length>1){
 successor=people.find(p=>p.label===player&&p.label!==who)
 if(!successor||!validKey(newKey))return fail('Choose another group member and an 8–100 character host key, different from the group code.')
 proof=await makeProof(newKey)
 }
 const i=seats.findIndex(s=>s.name===who)
 if(i>=0)seats.splice(i,1)
 game.queue=game.queue.filter(n=>n!==who)
 if(!game.ended){
 if(i===0||r.player===who||r.players?.includes(who))game.round={}
 game.participants=game.participants?.filter(n=>n!==who)||[]
 game.scores=game.scores.filter(s=>s.name!==who)
 removeTeamMember(who)
 if(seats.length<2||teams()&&!teamReady()){game.started=false;game.round={}}
 }
 names.splice(names.indexOf(who),1)
 departureWrites=[q('DELETE FROM members WHERE changes()=1 AND club=? AND nick=?',key,current.nick)]
 if(successor)departureWrites.push(q('UPDATE trips SET host=?,proof=? WHERE changes()=1 AND club=?',successor.nick,proof,key))
 departureWrites.push(q('DELETE FROM devices WHERE changes()=1 AND club=? AND (nick=? OR nick=? COLLATE NOCASE)',key,who,current.nick))
 }
 if(['setTeams','chooseTeam','randomTeams'].includes(action)){
 if(locked()||game.rules.gameMode!=='everyone')return fail('Set up teams before starting Everyone mode.')
 if(action==='setTeams'){
 if(teamCount!==0&&(!Number.isInteger(teamCount)||teamCount<2||teamCount>Math.max(2,names.length)))return fail('Choose between two teams and the number of group members.')
 game.teams=Array.from({length:teamCount},(_,i)=>game.teams?.[i]||[])
 }else if(!teams())return fail('Enable teams first.')
 else if(action==='chooseTeam'){
 if(!joined()||!Number.isInteger(team)||team<0||team>=game.teams.length)return fail('Join the lobby and choose a team.')
 removeTeamMember(user)
 game.teams[team].push(user)
 }else{
 const shuffled=roster()
 if(shuffled.length<game.teams.length)return fail('Join with at least one player per team.')
 for(let i=shuffled.length-1;i>0;i--){
 const j=Math.floor(Math.random()*(i+1))
 ;[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]
 }
 game.teams=game.teams.map(()=>[])
 shuffled.forEach((name,i)=>game.teams[i%game.teams.length].push(name))
 }
 }
 if(action==='sit'){
 if(openingId&&game.openLobby?.id!==openingId)return fail('That lobby has closed. Check Play for the latest game.')
 if(teams()&&locked()&&!game.teams.some(t=>t.includes(user)))return fail('Teams are locked until the next game.')
 if(!seatKey)return fail('Reload the page and join again.')
 if(seats.some(s=>s.name===user))return fail('This name is already in the lobby. The host can remove a disconnected player.')
 if(!seats.length&&!locked()&&!game.openLobby)game.openLobby={id:crypto.randomUUID(),by:user}
 seats.push({name:user,key:seatKey})
 if(game.started&&!game.participants.includes(user))game.participants.push(user)
 }
 if(action==='leave'||action==='remove'){
 if(action==='leave'&&!joined())return fail('You are not in the lobby.')
 const who=action==='leave'?user:player
 const index=seats.findIndex(s=>s.name===who)
 if(index<0)return fail('That player has left.')
 if(game.started&&(r.item||r.player)&&(who===r.player||r.players?.includes(who)||index===0))return fail('Record or cancel the current draw first.')
 seats.splice(index,1)
 if(!locked())removeTeamMember(who)
 if(game.started&&(seats.length<2||teams()&&!teamReady()))game.started=false
 }
 if(action==='start'){
 if(game.started)return fail('The game is already live.')
 if(seats.length<2)return fail('At least two players must join the lobby.')
 if(teams()&&(!teamReady()||!locked()&&game.teams.some(t=>!t.length)))return fail('Everyone must pick a team and each team needs a player.')
 if(!rows.some(eligible))return fail('Add a challenge for this mode before starting.')
 if(!locked()&&game.rules.secretCount)game.reading={until:Date.now()+45000,ready:[]}
 game.started=true
 game.turn=game.turn||1
 game.participants=[...new Set([...(game.participants||[]),...game.scores.map(s=>s.name),...roster()])]
 }
 if(['draw','answer','pass','end'].includes(action)&&!game.started&&!(action==='end'&&game.participants?.length))return fail('The host needs to start the game first.')
 if(action==='pass'){
 if(r.item||r.player)return fail('Finish or cancel the draw before passing.')
 advance()
 }
 if(action==='draw'&&!hasTurn())return fail('Wait for your turn to spin.')
 if(action==='answer'&&!hasTurn()&&!isHost)return fail('Only the spinner or host can record this result.')
 if(action==='punish'&&(!joined()||game.queue[0]!==user))return fail('Only the player due for punishment can spin.')
 if(action==='skip'&&!isHost&&!(joined()&&game.queue[0]===user))return fail('Only the selected player or host can handle this punishment.')
 if(adding){
 const text=clean(mission,120).replace(/[\r\n]+/g,' ')
 if(!text)return fail('Enter a punishment of 1–120 characters.')
 if(game.rules.tasks.includes(text))return fail('Already on your wheel.')
 if(game.rules.tasks.length>=100)return fail('Wheel full. Ask the host to remove an entry.')
 if(action==='import'&&!await q('SELECT 1 FROM ('+publicTasks+') WHERE mission=? AND challengeType=? AND filters=? LIMIT 1',text,challengeType,encoded).first())return fail('This suggestion is unavailable.')
 game.posts.push({text,challengeType,filters,author:user,shared:action==='add'&&shared===true,time:Date.now()})
 game.rules.tasks.push(text)
 }
 if(action==='setMode'){
 if(game.started||game.participants?.length)return fail('Choose the mode before starting the game.')
 if(!['everyone','individual'].includes(mode))return fail('Choose a game mode.')
 if(mode==='individual')game.teams=[]
 game.rules.gameMode=mode
 }
 if(action==='settings'){
 const {gameMode=game.rules.gameMode,target,auto,when,count,loss,weights,tasks=game.rules.tasks,samePunishment=game.rules.samePunishment,noRepeats=game.rules.noRepeats}=options||{}
 if(!['everyone','individual'].includes(gameMode))return fail('Choose a game mode.')
 if(gameMode!==game.rules.gameMode&&(game.started||game.participants?.length))return fail('Change mode before starting a game.')
 if(typeof samePunishment!=='boolean')return fail('Choose a punishment mode.')
 if(typeof noRepeats!=='boolean')return fail('Choose whether to allow repeats.')
 const valid=(n,max)=>Number.isInteger(n)&&n>=1&&n<=max
 if(!valid(target,9999)||typeof auto!=='boolean'||!['fail','end','both','off'].includes(when)||!valid(count,100)||!Number.isInteger(loss)||loss<0||loss>100||!Array.isArray(tasks)||tasks.length>100||!tasks.every(t=>clean(t,120)))return fail('Check settings. Use up to 100 punishments of up to 120 characters each.')
 const values={}
 for(const row of rows){
 const v=weights?.[row.id]??game.rules.weights[row.id]??(row.filters?.competition?3:1)
 if(!valid(v,100))return fail('Choose 1–100 points for each challenge.')
 values[row.id]=v
 }
 if(auto&&names.some(n=>score(n)>=target))return fail('Choose a target above the leading score or end the game manually.')
 const secretCount=options.secretCount??game.rules.secretCount
 const secretPoints=options.secretPoints??game.rules.secretPoints
 if(!Number.isInteger(secretCount)||secretCount<0||secretCount>100||!valid(secretPoints,100))return fail('Choose 0–100 missions and 1–100 points each.')
 if(locked()&&(secretCount!==game.rules.secretCount||secretPoints!==game.rules.secretPoints))return fail('Choose secret mission settings before starting.')
 const preset=options?.preset||''
 if(preset&&(!['classic','quick','teams','week'].includes(preset)||locked()))return fail('Choose a preset before the game starts.')
 if(preset==='teams'&&gameMode!=='everyone')return fail('Teams require Everyone mode.')
 if(preset)game.teams=preset==='teams'?[[],[]]:[]
 const timer=options.timer??game.rules.timer??'off'
 const seconds=options.seconds??game.rules.seconds??60
 if(!['off','suggested','fixed'].includes(timer)||!valid(seconds,3600))return fail('Check timer settings.')
 const overrides={}
 const requested=options.overrides??game.rules.overrides??{}
 for(const row of rows){
 const n=requested[row.id]
 if(n==null)continue
 if(n!==0&&!valid(n,3600))return fail('Timers must be 0–3600 seconds.')
 overrides[row.id]=n
 }
 const unique=[...new Set(tasks.map(t=>clean(t,120)))]
 game.posts=unique.map(text=>game.posts.find(p=>p.text===text)||{text,author:user,shared:false,time:Date.now()})
 if(gameMode==='individual')game.teams=[]
 game.rules={gameMode,secretCount,secretPoints,timer,seconds,overrides,samePunishment,noRepeats,target,auto,when,count,loss,weights:values,tasks:unique}
 }
 if(action==='draw'){
 if(game.rules.gameMode==='everyone'){
 if(mode!==1)return fail('Spin the challenge wheel only.')
 r.players=teams()?game.teams.flat():roster()
 if(teams())r.teams=game.teams.map((members,i)=>({number:i+1,members:[...members]})).filter(t=>t.members.length)
 }
 if(![0,1,2].includes(mode)||r.player&&r.item||mode===2&&(r.player||r.item)||mode===0&&r.player||mode===1&&r.item)return fail('Finish the current draw first.')
 const used=new Set(game.drawn)
 const pool=rows.filter(row=>eligible(row)&&(!game.rules.noRepeats||!used.has(row.id)))
 if(!r.item&&!pool.length)return fail('No challenges left. Add a challenge or ask the host to allow repeats.')
 if(mode!==1)r.player=pick(roster())
 if(mode!==0){
 delete game.contestResult
 r.item=pick(pool).id
 if(rows.find(x=>x.id===r.item).filters.competition)r.competition=true
 if(!used.has(r.item)){game.drawn.push(r.item);r.firstDraw=true}
 }
 beginSpin('draw',[mode===1?null:roster().indexOf(r.player),mode===0?null:pool.findIndex(x=>x.id===r.item)],[seats.length,pool.length])
 if(r.item&&(r.player||r.players)){
 r.proofKey=crypto.randomUUID()
 const rules=game.rules
 const seconds=rules.overrides?.[r.item]??(rules.timer==='fixed'?rules.seconds:rows.find(x=>x.id===r.item)?.filters.seconds)
 if(rules.timer&&rules.timer!=='off'&&seconds)r.deadline=game.spin.end+seconds*1000
 }
 }
 if(action==='cancel'){
 if(r.firstDraw)game.drawn=game.drawn.filter(id=>id!==r.item)
 game.round={}
 }
 if(r.competition&&action==='answer'&&!(r.clips?.length>=2))return fail('At least two entries are needed for a competition.')
 if(action==='answer'||action==='end'&&r.clips?.length){
 if(r.competition&&r.clips.length<2)return fail('Cancel this draw or collect two entries before ending.')
 if(action==='end')completed=r.teams?r.teams.map(()=>false):r.players?r.players.map(()=>false):false
 const players=r.players||(r.player?[r.player]:[])
 let results=r.players?completed:[completed]
 if(r.teams){
 if(!Array.isArray(completed)||completed.length!==r.teams.length||!completed.every(v=>typeof v==='boolean'))return fail('Record one result per team.')
 results=players.map(n=>completed[r.teams.findIndex(t=>t.members.includes(n))])
 }
 if(!r.item||!players.length||!Array.isArray(results)||results.length!==players.length||!results.every(v=>typeof v==='boolean'))return fail('Record a result for each player.')
 if(r.clips?.length){
 const text=rows.find(x=>x.id===r.item).mission
 let cursor=Date.now()+1800
 const items=r.clips.map(c=>{
 const start=cursor, voteAt=start+(c.duration||5)*1000
 cursor=voteAt+(r.competition?0:10000)
 return {...c,text,votes:[],start,voteAt}
 })
 game.jury={normal:true,competition:!!r.competition,deadline:cursor,opens:Date.now(),end:action==='end',results,items}
 }else await scoreRound(r,players,results,false)
 }else if(action==='end')await endRounds('host')
 const opening=action==='newGame'
 const cancelling=action==='cancelGame'
 if(opening){
 if(!seatKey)return fail('Refresh the page to open a lobby.')
 if(!game.ended&&(locked()||seats.length||game.openLobby))return fail('There is already a game or lobby open.')
 }
 if(cancelling&&!locked()&&!seats.length&&!game.openLobby)return fail('There is no open game to cancel.')
 if(action==='restart'||cancelling||opening&&game.ended){
 const archive=game.ended||locked()||action==='restart'
 game.rules.gameMode='everyone'
 seats.length=0
 const board=game.final||participants().map(name=>({name,points:score(name)})).sort((a,b)=>b.points-a.points)
 if(archive)snapshot=JSON.stringify({recap:game.recap,cancelled:cancelling,teams:game.teams,number:game.number||1,ended:game.ended===true,finishReason:game.finishReason,finishedAt:game.finishedAt,board,target:game.rules.target,history:game.history,player:r.player,mission:rows.find(m=>m.id===r.item)?.mission,queue:game.queue})
 Object.assign(game,{contestResult:null,reading:null,regular:null,bonuses:null,secretDone:[],recap:null,teams:[],usedTasks:[],flip:null,drawn:[],started:false,seats,participants:[],spin:null,turn:1,number:(game.number||1)+(archive?1:0),scores:[],history:[],ended:false,finishReason:null,finishedAt:null,final:null,round:{},queue:[],last:null})
 delete game.openLobby
 }
 if(opening){
 game.recap={rounds:0,passes:0,forfeits:0}
 game.openLobby={id:crypto.randomUUID(),by:user,persistent:true}
 seats.push({name:user,key:seatKey})
 }
 if(['punish','skip'].includes(action)){
 if(!game.queue.length)return fail('No punishment due.')
 if(action==='punish'){
 const shared=game.ended&&game.rules.samePunishment
 const pool=eligibleTasks().filter(t=>!game.usedTasks.includes(t))
 if(!pool.length)return fail('Add another punishment or skip this turn.')
 const who=game.queue.splice(0,shared?game.queue.length:1).join(', ')
 const index=Math.floor(Math.random()*pool.length)
 const task=pool[index]
 game.last={who,index,task}
 game.recap??={rounds:0,passes:0,forfeits:0};game.recap.forfeits++;game.recap.lastForfeit=who+' · '+task
 if(game.ended&&!shared)game.usedTasks.push(task)
 beginSpin('punish',[null,null,index],[0,0,pool.length])
 game.spin.tasks=pool
 event(who+' · '+task)
 }else event(game.queue.shift()+' · Skipped punishment')
 }
 if((!seats.length&&!game.openLobby?.persistent)||locked()||game.ended)delete game.openLobby
 if(game.reading&&roster().every(n=>game.reading.ready.includes(n)))delete game.reading
 const state=JSON.stringify(game)
 const write=saved?q('UPDATE games SET state=?,revision=revision+1 WHERE club=? AND revision=?',state,key,revision):q('INSERT OR IGNORE INTO games(club,revision,state) VALUES(?,1,?)',key,state)
 // Only archive if the preceding revision-checked write succeeded in this transaction.
 const result=departureWrites?(await DB.batch([write,...departureWrites]))[0]:deleteMission?(await DB.batch([write,deleteMission]))[0]:snapshot?(await DB.batch([write,q('INSERT INTO archives(id,club,saved_at,snapshot) SELECT ?,?,?,? WHERE changes()=1',crypto.randomUUID(),key,Date.now(),snapshot)]))[0]:await write.run()
 if(!result.meta.changes)return fail('The game changed. Refresh and try again.')
 revision++
 if(previousClips&&game.round.clips!==previousClips){
 for(const clip of previousClips){
 if(game.recap?.photos?.some(p=>p.id===clip.id))continue
 try{await BUCKET.delete('proof/'+key+'/'+clip.id);await q('DELETE FROM evidence WHERE club=? AND id=?',key,clip.id).run()}catch{}
 }
 }
 if(snapshot){
 const archived=JSON.parse(snapshot)
 if(!archived.ended)await removePhotos(archived.recap?.photos)
 const expired=(await q('SELECT id,mission FROM evidence WHERE club=?',key).all()).results.filter(e=>Number(privateTask.exec(e.mission)?.[1])<game.number)
 for(const e of expired){
 try{await BUCKET.delete('proof/'+key+'/'+e.id);await q('DELETE FROM evidence WHERE club=? AND id=?',key,e.id).run()}catch{}
 }
 }
 if(action==='leaveGroup'){cookie('',0);return reply({left:true})}
 }
 if(action==='create'||action==='join'){
 const writes=[q('DELETE FROM devices WHERE expires<=? OR id=?',Date.now(),id||'')]
 if(remember===true){
 const secret=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('')
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},await inviteKey(secret),new TextEncoder().encode(code))
 const invite=btoa(String.fromCharCode(...iv,...new Uint8Array(encrypted)))
 const age=365*86400
 writes.push(q('INSERT INTO devices(id,club,nick,admin,expires,invite) VALUES(?,?,?,?,?,?)',await digest(secret),key,user,Number(isHost),Date.now()+age*1000,invite))
 cookie(secret,age)
 }else if(id)cookie('',0)
 if(remember===true||id)await DB.batch(writes)
 }
 const archives=(await q('SELECT id,saved_at,snapshot FROM archives WHERE club=? ORDER BY saved_at DESC,rowid DESC',key).all()).results.map(a=>({id:a.id,date:a.saved_at,...JSON.parse(a.snapshot)}))
 const lobby={players:roster(),joined:joined(),myTurn:hasTurn(),started:!!game.started,turn:game.turn||1}
 if(game.jury){
 const {opens,items}=game.jury
 game.jury={competition:!!game.jury.competition,deadline:game.jury.deadline,normal:!!game.jury.normal,opens,hidden:Date.now()<opens,items:Date.now()>=opens&&(joined()||isHost)?items.map(({votes,...i})=>({...i,cast:votes.length,needed:roster().filter(n=>n!==i.owner).length,mine:votes.some(v=>v.name===user)})):[]}
 }
 if(game.round.clips)game.round.clips=game.round.clips.map(({owner,media,players})=>({owner,media,players}))
 delete game.secretDone
 delete game.seats
 return reply({hostName:people.find(p=>p.nick===info?.host)?.label,leaveToken:info?.proof&&['join','create'].includes(action)?await digest(JSON.stringify([info.proof,key,nick,seat])):undefined,serverTime:Date.now(),lobby,totals:leaderboards(names,game,archives,Date.now()),archives,signedIn:true,inviteCode:restoring?code:undefined,game,revision,rows,names,isHost,outing:JSON.parse(info?.outing||'null'),trip:info?{...(info.starts?{starts:info.starts}:{}),...(info.purpose?{purpose:info.purpose}:{}),destination:info.destination,timing:info.timing,scene:info.scene}:{},title:club.title,user})
}}
