import {expect,type Frame,type Locator} from '@playwright/test';

export class CronusSearch {
 readonly box:Locator;
 readonly cells:Locator;
 constructor(readonly frame:Frame,readonly grid:Locator,readonly table:boolean,readonly caption?:string){
  this.box=frame.getByRole('searchbox');
  this.cells=grid.getByRole('gridcell');
 }
 async filter(value:string){
  if(!await this.box.isVisible())await this.frame.getByRole('menuitem',{name:this.caption?'Rechercher '+this.caption:/^Rechercher /,exact:!!this.caption}).click();
  await this.box.fill(value);
  await expect(this.box).toHaveValue(value);
 }
 async empty(){
  await this.filter('ZZQA999NOHIT');
  await expect(this.frame.getByText(/rien à afficher/i).first()).toBeVisible();
  await expect(this.cells).toHaveCount(0);
 }
 async reset(){
  await this.filter('');
  await expect(this.frame.getByText(/rien à afficher/i).first()).toBeHidden();
  if(this.table)await expect.poll(()=>this.grid.getByRole('row').filter({has:this.frame.getByRole('gridcell')}).count()).toBeGreaterThan(1);
  else await expect.poll(()=>this.cells.count()).toBeGreaterThan(1);
 }
 async exact(query:string,input=query){
  if(!query.trim())throw Error('FIXTURE_REQUIRED');
  await this.filter(input);
  if(this.table){
   await expect(this.grid.getByRole('row').filter({has:this.frame.getByRole('gridcell')})).toHaveCount(1);
   await expect(this.cells.first()).toHaveText(query);
  }else{
   await expect(this.cells).toHaveCount(1);
   const literal=query.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&');
   await expect(this.cells).toHaveAccessibleName(new RegExp('Nom: *'+literal+'(?:\\. |$)'));
  }
 }
 async itemAttributes(cost:boolean){
  const headers=(await this.grid.getByRole('columnheader').allInnerTexts()).map(h=>h.trim());
  await expect(this.cells).toHaveCount(headers.length);
  for(const name of cost?['Coût unitaire']:['Unité de mesure de base','Description']){
   const index=headers.indexOf(name);
   expect(index).toBeGreaterThanOrEqual(0);
   const text=(await this.cells.nth(index).innerText()).trim();
   expect(text.length>0&&text!=='(Vide)').toBe(true);
   if(cost)expect(/^([0-9]+|[0-9]{1,3}(?:[ \u00a0\u202f][0-9]{3})+)(?:,[0-9]+)?$/.test(text)).toBe(true);
  }
 }
 async checkItemNumbers(){
  const headers=(await this.grid.getByRole('columnheader').allInnerTexts()).map(h=>h.trim());
  await expect(this.cells).toHaveCount(headers.length);
  for(const name of ['Inventaire','Prix unitaire']){
   const index=headers.indexOf(name);
   expect(index).toBeGreaterThanOrEqual(0);
   const raw=(await this.cells.nth(index).innerText()).trim();
   expect(raw).toMatch(/^-?(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:,\d+)?$/);
   const value=Number(raw.replace(/\s/g,'').replace(',','.'));
   expect(Number.isFinite(value)).toBe(true);
   if(name==='Prix unitaire')expect(value).toBeGreaterThanOrEqual(0);
  }
 }
}
