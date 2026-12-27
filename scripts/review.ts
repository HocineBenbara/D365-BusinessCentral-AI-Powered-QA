import {dashboard} from './dashboard.ts';
import {z} from 'zod';
import {askJson,mode,requirements,writeJson} from '../src/ai.ts';
import {history,rank,selectorHint} from '../src/history.ts';

if(mode()!=='llm'||process.env.AI_BASE_URL!=='http://127.0.0.1:11434/v1'||process.env.AI_MODEL!=='qwen2.5:7b')throw Error('Local Qwen required');
const runs=await history('Test_Results');
const ui=runs.filter(r=>r.suite==='cronus-ui');
const ranked=rank(ui,await requirements());
const shortlist=ranked.filter(r=>/^BC\d{3}$/.test(r.id)).slice(0,8);
if(!shortlist.length)throw Error('No UI history');
const priority=z.enum(['P1','P2','P3']);
const diagnosis=z.object({category:z.enum(['locator','schema','business-rule','unknown']),check:z.string().trim().min(20).max(300)});
const metrics:{task:string;ms:number;valid:boolean;error?:string}[]=[];
async function evaluate<T extends z.ZodType>(task:string,instruction:string,input:unknown,schema:T){
 const started=performance.now();
 console.log(task);
 try{
  const value=schema.parse(await askJson(instruction,input,schema));
  metrics.push({task,ms:Math.round(performance.now()-started),valid:true});
  return value as z.infer<T>;
 }catch(e){
  metrics.push({task,ms:Math.round(performance.now()-started),valid:false,error:e instanceof z.ZodError?'schema':e instanceof SyntaxError?'JSON':e instanceof Error&&e.name==='TimeoutError'?'timeout':'service'});
  return null;
 }
}
const recommendations=[];
for(const item of shortlist){
 const {id,title,risk,attempts,failures,last,code}=item;
 const reasonsAllowed:('routine'|'limited-history'|'previous-incident'|'financial-impact')[]=['routine'];
 if(attempts<2)reasonsAllowed.push('limited-history');
 if(failures>0)reasonsAllowed.push('previous-incident');
 if(/amount|balance|price|cost/i.test(title))reasonsAllowed.push('financial-impact');
 const advice=z.object({priority,reason:z.enum(reasonsAllowed)});
 const response=await evaluate(id,'Prioritize a future read-only QA check. P1 highest. Choose the most relevant reason code. Choose from reasonsAllowed. Past failures may be resolved.',{id,title,risk,attempts,failures,last,code,reasonsAllowed},advice);
 if(response){
  const reasons={
   'limited-history':attempts+' exécution(s) seulement. Confirmer la reproductibilité.',
   'previous-incident':failures+' incident(s) historique(s). Vérifier la stabilité après correction.',
   'financial-impact':'Impact financier. Comparer les montants avec les données de référence approuvées.',
   routine:'Inclure dans la prochaine régression.'
  };
  if((response.reason==='previous-incident'&&!failures)||(response.reason==='limited-history'&&attempts>=2)){
   Object.assign(metrics.at(-1)!,{valid:false,error:'reason'});
  }else recommendations.push({id,...response,why:reasons[response.reason]});
 }
}
const checks=[];
for(const [suffix,id,expected] of [['a440bb','BC011','locator'],['338ccd','BC028','schema'],['76c288','BC039','locator'],['e7532b','BC008','business-rule']]){
 const run=runs.find(r=>r.name.endsWith('-'+suffix));
 const failure=run?.results.find(t=>t.id===id&&t.status==='failed');
 if(!failure||!run)continue;
 const response=await evaluate('triage '+id,'Classify a historical Playwright failure code. Write a concrete French sentence describing a read-only Playwright check using the supplied requirement. For locator errors verify the number of matching controls. Do not claim a root cause.',{id,code:failure.code,requirement:(await requirements()).find(r=>r.id===failure.requirementId)?.acceptance},diagnosis);
 checks.push({run:run.name,id,code:failure.code,expected,actual:response?.category||'unavailable',check:response?.check||'',hint:expected==='locator'?selectorHint(id):''});
}
const output={model:process.env.AI_MODEL,created:new Date().toISOString(),source:ui[0].name,metrics,recommendations,checks};
await writeJson('Test_Results/reviews/'+output.created.replace(/[:.]/g,'-')+'.json',output);
await writeJson('Test_Results/review.json',output);
await dashboard('Test_Results');
console.log(metrics.filter(m=>m.valid).length+' valid / '+metrics.length);
if(metrics.some(m=>!m.valid))process.exitCode=1;
