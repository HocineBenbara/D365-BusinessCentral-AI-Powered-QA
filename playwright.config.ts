import { defineConfig } from '@playwright/test';
import path from 'node:path';
const runDir=process.env.QA_RUN_DIR||'Test_Results/direct';
const suite=process.env.QA_SUITE||'contract';
if(!['contract','live-ui','cronus-ui'].includes(suite))throw new Error('Unknown suite');
const privateEvidence=suite==='live-ui'&&process.env.BC_ALLOW_UI_EVIDENCE==='1';
export default defineConfig({
 testDir:'./tests',testMatch:suite+'/**/*.spec.ts',workers:suite==='contract'?2:1,fullyParallel:false,timeout:70000,
 expect:{timeout:10000},retries:0,
 outputDir:path.join(runDir,'artifacts'),
 reporter:[['list'],['json',{outputFile:path.join(runDir,'results.json')}],['html',{outputFolder:path.join(runDir,'playwright-html'),open:'never'}]],
 use:{screenshot:privateEvidence?'on':'off',video:privateEvidence?'on':'off',trace:privateEvidence?'on':'off',
 ...(suite==='live-ui'?{storageState:process.env.BC_UI_STORAGE_STATE||'private/bc.storage.json'}:{}),
 ...(process.env.QA_CHROMIUM_PATH?{launchOptions:{executablePath:process.env.QA_CHROMIUM_PATH}}:{})}
});

