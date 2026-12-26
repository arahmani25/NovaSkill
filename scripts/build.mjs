import {mkdir,copyFile,cp,rm} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
await rm('dist/model.mjs',{force:true});
for(const name of ['index.html','app.js','enhancements.css'])await copyFile(name,`dist/${name}`);
await cp('generated','dist/generated',{recursive:true});
await mkdir('dist/data',{recursive:true});
await copyFile('data/novaskill-data.json','dist/data/novaskill-data.json');
await cp('assets','dist/assets',{recursive:true});
console.log('Production build complete: dist/');
