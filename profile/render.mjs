import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
import * as icons from 'simple-icons';
import subsetFont from 'subset-font';
const root=new URL('./',import.meta.url), config=JSON.parse(await readFile(new URL('config.json',root)));
const font=await readFile(new URL('../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2',root));
let data;
try{data=JSON.parse(await readFile(new URL('data/github.json',root)))}catch(e){if(e.code!=='ENOENT')throw e}
const hash=s=>createHash('sha256').update(String(s)).digest('hex');
const random=s=>parseInt(hash(s).slice(0,8),16)/0xffffffff;
const iso=d=>d.toISOString().slice(0,10);
const add=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*86400000);
if(!data){
 const end=iso(new Date()), start=iso(add(end,-364)), days=Array.from({length:365},(_,i)=>{
   const n=random('day'+i), count=i>320&&i<348?1+Math.floor(n*10):n>.57?Math.floor(n*8):0;
   return {date:iso(add(start,i)), contributionCount:count,contributionLevel:count===0?'NONE':count<3?'FIRST_QUARTILE':count<5?'SECOND_QUARTILE':count<8?'THIRD_QUARTILE':'FOURTH_QUARTILE'}
 });
 const weeks=[];for(const day of days){if(!weeks.length||new Date(day.date+'T00:00:00Z').getUTCDay()===0)weeks.push({contributionDays:[]});weeks.at(-1).contributionDays.push(day)}
 data={sample:true,stats:{commits:184,prs:14,issues:8,stars:0,repos:1,followers:0},languages:{JavaScript:{size:40,color:'#e9c65c'},Python:{size:25,color:'#72a9dc'},Go:{size:20,color:'#42c8cf'},TypeScript:{size:10,color:'#547fc4'},Other:{size:5,color:'#9299a6'}},calendar:{totalContributions:days.reduce((s,d)=>s+d.contributionCount,0),weeks}};
}
const themes={
 dark:{bg:'#07130D',border:'#1B3928',text:'#E7F9ED',muted:'#91B39B',tile:'#0D2016',accent:'#36E875',shades:['#10251A','#1A4930','#237A45','#28B957','#52F788'],portrait:['#10251A','#173E27','#205C35','#258847','#2EAE59','#45D97A','#A3FBC1']},
 light:{bg:'#F0F8F1',border:'#C4DECC',text:'#13351E',muted:'#50735A',tile:'#E5F1E7',accent:'#168140',shades:['#DCEBE0','#B1D9B9','#71BF87','#259951','#07592A'],portrait:['#164729','#286440','#44875B','#65A877','#92C79D','#B9DFC0','#E0F3E3']}
};
const glyphs={K:['10001','10010','10100','11000','10100','10010','10001'],R:['11110','10001','10001','11110','10100','10010','10001'],Y:['10001','10001','01010','00100','00100','00100','00100'],P:['11110','10001','10001','11110','10000','10000','10000'],C:['01111','10000','10000','10000','10000','10000','01111'],O:['01110','10001','10001','10001','10001','10001','01110'],N:['10001','11001','10101','10011','10001','10001','10001']};

