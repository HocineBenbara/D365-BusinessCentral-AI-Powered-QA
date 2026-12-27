import {chromium,expect} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {history} from '../src/history.ts';
import {requirements} from '../src/ai.ts';

const runs=await history('Test_Results');
const count=(await requirements()).filter(r=>r.id.startsWith('REQ-UI-')).length;
const browser=await chromium.launch();
try{
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:910},offline:true});
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL('Test_Results/index.html').href);
  await expect(page.locator('#riskRows tr')).toHaveCount(count);
  await expect(page.locator('#runs tr')).toHaveCount(runs.length);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(width===1440)await page.screenshot({path:'Test_Results/dashboard.png'});
  await page.locator('#filter').fill('REQ-UI-27');
  await expect(page.locator('#riskRows tr:visible')).toHaveCount(1);
  await page.locator('#filter').clear();
  await page.locator('#scope').selectOption('advice');
  const advice=await page.locator('#riskRows tr:visible').count();
  await page.locator('#scope').selectOption('issues');
  const issues=await page.locator('#riskRows tr:visible').count();
  await page.locator('#suite').selectOption('cronus-ui');
  await expect(page.locator('#runs tr:visible')).toHaveCount(runs.filter(r=>r.suite==='cronus-ui').length);
  console.log({width,advice,issues,runs:runs.length});
  expect(errors).toEqual([]);
  await page.close();
 }
}finally{await browser.close()}
