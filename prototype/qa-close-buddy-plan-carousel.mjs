import { chromium } from '@playwright/test';

const browser=await chromium.launch({headless:true,executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'});
const page=await browser.newPage({viewport:{width:1400,height:1200},deviceScaleFactor:1});
const errors=[];
const consoleErrors=[];
page.on('pageerror',error=>errors.push(error.message));
page.on('console',message=>{if(message.type()==='error'&&!message.text().includes('Failed to load resource'))consoleErrors.push(message.text());});

await page.goto('http://127.0.0.1:4173/?tier=close-buddy');
await page.evaluate(()=>{
  localStorage.clear();
  localStorage.setItem('meetvoy-members',JSON.stringify(['509988776']));
  localStorage.setItem('meetvoy-onboarding-509988776',JSON.stringify({name:'Aisha',categories:['Food & Drinks'],slots:['AM5','AM6'],area:'JLT',pledges:['Friendship','No selling','Show up','Respect'],consent:false,verified:true,step:9}));
});
await page.getByRole('button',{name:'I already have an account'}).click();
await page.getByLabel('Mobile number').fill('50 998 8776');
await page.getByRole('button',{name:'Send code'}).click();
await page.getByLabel('Verification code').fill('482719');
await page.getByRole('button',{name:'Continue',exact:true}).click();
await page.getByText('Close Buddy member').waitFor();

const carousel=page.getByRole('region',{name:'Live and upcoming plans'});
const cards=carousel.locator('.dashboard-plan-carousel-card');
if(await cards.count()<3)throw new Error('Close Buddy itinerary should include the live plan and at least two upcoming plans');
if(!await cards.first().getByText('MEETING IN PROGRESS').count())throw new Error('The live plan is not first in the itinerary');
if(await cards.nth(1).locator('.plan-live-quick').count())throw new Error('Upcoming plan incorrectly shows live quick actions');
const sizes=await carousel.evaluate(node=>({client:node.clientWidth,scroll:node.scrollWidth}));
if(sizes.scroll<=sizes.client)throw new Error('Close Buddy itinerary is not horizontally swipeable');
await carousel.evaluate(node=>{node.scrollLeft=Math.min(300,node.scrollWidth-node.clientWidth);});
if(await carousel.evaluate(node=>node.scrollLeft)<=0)throw new Error('Close Buddy itinerary did not scroll horizontally');
await carousel.evaluate(node=>{node.scrollLeft=0;});
await page.mouse.move(0,0);
await page.waitForTimeout(250);
await page.getByTestId('device-screen').screenshot({path:'qa-close-buddy-plan-carousel.png'});

await cards.nth(1).getByRole('button',{name:/Open Padel after work plan/}).click();
await page.getByRole('heading',{name:'Padel after work'}).waitFor();
if(errors.length||consoleErrors.length)throw new Error([...errors,...consoleErrors].join('\n'));
console.log('Close Buddy plan carousel QA passed');
await browser.close();
