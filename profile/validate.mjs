import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
const manifest=JSON.parse(await readFile(new URL('./cards/manifest.json',import.meta.url)));
const readme=await readFile(new URL('../README.md',import.meta.url),'utf8');
for(const card of manifest)for(const theme of ['light','dark']){
 const filename=card.id+'-'+theme+'.svg';
 const source=await readFile(new URL('./cards/'+filename,import.meta.url));
 const meta=await sharp(source).metadata();
 if(meta.width!==card.w||meta.height!==card.h)throw Error('Invalid dimensions: '+filename);
 await sharp(source).png().toBuffer();
 if(/<script\b|<foreignObject\b|\b(?:href|src)="https?:/i.test(source.toString()))throw Error('External or executable content: '+filename);
 if(!readme.includes('profile/cards/'+filename))throw Error('README missing '+filename);
}
console.log('Validated '+manifest.length*2+' SVGs, dimensions, rasterization and README references.');
