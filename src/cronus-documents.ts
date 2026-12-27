import {expect,type Locator} from '@playwright/test';
import {CronusSearch} from './cronus-search.ts';

export const documents=[
 {id:9305,title:'Documents de vente',party:'N° client (débiteur)',name:'Nom du client (débiteur)',date:'Date document'},
 {id:9307,title:'Bons de commande',party:'N° fournisseur exécutant',name:'Nom du fournisseur',date:'Date document'},
 {id:143,title:'Factures ventes reportées',party:'N° client',name:'Nom client',date:"Date d'échéance"},
 {id:146,title:"Factures d'achat reportées",party:'N° fournisseur',name:'Fournisseur',date:"Date d'échéance"},
 {id:142,title:'Livraisons ventes reportées',party:'N° client (débiteur)',name:'Nom du client (débiteur)'},
 {id:145,title:'Réceptions achat reportées',party:'N° fournisseur exécutant',name:'Nom du fournisseur'}
];
export function cents(raw:string){
 const value=raw.trim();
 if(!/^-?(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+),\d{2}$/.test(value))throw Error('INVALID_AMOUNT_FORMAT');
 return BigInt(value.replace(/[\s,]/g,''));
}
export function validDay(day:string){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;
 const date=new Date(day+'T00:00:00Z');
 return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===day;
}
export function balanceWithinGross(balance:bigint,gross:bigint){
 return gross>0n&&balance>=0n&&balance<=gross;
}
export class DocumentList {
 readonly rows:Locator;
 constructor(readonly search:CronusSearch,readonly spec:typeof documents[number]){
  this.rows=search.grid.getByRole('row').filter({has:search.frame.getByRole('gridcell')});
 }
 async sample(last=false){
  await expect(this.rows.first()).toBeVisible();
  const headers=(await this.search.grid.getByRole('columnheader').allInnerTexts()).map(s=>s.trim());
  const visible=last?[this.rows.last()]:(await this.rows.all()).slice(0,3);
  const rows=await Promise.all(visible.map(async row=>
   (await row.getByRole('gridcell').allInnerTexts()).map(v=>v.trim())));
  if(!rows.length)throw Error('FIXTURE_REQUIRED');
  return rows.map(values=>{
   if(values.length!==headers.length)throw Error('SCHEMA_MISMATCH '+values.length+'/'+headers.length);
   const field=(label:string)=>{
    const i=headers.indexOf(label);
    if(i<0||headers.lastIndexOf(label)!==i||!values[i])throw Error('DOCUMENT_FIELD_MISSING '+label);
    return values[i];
   };
   const {party,name,date}=this.spec;
   return {number:field('N°'),party:field(party),name:field(name),
    ...(date?{date:field(date),net:field('Montant'),gross:field('Montant avec TVA')}:{}),
    ...(date&&date!=='Date document'?{balance:field('Solde ouvert')}:{}),
    ...(date==='Date document'?{status:field('État')}:{prints:field('Nombre impressions')})};
  });
 }
 async identity(){
  const records=await this.sample();
  expect(new Set(records.map(r=>r.number)).size).toBe(records.length);
  for(const r of records)if('prints' in r)expect(/^\d+$/.test(r.prints)).toBe(true);
 }
 async amounts(){
  for(const r of await this.sample()){
   expect(validDay(r.date!)).toBe(true);
   cents(r.net!);cents(r.gross!);
  }
 }
 async financial(rule:'gross'|'balance'){
  let checked=0;
  for(const r of await this.sample()){
   const net=cents(r.net!),gross=cents(r.gross!);
   if(rule==='gross'&&net>0n){
    expect(gross>=net,'GROSS_BELOW_NET').toBe(true);
    checked++;
   }
   if(rule==='balance'&&gross>0n){
    const balance=cents(r.balance!);
    expect(balanceWithinGross(balance,gross),'BALANCE_OUT_OF_RANGE').toBe(true);
    checked++;
   }
  }
  if(!checked)throw Error('FIXTURE_REQUIRED_POSITIVE_AMOUNT');
 }
 async absent(){
  await expect(this.rows.first()).toBeVisible();
  await this.search.empty();
  await expect(this.rows).toHaveCount(0);
 }
 async edge(){
  await expect.poll(()=>this.rows.count()).toBeGreaterThan(1);
  const [last]=await this.sample(true);
  await this.search.exact(last.number);
  expect(JSON.stringify((await this.sample())[0])===JSON.stringify(last),'Last record changed').toBe(true);
 }
 async replace(){
  await expect.poll(()=>this.rows.count()).toBeGreaterThan(1);
  const [first,second]=await this.sample();
  expect(first.number!==second.number).toBe(true);
  await this.search.exact(first.number);
  await this.search.exact(second.number);
  expect(JSON.stringify((await this.sample())[0])===JSON.stringify(second),'Previous search persisted').toBe(true);
 }
 async reset(){
  if(!await this.search.box.isVisible())return;
  await this.search.filter('');
  await expect.poll(()=>this.rows.count(),{timeout:15000}).toBeGreaterThan(1);
  await expect(this.rows.first()).toBeVisible();
 }
 async lookup(){
  const [before]=await this.sample();
   await this.search.exact(before.number);
   const [after]=await this.sample();
   expect(JSON.stringify(before)===JSON.stringify(after),'Document fields changed after filtering').toBe(true);

 }
}
