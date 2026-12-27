import { test,expect } from '@playwright/test';
import http from 'node:http';
import { liveTarget,pageUrl,isApprovedPage,uiGate } from '../../src/config.ts';
import { askJson,extractResults,offlineScenarios,offlineTriage,requirements,validateScenarios,validateFindings } from '../../src/ai.ts';
import { tenant,companyId,companyName } from './mock.ts';
import { loadProfile } from '../../src/bc-ui.ts';
const safe={BC_TENANT_ID:tenant,BC_ENVIRONMENT:'Sandbox-QA',BC_COMPANY_ID:companyId,BC_COMPANY_NAME:companyName,BC_APPROVED_TARGET:tenant+'/Sandbox-QA/'+companyId,BC_ALLOW_LIVE_READ:'1',BC_SANDBOX_CONFIRMED:'1'};
test('C015 | no opt-in blocks live access',()=>{expect(()=>liveTarget({})).toThrow('LIVE BLOCKED');expect(()=>liveTarget({...safe,BC_ALLOW_LIVE_READ:'0'})).toThrow('LIVE BLOCKED')});
test('C016 | production or mismatched target blocks access',()=>{
 expect(()=>liveTarget({...safe,BC_ENVIRONMENT:'Production',BC_APPROVED_TARGET:tenant+'/Production/'+companyId})).toThrow('LIVE BLOCKED');
 expect(()=>liveTarget({...safe,BC_APPROVED_TARGET:'different'})).toThrow('LIVE BLOCKED');
});
test('C017 | official endpoint is correctly scoped and view URL matches',()=>{
 const target=liveTarget(safe);
 expect(target.uiBase).toBe('https://businesscentral.dynamics.com/'+tenant+'/Sandbox-QA/');
 expect(pageUrl({...target,companyName:'A B'},22)).toContain('company=A%20B');const url=pageUrl(target,9305);expect(new URL(url).searchParams.get('mode')).toBe('View');expect(isApprovedPage(url,target,9305)).toBe(true);expect(isApprovedPage(url.replace('Sandbox-QA','Production'),target,9305)).toBe(false);
});
test('C018 | browser storage requires separate permission and private path',()=>{
 expect(()=>uiGate(safe)).toThrow('UI BLOCKED');
 expect(()=>uiGate({...safe,BC_UI_ENABLED:'1',BC_UI_STORAGE_STATE:'../state.json'})).toThrow('private');
});
test('C019 | UI page profile covers 5 documented list pages',async()=>{
 const p=await loadProfile('profiles/english.json');expect(p.pages.map(x=>x.id)).toEqual([22,27,31,9305,9307]);
});
test('C020 | proposals cover every requirement and unknown IDs rejected',async()=>{
 const reqs=await requirements(),cases=offlineScenarios(reqs);expect(validateScenarios(cases,reqs)).toHaveLength(72);
 const ui=cases.filter(c=>c.requirementId.startsWith('REQ-UI-'));
 expect(ui).toHaveLength(60);
 expect(ui.filter(c=>c.type==='Negative').map(c=>c.requirementId)).toEqual(['REQ-UI-07','REQ-UI-10','REQ-UI-13','REQ-UI-32','REQ-UI-33','REQ-UI-34','REQ-UI-35','REQ-UI-36','REQ-UI-37']);
 expect(ui.filter(c=>c.type==='Boundary')).toHaveLength(8);
 expect(ui.find(c=>c.requirementId==='REQ-UI-15')?.priority).toBe('P1');
 expect(()=>validateScenarios(cases.map((x,i)=>i===0?{...x,requirementId:'REQ-FAKE-00'}:x),reqs)).toThrow();
});
test('C021 | extraction drops raw error and classifies financial failure',()=>{
 const report={suites:[{specs:[{title:'BC008 REQ-SAL-01 | totals',tests:[{status:'unexpected',results:[{status:'failed',error:{message:'TAX_TOTAL_INCONSISTENT token=SECRET customer=PRIVATE'}}]}]}]}]};
 const failures=extractResults(report);expect(failures[0].code).toBe('TAX_TOTAL_INCONSISTENT');expect(JSON.stringify(failures)).not.toContain('SECRET');expect(JSON.stringify(failures)).not.toContain('PRIVATE');
 const triage=validateFindings(failures.map(offlineTriage),failures);expect(triage[0].category).toBe('business-rule');expect(()=>validateFindings([],failures)).toThrow();
});
test('C022 | real LLM protocol against local stub; remote without permission rejected',async()=>{
 let observed:any;
 const server=http.createServer(async(req,res)=>{
  let raw='';for await(const chunk of req)raw+=chunk;observed={path:req.url,input:JSON.parse(raw)};res.setHeader('Content-Type','application/json');res.end(JSON.stringify({choices:[{message:{content:'{"contract":true}'}}]}));
 });
 await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));const addr=server.address();if(!addr||typeof addr==='string')throw new Error('mock failed');
 const keys=['AI_BASE_URL','AI_MODEL','AI_API_KEY','AI_ALLOW_REMOTE'];const previous=Object.fromEntries(keys.map(k=>[k,process.env[k]]));
 try{
  process.env.AI_BASE_URL='http://127.0.0.1:'+addr.port+'/v1';process.env.AI_MODEL='contract-model';delete process.env.AI_API_KEY;
  expect(await askJson('QA', {synthetic:true})).toEqual({contract:true});expect(observed.path).toBe('/v1/chat/completions');expect(observed.input.model).toBe('contract-model');
  process.env.AI_BASE_URL='https://example.com/v1';process.env.AI_ALLOW_REMOTE='0';await expect(askJson('QA',{})).rejects.toThrow('blocked');
 }finally{for(const k of keys){if(previous[k]===undefined)delete process.env[k];else process.env[k]=previous[k]}await new Promise<void>((resolve,reject)=>server.close(e=>e?reject(e):resolve()))}
});
