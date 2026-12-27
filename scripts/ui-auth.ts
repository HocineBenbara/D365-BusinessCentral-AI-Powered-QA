import { chromium } from '@playwright/test';
import { createInterface } from 'node:readline/promises';
import { stdin,stdout } from 'node:process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { uiGate,pageUrl,isApprovedPage } from '../src/config.ts';
const {target,file}=uiGate();
const rl=createInterface({input:stdin,output:stdout});
const browser=await chromium.launch({headless:false,...(process.env.QA_CHROMIUM_PATH?{executablePath:process.env.QA_CHROMIUM_PATH}:{})});
try{
 const context=await browser.newContext(),page=await context.newPage();
 await page.goto(pageUrl(target),{waitUntil:'domcontentloaded'});
 console.log('Log in manually via Microsoft Entra ID, including MFA if requested. Confirm the sandbox and company. Navigate back to the approved company URL with company parameter.');
 const confirm=await rl.question('Type CONFIRM after checking the authorized sandbox and company: ');
 if(confirm!=='CONFIRM'||!isApprovedPage(page.url(),target))throw new Error('Session not saved: approved target not verified.');
 await fs.mkdir(path.dirname(file),{recursive:true});
 await context.storageState({path:file});await fs.chmod(file,0o600).catch(()=>{});
 console.log('Private browser state saved. Keep it local; never commit or share.');
}finally{rl.close();await browser.close()}
