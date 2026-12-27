import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { uiGate } from '../src/config.ts';
import { writeJson } from '../src/ai.ts';
import { enrich } from './enrich.ts';
const selected=process.argv[2]||'contract';
if(!['contract','contract-fault','live-ui','cronus-ui'].includes(selected))throw new Error('Unknown suite');
const suite=selected==='contract-fault'?'contract':selected;
if(suite==='live-ui'){const c=uiGate();await fs.access(c.file)}
const startedAt=new Date().toISOString(),runId=startedAt.replace(/[:.]/g,'-')+'-'+selected+'-'+randomUUID().slice(0,6);
const dir=path.resolve('Test_Results',runId);await fs.mkdir(dir,{recursive:true});
await fs.copyFile('requirements/business-central.json',path.join(dir,'requirements.json'));
const env:NodeJS.ProcessEnv={...process.env,QA_SUITE:suite,QA_RUN_DIR:dir,BC_CONTRACT_FAULT:selected==='contract-fault'?'1':'0'};
delete env.AI_API_KEY;if(suite==='contract'){env.BC_ALLOW_LIVE_READ='0';env.BC_UI_ENABLED='0'}
if(suite!=='cronus-ui'){delete env.D365_PASSWORD;delete env.D365_USERNAME}
delete env.D365_ALLOW_MUTATION;delete env.D365_ALLOW_POSTING;
const status=await new Promise<number>(resolve=>{
 const child=spawn(process.execPath,['node_modules/@playwright/test/cli.js','test',...process.argv.slice(3)],{env,stdio:'inherit'});
 child.on('error',()=>resolve(1));child.on('close',code=>resolve(code??1));
});
const meta={suite:selected,runId,startedAt,fault:selected==='contract-fault',playwrightExitCode:status,errors:[] as string[]};
await writeJson(path.join(dir,'run.json'),meta);
const complete=await enrich(dir);
console.log('Local report: '+path.join(dir,'index.html'));
process.exitCode=status||(complete?0:1);
