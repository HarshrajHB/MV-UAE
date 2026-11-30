import { chromium } from '@playwright/test';
import { readFileSync,writeFileSync } from 'node:fs';
const root='reference/Meetvoy-V2-Onboarding/references/approved-screens/individual/';
const browser=await chromium.launch({headless:true,executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'});
const page=await browser.newPage();
for(const [source,capture,name] of [
  ['06-teaser-coffee.png','qa-onboarding-story.png','story'],
  ['12-profile.png','qa-onboarding-profile.png','profile'],
  ['19-pledge.png','qa-onboarding-pledge.png','pledge'],
  ['20-privacy.png','qa-onboarding-privacy.png','privacy'],
  ['21-kyc-intro.png','qa-onboarding-kyc.png','kyc'],
  ['25-verified.png','qa-onboarding-verified.png','verified'],
  ['28-welcome-member.png','qa-onboarding-welcome.png','welcome'],
  ['10-ready.png','qa-ready-to-dashboard.png','ready'],
  ['30-restricted-home.png','qa-guest-dashboard.png','guest-dashboard'],
]){
  const original=readFileSync(root+source).toString('base64');const result=readFileSync(capture).toString('base64');
  const url=await page.evaluate(async({original,result})=>{
    const load=b=>new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img);img.src='data:image/png;base64,'+b});
    const a=await load(original),b=await load(result);const c=document.createElement('canvas');c.width=806;c.height=852;
    const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,806,852);ctx.drawImage(a,0,0,a.width,a.height,0,0,393,852);ctx.drawImage(b,0,0,393,852,413,0,393,852);return c.toDataURL('image/png');
  },{original,result});writeFileSync('qa-onboarding-comparison-'+name+'.png',Buffer.from(url.split(',')[1],'base64'));
}
await browser.close();
