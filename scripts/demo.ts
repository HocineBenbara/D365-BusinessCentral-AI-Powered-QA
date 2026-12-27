import {chromium,expect} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import fs from 'node:fs/promises';
import {readJson} from '../src/ai.ts';

const dir=path.resolve(process.argv[2]||'.');
if(path.dirname(dir)!==path.resolve('Test_Results'))throw Error('Expected Test_Results/<run>');
const meta=await readJson(path.join(dir,'run.json')) as any;
if(meta.suite!=='contract-fault'||meta.stage!=='complete')throw Error('Completed synthetic fault run required');
const out=path.join(dir,'demo');
await fs.mkdir(out,{recursive:true});
const size={width:1440,height:900};
const browser=await chromium.launch();
try{
 const ctx=await browser.newContext({viewport:size,recordVideo:{dir:out,size},offline:true});
 await ctx.tracing.start({screenshots:true,snapshots:true});
 const page=await ctx.newPage();
 await page.goto(pathToFileURL(path.join(dir,'index.html')).href);
 await expect(page.locator('tr:has(.failed)')).toHaveCount(1);
 await expect(page.locator('tr:has(.failed)')).toContainText('BC008');
 await expect(page.locator('.finding')).toContainText('BC008');
 await expect(page.getByText(/LLM: qwen2.5:7b/).first()).toBeVisible();
 await page.waitForTimeout(3500);
 for(const [name,selector] of [['failure','tr:has(.failed)'],['coverage','section:has(h2:text("Requirements traceability"))'],['triage','section:has(.finding)'],['boundary','details:has-text("Boundary")']]){
  const el=page.locator(selector).first();
  if(name==='boundary')await el.locator('summary').click();
  await el.evaluate(e=>e.scrollIntoView({behavior:'smooth',block:'center'}));
  await page.waitForTimeout(1100);
  await page.screenshot({path:path.join(out,name+'.png')});
  await page.waitForTimeout(name==='triage'?6000:3000);
 }
 await ctx.tracing.stop({path:path.join(out,'trace.zip')});
 await ctx.close();
 await fs.rename(await page.video()!.path(),path.join(out,'report.webm'));
}finally{await browser.close()}
