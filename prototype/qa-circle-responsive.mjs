import { chromium } from '@playwright/test';
const browser=await chromium.launch({headless:true,executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'});
const page=await browser.newPage({viewport:{width:1400,height:1100}});
const errors=[];page.on('pageerror',error=>errors.push(error.message));
const phone='509773344';
await page.goto('http://127.0.0.1:4173/');
await page.evaluate(phone=>{
  localStorage.setItem('meetvoy-members',JSON.stringify([phone]));
  localStorage.setItem('meetvoy-onboarding-'+phone,JSON.stringify({name:'Aisha',categories:['Food & Drinks'],slots:['AM5','PM6'],area:'JLT',pledges:[],consent:true,verified:true}));
},phone);
await page.getByRole('button',{name:'I already have an account'}).click();
await page.getByLabel('Mobile number').fill('50 977 3344');
await page.getByRole('button',{name:'Send code'}).click();
await page.getByLabel('Verification code').fill('482719');
await page.getByRole('button',{name:'Continue',exact:true}).click();
await page.getByRole('group',{name:'Member type'}).getByRole('button',{name:'Buddy',exact:true}).click();
await page.getByRole('navigation',{name:'Main navigation'}).getByRole('button',{name:'Social'}).click();
await page.getByRole('button',{name:/Weekend Friends.*Created by you/}).click();
for(const width of [320,375,390,393,414,430]){
  await page.setViewportSize({width,height:900});
  await page.waitForTimeout(220);
  const result=await page.evaluate(()=>{
    const screen=document.querySelector('[data-testid="device-screen"]').getBoundingClientRect();
    const elements=[...document.querySelectorAll('.cm-identity,.cm-plan-card,.cm-feature-card,.cm-fixed-dock,.cm-chat-fab')];
    return {screenWidth:screen.width,overflow:elements.filter(element=>{const r=element.getBoundingClientRect();return r.left<screen.left-2||r.right>screen.right+2;}).map(element=>element.className)};
  });
  if(result.overflow.length)throw new Error(width+'px overflow: '+result.overflow.join(', '));
  if(width===320||width===390||width===430)await page.screenshot({path:'qa-circle-'+width+'px.png'});
}
await page.setViewportSize({width:1400,height:1100});
await page.getByRole('button',{name:'Preview device: iPhone'}).click();
await page.getByTestId('device-option-pixel-10').click();
await page.getByRole('button',{name:'Preview device: Pixel 10'}).waitFor();
await page.getByTestId('device-screen').screenshot({path:'qa-circle-pixel.png'});
if(errors.length)throw new Error(errors.join('; '));
console.log('Circle responsive QA passed at 320, 375, 390, 393, 414, 430 and Pixel');
await browser.close();
