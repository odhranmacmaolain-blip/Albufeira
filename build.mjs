import fs from 'node:fs'
fs.mkdirSync('dist/server',{recursive:true})
const assets={HTML:fs.readFileSync('index.html','utf8'),QR:fs.readFileSync('vendor/qrcode.js','utf8'),ICONS:JSON.parse(fs.readFileSync('icons.json','utf8'))}
const prefix=Object.entries(assets).map(([name,value])=>'const '+name+'='+JSON.stringify(value)+';').join('\n')
fs.writeFileSync('dist/server/index.js',prefix+'\n'+fs.readFileSync('worker.mjs','utf8'))
