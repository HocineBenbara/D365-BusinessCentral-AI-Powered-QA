import { z } from 'zod';
import fs from 'node:fs/promises';
import { expect,type Page } from '@playwright/test';
import { isApprovedPage,pageUrl,type Target } from './config.ts';
const entry=z.object({id:z.number().int().positive(),key:z.string().min(1),caption:z.string().min(1),req:z.string().regex(/^REQ-UI-0[1-5]$/),caseId:z.string().regex(/^BC01[1-5]$/),frameSelector:z.string().optional(),readySelector:z.string().optional()});
const approvedPages:Record<string,{id:number;req:string;key:string}>={
 BC011:{id:22,req:'REQ-UI-01',key:'customers'},BC012:{id:27,req:'REQ-UI-02',key:'vendors'},
 BC013:{id:31,req:'REQ-UI-03',key:'items'},BC014:{id:9305,req:'REQ-UI-04',key:'salesOrders'},
 BC015:{id:9307,req:'REQ-UI-05',key:'purchaseOrders'}
};
function approvedPage(e:z.infer<typeof entry>){const a=approvedPages[e.caseId];return !!a&&a.id===e.id&&a.req===e.req&&a.key===e.key}
const profile=z.object({locale:z.string(),pages:z.array(entry).length(5)}).superRefine((p,c)=>{
 if(new Set(p.pages.map(x=>x.caseId)).size!==5||p.pages.some(e=>!approvedPage(e)))c.addIssue({code:'custom',message:'Profile must contain precisely the five approved list-page mappings'})
});
export type UiEntry=z.infer<typeof entry>;
export async function loadProfile(file:string){return profile.parse(JSON.parse(await fs.readFile(file,'utf8')))}
export class BcListPage{
 constructor(private page:Page,private target:Target){}
 async openAndVerify(entry:UiEntry){
  if(!approvedPage(entry))throw new Error('UI BLOCKED: unapproved page mapping.');
  // No form submissions, no action clicks; only navigate to a view URL.
  await this.page.goto(pageUrl(this.target,entry.id),{waitUntil:'domcontentloaded'});
  await expect.poll(()=>isApprovedPage(this.page.url(),this.target,entry.id),{timeout:30000,message:'Approved tenant, company and page URL required'}).toBe(true);
  const root=entry.frameSelector?this.page.frameLocator(entry.frameSelector):this.page;
  if(entry.readySelector){await expect(root.locator(entry.readySelector), 'Configured list landmark').toBeVisible({timeout:30000});}
  else{
   // Default English caption and standard accessible grid; profile must be checked in the real sandbox.
   await expect(root.getByText(entry.caption,{exact:true}).first(),'Configured list caption').toBeVisible({timeout:30000});
   await expect(root.getByRole('grid').or(root.getByRole('table')).first(),'A list grid must be visible').toBeVisible({timeout:30000});
  }
 }
}
