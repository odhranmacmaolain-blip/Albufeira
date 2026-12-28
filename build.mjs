import fs from 'node:fs'
fs.mkdirSync('dist/server',{recursive:true})
const SECRET_POOL=fs.readFileSync('secret-missions.txt','utf8').trim().split(/\r?\n/)
if(SECRET_POOL.length!==100||new Set(SECRET_POOL).size!==100||SECRET_POOL.some(x=>!x.trim()))throw Error('Expected 100 distinct secret missions')
const assets={INVITE_PNG:fs.readFileSync('invite-image.b64','utf8').trim(),SECRET_POOL,HTML:fs.readFileSync('index.html','utf8'),QR:fs.readFileSync('vendor/qrcode.js','utf8'),ICONS:JSON.parse(fs.readFileSync('icons.json','utf8'))}
// Extract the same public choices used by the live wheels at build time.
assets.PLACES=new Function(assets.HTML.slice(assets.HTML.indexOf('const mallorcaFood='),assets.HTML.indexOf('function destinationFor('))+';return {destinations,outingTypes}')()
const prefix=Object.entries(assets).map(([name,value])=>'const '+name+'='+JSON.stringify(value)+';').join('\n')
fs.writeFileSync('dist/server/index.js',prefix+'\n'+fs.readFileSync('worker.mjs','utf8'))
