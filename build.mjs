import fs from 'node:fs'
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.js','const HTML='+JSON.stringify(fs.readFileSync('index.html','utf8'))+';\n'+fs.readFileSync('worker.mjs','utf8'))
