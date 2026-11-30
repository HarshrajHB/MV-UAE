import { chromium } from '@playwright/test';

const browser=await chromium.launch({headless:true,executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'});
const page=await browser.newPage({viewport:{width:1400,height:1200},deviceScaleFactor:1});
const errors=[];
const consoleErrors=[];
page.on('pageerror',error=>errors.push(error.message));
page.on('console',message=>{if(message.type()==='error'&&!message.text().includes('Failed to load resource'))consoleErrors.push(message.text());});
const capture=async path=>{await page.mouse.move(0,0);await page.waitForTimeout(250);await page.getByTestId('device-screen').screenshot({path});};

await page.goto('http://127.0.0.1:4173/');
await page.evaluate(()=>{
  localStorage.clear();
  localStorage.setItem('meetvoy-members',JSON.stringify(['509988776']));
  localStorage.setItem('meetvoy-onboarding-509988776',JSON.stringify({step:11,name:'Aisha',bio:'New to Dubai. Always happy to find a good coffee and a relaxed plan.',age:'30',language:'English',prompt:'My perfect Friday',answer:'Coffee, a sunset walk and easy conversation.',goals:[],categories:['Food & Drinks','Going Out'],activities:['Coffee','Cinema'],vibe:['Quiet places','Early bird'],slots:['AM5','PM6'],slotTimes:{AM5:{from:'09:00',till:'12:00'},PM6:{from:'17:00',till:'20:00'}},area:'JLT',workArea:'',distance:'Within 15 minutes',womenOnly:false,alcoholFree:false,smokeFree:true,pledges:['Friendship','No selling','Show up','Respect'],offers:false,analytics:false,verified:true,doc:'Emirates ID',notifications:false,consent:true,photo:'',minAge:25,maxAge:38,matchLanguages:[],matchCountry:'Any'}));
});
await page.getByRole('button',{name:'I already have an account'}).click();
await page.getByLabel('Mobile number').fill('50 998 8776');
await page.getByRole('button',{name:'Send code'}).click();
await page.getByLabel('Verification code').fill('482719');
await page.getByRole('button',{name:'Continue',exact:true}).click();
await page.getByText('Buddy member').waitFor();

await page.getByRole('navigation',{name:'Main navigation'}).getByRole('button',{name:'Me',exact:true}).click();
await page.getByRole('heading',{name:'Aisha'}).waitFor();
if(await page.getByText('Buddy · Your current plan').count()!==1)throw new Error('Profile hub does not show the current Buddy membership');
await capture('qa-profile-hub.png');

await page.getByRole('button',{name:/View Profile/}).click();
await page.getByText('New to Dubai. Always happy to find a good coffee').waitFor();
await page.getByRole('button',{name:'Edit'}).click();
await page.getByLabel('A little about you').fill('Coffee, city walks and meeting kind people.');
await page.getByRole('button',{name:'Save profile'}).click();
await page.getByText('Coffee, city walks and meeting kind people.').waitFor();
await capture('qa-view-profile.png');

await page.getByRole('button',{name:'Back'}).click();
await page.getByRole('button',{name:/Membership/}).click();
await page.getByText('Current plan').waitFor();
await page.locator('.membership-card.close').getByText('AED 199/month').waitFor();
await capture('qa-membership-buddy.png');
await page.getByRole('button',{name:'Choose Close Buddy'}).click();
await page.getByLabel('Name on card').fill('Aisha Demo');
await page.getByLabel('Card number').fill('4242424242424242');
await page.getByLabel('Expiry').fill('1228');
await page.getByLabel('CVC').fill('123');
await capture('qa-membership-checkout.png');
await page.getByRole('button',{name:/Confirm demo membership/}).click();
await page.getByRole('heading',{name:'You’ve made more room for your people.'}).waitFor();
if(await page.evaluate(()=>localStorage.getItem('meetvoy-tier-509988776'))!=='Close Buddy')throw new Error('Close Buddy membership was not saved');
await capture('qa-membership-success.png');
await page.getByRole('button',{name:'View membership'}).click();
if(await page.locator('.membership-card.close').getByText('Current plan').count()!==1)throw new Error('Close Buddy is not shown as the current plan after checkout');

await page.getByRole('navigation',{name:'Main navigation'}).getByRole('button',{name:'Me',exact:true}).click();
await page.getByRole('button',{name:'Log out'}).click();
await page.getByRole('heading',{name:'See you again soon?'}).waitFor();
await page.getByRole('button',{name:'Stay signed in'}).click();
if(errors.length||consoleErrors.length)throw new Error([...errors,...consoleErrors].join('\n'));
console.log('Profile and membership QA passed');
await browser.close();
