import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {zipSync} from '../vendor/addons/libs/fflate.module.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const output=path.join(root,'public');
const websiteFiles=['index.html','app.js','style.css','assets','vendor'];
await mkdir(output,{recursive:true});
for(const name of websiteFiles)await cp(path.join(root,name),path.join(output,name),{recursive:true});
const entries={};
async function addFiles(relative){const {readdir}=await import('node:fs/promises');for(const entry of await readdir(path.join(root,relative),{withFileTypes:true})){const name=path.posix.join(relative,entry.name);if(entry.isDirectory())await addFiles(name);else entries[name]=new Uint8Array(await readFile(path.join(root,name)));}}
for(const name of ['index.html','app.js','style.css','server.mjs','package.json','Start Viewer.cmd','README.txt'])entries[name]=new Uint8Array(await readFile(path.join(root,name)));
await addFiles('assets');await addFiles('vendor');
// The offline ZIP has no link to a second copy of itself.
entries['index.html']=new TextEncoder().encode(new TextDecoder().decode(entries['index.html']).replace(/<a class="download-link"[^>]*>.*?<\/a>/,''));
await mkdir(path.join(output,'downloads'),{recursive:true});
const archive=zipSync(entries,{level:6});
await writeFile(path.join(output,'downloads/pink-galaxy-viewer.zip'),archive);
await mkdir(path.join(root,'downloads'),{recursive:true});
await writeFile(path.join(root,'downloads/pink-galaxy-viewer.zip'),archive);
await writeFile(path.join(output,'.nojekyll'),'');
console.log(JSON.stringify({files:Object.keys(entries).length,zipBytes:archive.length,output}));
