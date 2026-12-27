import path from 'node:path';
import fs from 'node:fs/promises';
import {extractResults,readJson,type Requirement,type Result} from './ai.ts';

export type Run={
 name:string;suite:string;stage:string;duration:number;pass:number;fail:number;skip:number;
 results:Result[];available:boolean;exit:number;start:string;
};
export async function history(root:string){
 const runs:Run[]=[];
 for(const folder of await fs.readdir(root,{withFileTypes:true})){
  if(folder.name==='reviews'||folder.name.startsWith('portfolio-')||!folder.isDirectory()||!/^[-\w]+$/.test(folder.name))continue;
  const name=folder.name,dir=path.join(root,name);
  try{
   const m=await readJson(path.join(dir,'run.json')) as any;
   const raw=await readJson(path.join(dir,'results.json')) as any;
   if(typeof m.suite!=='string'||!raw?.stats||!Array.isArray(raw.suites))continue;
   const results=extractResults(raw);
   const available=await fs.access(path.join(dir,'index.html')).then(()=>true,()=>false);
   runs.push({name,suite:m.suite,start:String(m.startedAt||raw.stats.startTime||name),stage:m.stage||'—',
    duration:Number(raw.stats.duration)||0,exit:Number(m.playwrightExitCode),results,available,
    pass:results.filter(x=>x.status==='passed').length,
    fail:results.filter(x=>x.status==='failed'||x.status==='flaky').length,
    skip:results.filter(x=>x.status==='skipped').length});
  }catch{console.warn('Skipped unreadable run '+name)}
 }
 return runs.sort((a,b)=>b.start.localeCompare(a.start));
}

export function rank(runs:Run[],reqs:Requirement[]){
 const ui=runs.filter(r=>r.suite==='cronus-ui');
 const rows=reqs.filter(r=>r.id.startsWith('REQ-UI-')).map(r=>{
  const seen=ui.flatMap(run=>run.results.filter(t=>t.requirementId===r.id&&t.status!=='skipped'));
  const errors=seen.filter(x=>x.status!=='passed');
  const impact={high:40,medium:25,low:10}[r.risk];
  const open=seen.length&&seen[0].status!=='passed'?20:0;
  const recent=10*Math.min(2,seen.slice(0,5).filter(x=>x.status!=='passed').length);
  const sparse=seen.length<2?10:0;
  const gap=ui[0]?.results.some(t=>t.requirementId===r.id&&t.status!=='skipped')?0:10;
  return {id:seen[0]?.id||r.id,req:r.id,title:r.title,risk:r.risk,attempts:seen.length,
   failures:errors.length,last:seen[0]?.status||'unobserved',code:errors[0]?.code||'',
   score:impact+open+recent+sparse+gap,parts:{impact,open,recent,sparse,gap}};
 });
 return rows.sort((a,b)=>b.score-a.score||b.failures-a.failures||a.id.localeCompare(b.id));
}
export type Risk=ReturnType<typeof rank>[number];

export {selectorHint} from './selector-hints.ts';
