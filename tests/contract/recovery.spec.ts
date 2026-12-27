import {test,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';
import {enrich} from '../../scripts/enrich.ts';
import {readJson,writeJson} from '../../src/ai.ts';

test('C023 | invalid JSON and timeout preserve failed verdict and allow recovery',async({},info)=>{
 const dir=info.outputPath('local','run');
 const file=(name:string)=>path.join(dir,name);
 const raw={stats:{unexpected:1,expected:0},suites:[{specs:[{title:'BC011 REQ-UI-01',tests:[{status:'unexpected',results:[{status:'failed',error:{message:'locator'}}]}]}]}]};
 await writeJson(file('results.json'),raw);
 await writeJson(file('run.json'),{suite:'contract',playwrightExitCode:1});
 const original=globalThis.fetch,env=process.env;
 try{
  process.env={...env,AI_BASE_URL:'http://127.0.0.1:11434/v1',AI_MODE:'llm',AI_MODEL:'mock'};
  let calls=0;
  globalThis.fetch=async()=>{
   if(calls++)throw new DOMException('slow','TimeoutError');
   return Response.json({choices:[{message:{content:'{'}}]});
  };
  expect(await enrich(dir)).toBe(false);
  const html=await fs.readFile(file('index.html'),'utf8');
  expect(html).toContain('invalid JSON');
  expect(html).toContain('timeout');
  expect(html).toContain('class="chip failed"');
  process.env.AI_MODE='offline';
  expect(await enrich(dir)).toBe(true);
  expect(await fs.readFile(file('index.html'),'utf8')).toContain('human approval');
  expect(await readJson(file('results.json'))).toEqual(raw);
 }finally{process.env=env;globalThis.fetch=original}
});
