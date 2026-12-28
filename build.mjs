import fs from 'node:fs'
fs.mkdirSync('dist/server',{recursive:true})
const SECRET_POOL=fs.readFileSync('secret-missions.txt','utf8').trim().split(/\r?\n/)
if(SECRET_POOL.length!==100||new Set(SECRET_POOL).size!==100||SECRET_POOL.some(x=>!x.trim()))throw Error('Expected 100 distinct secret missions')
const assets={SECRET_POOL,HTML:fs.readFileSync('index.html','utf8'),QR:fs.readFileSync('vendor/qrcode.js','utf8'),ICONS:JSON.parse(fs.readFileSync('icons.json','utf8'))}
const prefix=Object.entries(assets).map(([name,value])=>'const '+name+'='+JSON.stringify(value)+';').join('\n')
fs.writeFileSync('dist/server/index.js',prefix+'\n'+fs.readFileSync('worker.mjs','utf8'))