Object.assign(glyphs,{
 A:['01110','10001','10001','11111','10001','10001','10001'],B:['11110','10001','10001','11110','10001','10001','11110'],D:['11110','10001','10001','10001','10001','10001','11110'],E:['11111','10000','10000','11110','10000','10000','11111'],F:['11111','10000','10000','11110','10000','10000','10000'],G:['01111','10000','10000','10111','10001','10001','01111'],H:['10001','10001','10001','11111','10001','10001','10001'],I:['11111','00100','00100','00100','00100','00100','11111'],J:['00111','00010','00010','00010','10010','10010','01100'],L:['10000','10000','10000','10000','10000','10000','11111'],M:['10001','11011','10101','10101','10001','10001','10001'],Q:['01110','10001','10001','10001','10101','10010','01101'],S:['01111','10000','10000','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],U:['10001','10001','10001','10001','10001','10001','01110'],V:['10001','10001','10001','10001','01010','01010','00100'],W:['10001','10001','10001','10101','10101','11011','10001'],X:['10001','10001','01010','00100','01010','10001','10001'],Z:['11111','00001','00010','00100','01000','10000','11111']
});
if(!/^[A-Za-z]{1,8}$/.test(config.name))throw Error('name must be 1–8 ASCII letters in config.json');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const fmt=n=>Number(n).toLocaleString('pt-BR');
const rect=(x,y,w,h,f,rx=4,cls='',delay=0,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"${cls?` class="${cls}" style="--d:${delay.toFixed(2)}s"`:''} ${extra}/>`;
const txt=(x,y,s,size=20,fill='currentColor',anchor='start',cls='',delay=0)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}"${cls?` class="${cls}" style="--d:${delay.toFixed(2)}s"`:''}>${esc(s)}</text>`;
const icon=(name,x,y,size,theme)=>{const i=icons[name];return i?`<g transform="translate(${x} ${y}) scale(${size/24})"><path fill="${theme.accent}" d="${i.path}"/></g>`:`<g transform="translate(${x} ${y}) scale(${size/24})" fill="none" stroke="${theme.accent}" stroke-width="1.8"><path d="M5 17h14a4 4 0 0 0 0-8 7 7 0 0 0-13-1A4.5 4.5 0 0 0 5 17Z"/></g>`};
const heading=(p,name,cmd,w=1280,sample=false)=>rect(35,31,12,12,p.accent,2)+txt(58,43,name,22,p.text)+txt(58+name.length*14+16,43,cmd,16,p.muted)+(sample?txt(w-34,43,'Sample data',15,p.muted,'end'):'');
const group=(body,cls,delay)=>`<g class="${cls}" style="--d:${delay.toFixed(2)}s">${body}</g>`;
const palette=['#D8BD6C','#70BCE5','#43C99F','#A4A5FF','#D691CB','#A5B5A9'];
const image=await sharp(new URL('avatar.jpg',root).pathname).extract(config.avatarCrop).resize(40,40,{fit:'fill'}).removeAlpha().raw().toBuffer();
const cards=[];
function card(id,w,h,alt,build,url){cards.push({id,w,h,alt,build,url})}
card('header',1280,420,'KRYPCON — Engenharia de Software, Pentest e Cloud Security',p=>{
 let b='';for(let y=0;y<40;y++)for(let x=0;x<40;x++){const i=(y*40+x)*3,v=(.2126*image[i]+.7152*image[i+1]+.0722*image[i+2])/255;const shade=Math.min(6,Math.floor(Math.pow(v,.78)*7));b+=rect(38+x*8.6,36+y*8.6,7.75,7.75,p.portrait[shade],1.3,shade?'pop':'',.18+(x+y)*.014)}
 const n=config.name.toUpperCase(), cols=n.length*6-1, cell=Math.min(18.8,785/cols), gridCols=Math.floor(820/cell), start=405, top=65;
 for(let y=0;y<9;y++)for(let x=0;x<gridCols;x++){const enabled=x>=1&&y>=1&&y<=7&&x-1<cols&&(x-1)%6<5&&glyphs[n[Math.floor((x-1)/6)]]?.[y-1]?.[(x-1)%6]==='1';b+=rect(start+x*cell,top+y*cell,cell-2.2,cell-2.2,p.shades[0],2.4);if(enabled)b+=rect(start+x*cell,top+y*cell,cell-2.2,cell-2.2,p.accent,2.4,'pop',.55+x*.026+y*.018);else if(random('pixel'+x+','+y)>.78)b+=rect(start+x*cell,top+y*cell,cell-2.2,cell-2.2,p.shades[2],2.4,'noise',x*.01)}
 b+=txt(405,286,config.role,23,p.text)+rect(405,310,12,12,p.accent,2)+txt(427,322,config.location||'github.com/'+config.username,19,p.muted);
 b+=txt(405,374,'> build. secure. repeat.',19,p.muted);
 return b;
});
card('about',1280,310,'Sobre mim — log de áreas de atuação',p=>{
 let b=heading(p,'about','git log --graph');const rows=config.about;
 b+=`<path d="M55 83 V${101+(rows.length-1)*47}" stroke="${p.accent}" stroke-width="3" stroke-dasharray="220" class="branch"/>`;
 rows.forEach((a,i)=>{const y=103+i*47;let r=rect(47,y-14,16,16,i?p.accent:p.bg,3,'',0,`stroke="${p.accent}" stroke-width="3"`)+txt(81,y,hash(a.message).slice(0,7),18,p.muted);if(!i)r+=txt(190,y,'(HEAD → main)',18,p.accent);r+=txt(i?190:377,y,a.message,19,p.text)+txt(1237,y,a.date,16,p.muted,'end');b+=group(r,'pop',.35+i*.22)});return b;
});
card('stack',1280,330,'Stack de tecnologias',p=>{
 let b=heading(p,'stack','ls ~/toolkit');config.stack.slice(0,16).forEach((t,i)=>{let x=35+(i%8)*152,y=70+Math.floor(i/8)*116;let c=rect(x,y,142,107,p.tile,9,'',0,`stroke="${p.border}"`)+icon(t.icon,x+52,y+15,38,p)+txt(x+71,y+87,t.name,16,p.text,'middle');b+=group(c,'flip',.2+i*.065)});return b;
});
card('stats',630,420,'Estatísticas do GitHub',p=>{
 let b=heading(p,'stats','git shortlog',630,data.sample);const st=data.stats, vals=[['commits',st.commits],['PRs',st.prs],['issues',st.issues],['stars',st.stars],['repos',st.repos]], max=Math.max(1,...vals.map(v=>v[1]));
 vals.forEach(([name,value],i)=>{const x=42+i*114, n=value?Math.max(1,Math.round(9*Math.log1p(value)/Math.log1p(max))):0;
 for(let j=0;j<9;j++){const y=303-j*23;b+=rect(x,y,75,19,p.shades[0],3);if(j<n)b+=rect(x,y,75,19,p.shades[Math.min(4,2+Math.floor(j/3))],3,'drop',.22+i*.13+j*.07)}
 b+=txt(x+37.5,n?293-(n-1)*23:293,fmt(value),25,p.text,'middle')+txt(x+37.5,355,name,19,p.muted,'middle')});b+=txt(36,393,'Commits / PRs / issues: últimos 12 meses',14,p.muted);return b;
});
function languageAlloc(){
 const all=Object.entries(data.languages).filter(([,v])=>v.size>0).sort((a,b)=>b[1].size-a[1].size);if(all.length>5){const other=all.splice(5);all.push(['Outras',{size:other.reduce((s,[,v])=>s+v.size,0)}])}
 const total=all.reduce((s,[,v])=>s+v.size,0);const values=all.map(([name,v],i)=>({name,raw:100*v.size/total,n:Math.floor(100*v.size/total),color:v.color||palette[i]}));let rem=100-values.reduce((s,v)=>s+v.n,0);if(values.length)for(const v of [...values].sort((a,b)=>(b.raw-b.n)-(a.raw-a.n)).slice(0,rem))v.n++;return values;
}
card('languages',630,420,'Distribuição das linguagens',p=>{
 let b=heading(p,'languages','git linguist',630,data.sample);const langs=languageAlloc();let items=langs.flatMap(l=>Array(l.n).fill(l.color));for(let i=0;i<100;i++){const x=40+i%10*25,y=87+Math.floor(i/10)*25;b+=rect(x,y,22,22,p.shades[0],3);if(items[i])b+=rect(x,y,22,22,items[i],3,'pop',.25+i*.012)}
 langs.forEach((l,i)=>{const y=103+i*40;b+=rect(321,y-15,16,16,l.color,3)+txt(348,y,l.name,17,p.text)+txt(593,y,l.n+'%',17,p.muted,'end')});if(!langs.length)b+=txt(321,115,'Sem linguagens',18,p.muted);return b+txt(40,385,'1 quadrado = 1% do código público',16,p.muted);
});
const days=data.calendar.weeks.flatMap(w=>w.contributionDays).sort((a,b)=>a.date.localeCompare(b.date));
let best=[], run=[];for(const d of days){if(d.contributionCount){if(run.length&&iso(add(run.at(-1).date,1))!==d.date)run=[];run.push(d);if(run.length>best.length)best=[...run]}else run=[]}
let current=0;for(let i=days.length-1;i>=0;i--){if(i<days.length-1&&iso(add(days[i].date,1))!==days[i+1].date)break;if(days[i].contributionCount)current++;else if(i===days.length-1)continue;else break}
const bestDates=new Set(best.map(d=>d.date)), lev=['NONE','FIRST_QUARTILE','SECOND_QUARTILE','THIRD_QUARTILE','FOURTH_QUARTILE'];
card('streak',1280,295,'Calendário anual de contribuições e sequências',p=>{
 let b=heading(p,'streak','git log --since=1.year',1280,data.sample);
 data.calendar.weeks.forEach((w,x)=>w.contributionDays.forEach(d=>{const y=new Date(d.date+'T00:00:00Z').getUTCDay(), xx=43+x*15.2, yy=91+y*18;let level=Math.max(0,lev.indexOf(d.contributionLevel));b+=rect(xx,yy,13.1,15,p.shades[level],2,level?'pop':'',.18+x*.015);if(bestDates.has(d.date))b+=rect(xx,yy,13.1,15,p.accent,2,'streak',1.1+best.findIndex(t=>t.date===d.date)*.035)}));
 b+=txt(43,252,days[0]?.date||'',15,p.muted)+txt(842,252,days.at(-1)?.date||'',15,p.muted,'end');
 const metrics=[['contribuições',fmt(data.calendar.totalContributions)],['sequência atual',current+' d'],['maior sequência',best.length+' d']];
 metrics.forEach(([k,v],i)=>{let y=83+i*59;b+=txt(900,y,k,17,p.muted)+txt(1236,y+24,v,27,p.text,'end')});if(best.length)b+=txt(1236,277,best[0].date+' → '+best.at(-1).date,13,p.muted,'end');return b;
});
card('projects',1280,78,'Projetos em destaque',p=>group(heading(p,'projects','git remote -v'),'pop',.1));
for(const [i,q] of config.projects.entries())card('project-'+(i+1),630,201,q.name+' — '+q.description,p=>{
 let b=rect(34,29,12,12,p.accent,2)+txt(57,43,q.name,24,p.text)+txt(594,43,'↗',22,p.accent,'end')+txt(35,83,q.description,17,p.muted);
 b+=rect(35,104,12,12,q.color||p.accent,6)+txt(56,116,q.language,17,p.text);let x=35;for(const tag of q.tags){let w=tag.length*10+24;b+=rect(x,145,w,33,p.tile,5,'',0,`stroke="${p.border}"`)+txt(x+12,167,tag,16,p.muted);x+=w+8}return group(b,'pop',.2);
},q.url);
for(const [i,q] of config.links.entries())card('link-'+(i+1),310,82,q.name,p=>group(icon(q.icon,24,24,33,p)+txt(73,49,q.name,20,p.text)+txt(283,49,'↗',20,p.accent,'end'),'pop',.15+i*.1),q.url);
card('footer',1280,127,'git push origin main — Everything up-to-date',p=>{
 let b=txt(35,39,'$ git push origin main',20,p.text)+txt(1240,39,'Everything up-to-date',18,p.accent,'end');for(let i=0;i<67;i++){let x=35+i*18;b+=rect(x,66,15,17,p.shades[0],2)+rect(x,66,15,17,p.shades[3+(i%7===0?1:0)],2,'pop',.2+i*.027)}return b+txt(35,108,'KRYPCON',15,p.muted)+txt(1240,108,'END OF TRANSMISSION',15,p.muted,'end');
});
const css=`svg{font-family:JetBrains,monospace}.pop,.noise,.drop,.flip,.streak{animation-delay:var(--d);transform-box:fill-box;transform-origin:center;animation-fill-mode:both}.pop{animation-name:pop;animation-duration:12s;animation-iteration-count:infinite}.drop{animation:drop 12s infinite both;animation-delay:var(--d)}.flip{animation:flip 12s infinite both;animation-delay:var(--d)}.noise{animation:noise 12s infinite both;animation-delay:var(--d);opacity:0}.streak{animation:streak 12s infinite both;animation-delay:var(--d)}.branch{animation:branch 12s infinite both}@keyframes pop{0%{opacity:0;transform:scale(.4)}7%{opacity:1;transform:scale(1)}84%{opacity:1}91%,100%{opacity:0;transform:scale(.85)}}@keyframes drop{0%{opacity:0;transform:translateY(-16px)}8%,84%{opacity:1;transform:translateY(0)}93%,100%{opacity:0}}@keyframes flip{0%{opacity:0;transform:scaleY(.1)}8%,84%{opacity:1;transform:scaleY(1)}92%,100%{opacity:0;transform:scaleY(.1)}}@keyframes noise{0%,9%{opacity:.65}18%,100%{opacity:0}}@keyframes streak{0%,9%{opacity:0}18%,75%{opacity:1}84%,100%{opacity:0}}@keyframes branch{0%{stroke-dashoffset:220}14%,84%{stroke-dashoffset:0}95%,100%{stroke-dashoffset:220}}@media(prefers-reduced-motion:reduce){.pop,.drop,.flip,.branch,.streak{animation:none;opacity:1;transform:none;stroke-dashoffset:0}.noise{animation:none;opacity:0}}`;
await mkdir(new URL('cards/',root),{recursive:true});
for(const c of cards)for(const [name,p] of Object.entries(themes)){
 const body=c.build(p);const chars=[...new Set([...body.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>')+c.alt+' ↗→•—$%'])].join('');
 const subset=await subsetFont(font,chars,{targetFormat:'woff2'});
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${c.w}" height="${c.h}" viewBox="0 0 ${c.w} ${c.h}" role="img" aria-label="${esc(c.alt)}"><title>${esc(c.alt)}</title><style>@font-face{font-family:JetBrains;src:url(data:font/woff2;base64,${subset.toString('base64')}) format('woff2')}${css}</style>${rect(1,1,c.w-2,c.h-2,p.bg,17,'',0,`stroke="${p.border}" stroke-width="2"`)}${body}</svg>`;
 await writeFile(new URL('cards/'+c.id+'-'+name+'.svg',root),svg);
}
function picture(c,preview=false){let size=c.w===1280?'100%':c.w===630?'49%':'23%';let paths=preview?'cards/':'profile/cards/';const img=`<picture><source media="(prefers-color-scheme: dark)" srcset="${paths+c.id}-dark.svg"><source media="(prefers-color-scheme: light)" srcset="${paths+c.id}-light.svg"><img src="${paths+c.id}-dark.svg" width="${size}" alt="${esc(c.alt)}"></picture>`;return c.url?`<a href="${esc(c.url)}">${img}</a>`:img}
const block=ids=>'<p align="center">\n'+cards.filter(c=>ids(c)).map(c=>picture(c)).join('\n')+'\n</p>';
const sections=[block(c=>c.id==='header'),block(c=>c.id==='about'),block(c=>c.id==='stack'),block(c=>['stats','languages'].includes(c.id)),block(c=>c.id==='streak'),block(c=>c.id==='projects'),block(c=>c.id.startsWith('project-')),block(c=>c.id.startsWith('link-')),block(c=>c.id==='footer')];
await writeFile(new URL('../README.md',root),'<!-- Generated by profile/render.mjs. Edit profile/config.json. -->\n\n'+sections.join('\n\n')+'\n');
await writeFile(new URL('cards/manifest.json',root),JSON.stringify(cards.map(({id,w,h,alt,url})=>({id,w,h,alt,url})),null,2)+'\n');
console.log('Rendered '+cards.length*2+' SVGs.');
