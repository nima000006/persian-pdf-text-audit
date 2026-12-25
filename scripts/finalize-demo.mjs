import {readFile, writeFile} from 'node:fs/promises';
const file='dist/index.html';let html=await readFile(file,'utf8');
// Production single-file artifact explicitly forbids remote network connections.
const csp=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:; style-src 'unsafe-inline'; font-src data: blob:; img-src data: blob:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">`;
html=html.replace(/<head>/i,'<head>'+csp);
const notices=(await readFile('LICENSE','utf8'))+'\n'+(await readFile('THIRD_PARTY_NOTICES.txt','utf8'));
html+='\n<!--\n'+notices.replace(/--/g,'- -')+'\n-->\n';
await writeFile(file,html);
