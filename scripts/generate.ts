import { generate } from '../src/ai.ts';
const result=await generate(process.argv[2]||'.generated/scenario-proposals.json');
console.log(result.cases.length+' scenario proposals ('+result.mode+'), review required.');
