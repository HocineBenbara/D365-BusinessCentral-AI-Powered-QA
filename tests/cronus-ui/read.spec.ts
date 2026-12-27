import {documents,DocumentList} from '../../src/cronus-documents.ts';
import {CronusSearch} from '../../src/cronus-search.ts';
import {test,expect,type Page,type BrowserContext} from '@playwright/test';
import {approved,company,login} from '../../scripts/cronus-login.ts';
import {loadProfile} from '../../src/bc-ui.ts';
import path from 'node:path';
import fs from 'node:fs/promises';

const base=approved();
const profile=await loadProfile('profiles/english.json');
const labels=['Clients','Fournisseurs','Articles','Commandes vente','Commandes achat'];
const dir=path.resolve(process.env.QA_RUN_DIR!,'evidence');
let live:Page,review:Page,offline:BrowserContext;
test.describe.configure({mode:'serial'});
test.beforeAll(async({browser})=>{
 test.setTimeout(190000);
 await fs.mkdir(dir,{recursive:true});
 live=await browser.newPage({viewport:{width:1440,height:900}});
 try{await login(live)}catch{throw Error('CRONUS login or company check failed')}
 const size={width:1440,height:900};
 offline=await browser.newContext({offline:true,viewport:size,recordVideo:{dir,size}});
 review=await offline.newPage();
 await offline.tracing.start({screenshots:true,snapshots:false,sources:false});
});
test.afterAll(async()=>{
 await live?.close();
 if(offline){
  await offline.tracing.stop({path:path.join(dir,'review-trace.zip')});
  await offline.close();
  await fs.rename(await review.video()!.path(),path.join(dir,'review.webm'));
 }
});
const lists=[...profile.pages.slice(0,3),...documents];
for(const [i,entry] of lists.entries()){
 const doc=documents[i-3];
 const label=doc?.title??labels[i];
 const checks:{num:number,action:string,step:number}[]=[];
 if(i<5)checks.push({num:11+i,action:'Consultation',step:0});
 if(i<3){
  const actions=['Recherche exacte','Aucun résultat','Effacement du filtre'];
  if(i===2)actions.push('Inventaire et prix unitaire');
  checks.push({num:68+i,action:'Recherche en minuscules',step:13});
  if(i===2)checks.push({num:71,action:'Coût unitaire',step:14},{num:72,action:'Unité de base et description',step:15});
  actions.forEach((action,k)=>checks.push({num:18+i*3+k,step:k+1,action}));
 }else{
  checks.push({num:28+i-3,action:'Références et tiers',step:5});
  if(doc.date)checks.push({num:40+i-3,action:'Date et montants',step:6});
  const offset=i-3;
  checks.push({num:44+offset,action:'Référence absente',step:8},
   {num:50+offset,action:'Dernière ligne chargée',step:9},
   {num:56+offset,action:'Remplacement de recherche',step:10});
  if(doc.date)checks.push({num:62+offset,action:'Cohérence HT et TTC',step:11});
  if(offset===2||offset===3)checks.push({num:64+offset,action:'Bornes du solde ouvert',step:12});
  checks.push({num:34+i-3,action:'Recherche et cohérence',step:7});
 }
 for(const {num,step,action} of checks){
 const id='BC'+String(num).padStart(3,'0');
 const req='REQ-UI-'+String(num<16?num-10:num-12).padStart(2,'0');
 test(id+' '+req+' | '+label+' - '+action,async({},info)=>{
  const target=base+'?company='+encodeURIComponent(company)+'&mode=View&page='+entry.id;

  const matches=(value:string)=>{
   if(!value.startsWith(base+'?'))return false;
   const u=new URL(value);
   return u.origin+u.pathname===base&&u.searchParams.get('company')===company&&u.searchParams.get('page')===String(entry.id);
  };
  const getFrame=()=>live.frames().find(f=>f!==live.mainFrame()&&matches(f.url())&&new URL(f.url()).searchParams.get('mode')==='View');
  if(!matches(live.url())||!getFrame())await live.goto(target,{waitUntil:'domcontentloaded'}).catch(()=>{throw Error('NETWORK_OR_TIMEOUT')});
  await expect.poll(()=>matches(live.url())&&!!getFrame(),{timeout:25000}).toBe(true);
  const frame=getFrame()!;
  await expect.poll(()=>frame.getByText(company,{exact:true}).filter({visible:true}).count()).toBeGreaterThan(0);
  const caption=label;
  const title=frame.getByRole('heading',{level:2,name:new RegExp('^'+caption+' *:?$', 'i')});
  await expect(title).toBeVisible({timeout:15000});
  const grid=frame.getByRole('grid').filter({visible:true}).first();
  await expect(grid).toBeVisible();
  await expect.poll(()=>grid.getByRole('columnheader').or(grid.getByRole('gridcell')).count()).toBeGreaterThan(0);
  const search=new CronusSearch(frame,grid,i>=2,doc?.id===145?doc.title:undefined);
  const list=doc?new DocumentList(search,doc):undefined;
  try{
   if(list&&step>=5){
    await live.waitForTimeout(800);
    if(step===5)await list.identity();
    if(step===6)await list.amounts();
    if(step===7)await list.lookup();
    if(step===8)await list.absent();
    if(step===9)await list.edge();
    if(step===10)await list.replace();
    if(step===11||step===12)await list.financial(step===11?'gross':'balance');
   }
   const fixture=[process.env.D365_CUSTOMER_SEARCH,process.env.D365_VENDOR_SEARCH,process.env.D365_ITEM_NO][i]||'';
   if(step===1||step===4||step>=14)await search.exact(fixture);
   if(step===13){
    expect(fixture.toLowerCase()!==fixture,'FIXTURE_REQUIRED_MIXED_CASE').toBe(true);
    await search.exact(fixture,fixture.toLowerCase());
   }
   if(step>=14)await search.itemAttributes(step===14);
   if(step===2||step===3)await search.empty();
   if(step===3)await search.reset();
   if(step===4)await search.checkItemNumbers();
   await live.waitForTimeout(step?400:1300);
  expect(matches(live.url())&&frame===getFrame()).toBe(true);
  const shot=await (await frame.frameElement()).screenshot({path:path.join(dir,id+'.png')});
  await info.attach(id,{body:shot,contentType:'image/png'});
  await review.setContent('<body style="margin:0;background:#103a45;color:white;font:22px system-ui"><header style="padding:10px">CRONUS Canada · '+id+' · '+label+' · '+action+' · Lecture seule</header><img style="width:100%;max-height:845px;object-fit:contain" src="data:image/png;base64,'+shot.toString('base64')+'">');
  await review.waitForTimeout(1000);
  }finally{
   if(step>=7&&step<=10)await list!.reset();
   if(((step>0&&step<5&&step!==3)||step>=13)&&await search.box.isVisible())await search.reset();
  }
 });
}
}
