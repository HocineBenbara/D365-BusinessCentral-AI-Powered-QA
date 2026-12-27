import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {z} from 'zod';
import {requirement,analyze,generate,readJson,writeJson,mode,requirements,extractResults,validateFindings,validateScenarios} from '../src/ai.ts';
import {render} from './report.ts';

export async function enrich(dir:string){
 const file=(name:string)=>path.join(dir,name);
 const meta=await readJson(file('run.json')) as any;
 const failures=extractResults(await readJson(file('results.json'))).filter(r=>['failed','flaky'].includes(r.status));
 const reqs=await readJson(file('requirements.json')).then(v=>z.array(requirement).min(1).parse(v),()=>requirements());
 meta.errors=[];
 async function save(){
  await writeJson(file('run.json'),meta);
  await render(dir);
 }
 meta.stage='pending';
 await save();
 for(const step of ['triage','scenarios']){
  meta.stage=step;
  await save();
  console.log('[QA] '+step);
  try{
   const target=file(step==='triage'?'triage.json':'scenario-proposals.json');
   const current=mode();
   let valid=false;
   try{
    const cached=await readJson(target) as any;
    if(cached.mode===current&&(current==='offline'||cached.model===process.env.AI_MODEL)){
     if(step==='triage'){
      validateFindings(cached.findings,failures);
      if(failures.length)await fs.access(file('jira-drafts.md'));
     }else validateScenarios(cached.cases,reqs);
     valid=true;
    }
   }catch{/* Missing or invalid cache */}
   if(valid)console.log('Validated existing '+step);
   else if(step==='triage')await analyze(dir,reqs);
   else await generate(target,reqs);
  }catch(e){
   const reason=e instanceof z.ZodError?'schema mismatch':e instanceof SyntaxError?'invalid JSON':
    e instanceof Error&&e.name==='TimeoutError'?'timeout':
    e instanceof Error&&/^AI HTTP \d+$/.test(e.message)?e.message:'connection, configuration or coverage error';
   meta.errors.push(step+' failed - '+reason);
   console.error(meta.errors.at(-1));
  }
  await save();
 }
 meta.stage=meta.errors.length?'partial':'complete';
 await save();
 return meta.errors.length===0;
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 const dir=path.resolve(process.argv[2]||'.');
 if(path.dirname(dir)!==path.resolve('Test_Results'))throw Error('Expected Test_Results/<run>');
 if(!await enrich(dir))process.exitCode=1;
}
