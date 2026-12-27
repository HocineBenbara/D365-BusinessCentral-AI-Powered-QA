import { test } from '@playwright/test';
import { uiGate } from '../../src/config.ts';
import { BcListPage,loadProfile } from '../../src/bc-ui.ts';
const conf=uiGate(),profile=await loadProfile(conf.profile);
for(const entry of profile.pages){
 test(`${entry.caseId} ${entry.req} | Open configured Business Central list in View mode`,async({page})=>{
  await new BcListPage(page,conf.target).openAndVerify(entry);
 });
}
