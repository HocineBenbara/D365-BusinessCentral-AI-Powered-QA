import {readFileSync,existsSync} from 'node:fs';
import type {Page} from '@playwright/test';
import {createHash} from 'node:crypto';
export const company='CRONUS Canada, Inc.';
export function approved(){
 const url=process.env.D365_URL||'';
 const pin='private/cronus-target.sha256';
 const expected=existsSync(pin)?readFileSync(pin,'utf8').trim():'TARGET_DISABLED_IN_DISTRIBUTION';
 if(createHash('sha256').update(url).digest('hex')!==expected||process.env.D365_EXPECTED_COMPANY_NAME!==company||process.env.QA_CRONUS_READ!=='1')throw Error('UI BLOCKED');
 return url;
}
export async function login(page:Page){
 const base=approved();
 const url=new URL(base);
 url.searchParams.set('company',company);
 url.searchParams.set('mode','View');
 url.searchParams.set('page','22');
 let email=false,password=false;
 await page.goto(url.href.replaceAll('+','%20'),{waitUntil:'domcontentloaded'});
 for(let i=0;i<100;i++){
  const u=new URL(page.url());
  if(u.origin==='https://login.microsoftonline.com'){
   const next=page.locator('#idSIButton9:visible');
   if(await page.locator('#passwordError:visible,#usernameError:visible').count())throw Error('Login rejected');
   if(!email&&await page.locator('input[name=loginfmt]:visible').count()){
    email=true;
    await page.locator('input[name=loginfmt]:visible').fill(process.env.D365_USERNAME!);
    await next.click();
   }else if(email&&!password&&await page.locator('input[name=passwd]:visible').count()){
    password=true;
    await page.locator('input[name=passwd]:visible').fill(process.env.D365_PASSWORD!);
    await next.click();
    console.log('Microsoft sign-in submitted');
   }else if(await page.locator('#KmsiCheckboxField:visible').count())await page.locator('#idBtn_Back').click();
  }else if(u.origin===url.origin&&password){
   if(u.searchParams.has('company')&&u.searchParams.get('company')!==company)throw Error('COMPANY_MISMATCH');
   if(u.pathname===url.pathname&&u.searchParams.get('company')===company&&u.searchParams.get('page')==='22'){
    for(const f of page.frames()){
     if(!f.url().startsWith(base+'?'))continue;
     if(await f.getByRole('grid').count()&&await f.getByText(company,{exact:true}).count())return;
    }
   }
  }
  await page.waitForTimeout(1500);
 }
 throw Error('Login timeout');
}
