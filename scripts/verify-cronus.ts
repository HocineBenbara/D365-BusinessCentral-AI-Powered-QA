import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import {readJson,extractResults,requirement} from '../src/ai.ts';
import {z} from 'zod';

const dir=path.resolve(process.argv[2]||'.');
if(path.dirname(dir)!==path.resolve('Test_Results'))throw Error('Expected a local run');
const read=(name:string)=>readJson(path.join(dir,name+'.json'));
const meta=z.object({suite:z.literal('cronus-ui'),stage:z.literal('complete'),playwrightExitCode:z.literal(0)}).parse(await read('run'));
const cases=extractResults(await read('results'));
const reqs=z.array(requirement).parse(await read('requirements'));
const ids=reqs.filter(r=>r.id.startsWith('REQ-UI-')).map(r=>r.id);
assert.ok(ids.length>0);
assert.equal(new Set(cases.map(c=>c.id)).size,ids.length);
assert.deepEqual(cases.map(c=>c.requirementId).sort(),ids.sort());
for(const c of cases){
 assert.equal(c.status,'passed');
 assert.match(c.id,/^BC[0-9]{3}$/);
 const file=await fs.stat(path.join(dir,'evidence',c.id+'.png'));
 assert.ok(file.size>2000);
}
for(const file of ['review.webm','review-trace.zip']){
 assert.ok((await fs.stat(path.join(dir,'evidence',file))).size>2000);
}
const b=await chromium.launch();
try{
 const page=await b.newPage({offline:true});
 await page.goto(pathToFileURL(path.join(dir,'index.html')).href);
 await expect(page.locator('tr:has(.passed)')).toHaveCount(ids.length);
 await expect(page.locator('details')).toHaveCount(reqs.length);
 await expect(page.getByText('PNG',{exact:true})).toHaveCount(ids.length);
 await page.getByText('Open local Playwright report').click();
 await expect(page.getByText(new RegExp(cases.at(-1)!.id)).first()).toBeVisible();
 console.log('Verified',meta.suite,ids.length,'cases and PNG files,',reqs.length,'proposals');
}finally{await b.close()}
