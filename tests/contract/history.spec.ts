import {test,expect} from '@playwright/test';
import {rank,selectorHint,type Run} from '../../src/history.ts';
import type {Requirement,Result} from '../../src/ai.ts';

const req:Requirement={id:'REQ-UI-27',area:'Receipts',risk:'high',title:'Search',acceptance:'One match',steps:['Search']};
function run(status:Result['status'],suite='cronus-ui'):Run {
 return {name:'test',suite,start:'',stage:'complete',duration:1,pass:0,fail:0,skip:0,available:false,exit:0,
  results:[{id:'BC039',requirementId:req.id,status,title:'Search',durationMs:1,code:status==='failed'?'locator':''}]};
}
test('C027 | UI risk excludes injected faults, skipped cases and unrelated suites',()=>{
 const original=[run('failed','contract-fault'),run('skipped'),run('passed')];
 const copy=structuredClone(original);
 const [r]=rank(original,[req,{...req,id:'REQ-LOG-01'}]);
 expect(r).toMatchObject({attempts:1,failures:0,last:'passed',score:60});
 expect(original).toEqual(copy);
 expect(rank(original,[req])).toHaveLength(1);
});
test('C028 | Recency, risk cap and exact UI locator review',()=>{
 const failed=Array.from({length:6},()=>run('failed'));
 expect(rank(failed,[req])[0].score).toBe(80);
 const recovered=[...Array.from({length:5},()=>run('passed')),...failed];
 expect(rank(recovered,[req])[0]).toMatchObject({last:'passed',failures:6,score:40});
 expect(selectorHint('BC039')).toContain('Rechercher Réceptions achat reportées');
 expect(selectorHint('BC039')).toContain('exact: true');
});

