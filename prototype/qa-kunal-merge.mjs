import { chromium } from '@playwright/test';

const browser=await chromium.launch({headless:true,executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'});
const page=await browser.newPage({viewport:{width:1400,height:1200},deviceScaleFactor:1});
const errors=[];
page.on('pageerror',error=>errors.push(error.message));

const phone='507771122';
const tomorrow=new Date();
tomorrow.setDate(tomorrow.getDate()+2);
const date=tomorrow.toISOString().slice(0,10);

await page.goto('http://127.0.0.1:4173/');
await page.evaluate(({phone,date})=>{
  localStorage.clear();
  localStorage.setItem('meetvoy-members',JSON.stringify([phone]));
  localStorage.setItem(`meetvoy-onboarding-${phone}`,JSON.stringify({name:'Aisha',categories:['Food & Drinks'],slots:['AM5','PM6'],area:'JLT',pledges:['Friendship','Respect','Reliability','Safety'],consent:true,verified:true}));
  localStorage.setItem(`meetvoy-plans-${phone}`,JSON.stringify([
    {id:'mine-circle-plan',origin:'mine',status:'scheduled',title:'Dinner with Weekend Friends',activity:'Food & Drinks',subcategory:'Dinner',date,time:'19:30',venue:'JLT, Dubai',capacity:4,people:['You','Maya','Priya','Sara'],invitedMembers:['Maya','Priya','Sara'],joined:true,audience:'Your Circle',circleName:'Weekend Friends',note:'A relaxed Circle dinner.',womenOnly:false},
    {id:'open-with-space',origin:'suggestion',status:'open',title:'Open padel with space',activity:'Sports & Fitness',subcategory:'Padel',date,time:'18:30',venue:'JLT Padel Club, Dubai',capacity:4,people:['Maya','Priya'],joined:false,audience:'Open to members',note:'Two places are still open.',womenOnly:false},
    {id:'open-full',origin:'suggestion',status:'open',title:'Full coffee plan',activity:'Food & Drinks',subcategory:'Coffee',date,time:'17:00',venue:'JLT Coffee House, Dubai',capacity:4,people:['Maya','Priya','Sara','Noor'],joined:false,audience:'Open to members',note:'This plan is full.',womenOnly:false},
    {id:'open-circle',origin:'circle',status:'open',title:'Circle-only walk',activity:'Day Trips & Outdoors',subcategory:'Walking',date,time:'08:00',venue:'JLT Park, Dubai',capacity:5,people:['Maya','Priya'],joined:false,audience:'Your Circle',circleName:'Weekend Friends',note:'For the Circle.',womenOnly:false}
  ]));
}, {phone,date});

await page.getByRole('button',{name:'I already have an account'}).click();
await page.getByLabel('Mobile number').fill('50 777 1122');
await page.getByRole('button',{name:'Send code'}).click();
await page.getByLabel('Verification code').fill('482719');
await page.getByRole('button',{name:'Continue',exact:true}).click();
await page.getByText('Buddy member').waitFor();

if(await page.getByText('How Meetvoy works',{exact:true}).count())throw new Error('How Meetvoy works remains on Home');
if(await page.getByRole('button',{name:'How it works',exact:true}).count())throw new Error('How it works action remains on Home');
const homeWhen=await page.locator('.plan-deck-when').first().innerText();
if(!homeWhen.includes('|'))throw new Error('Home plan date and time are not visibly separated');

await page.getByRole('navigation',{name:'Main navigation'}).getByRole('button',{name:'Plans'}).click();
const planViews=page.getByRole('group',{name:'Plan views'});
if(await planViews.getByRole('button').count()!==3)throw new Error('Plans must show For you, My plans and Join a plan');
await planViews.getByRole('button',{name:'Join a plan'}).click();
await page.getByRole('button',{name:/Open padel with space/}).waitFor();
if(await page.getByText('Full coffee plan').count())throw new Error('A full plan appeared in Join a plan');
if(await page.getByText('Circle-only walk').count())throw new Error('A Circle-only plan appeared in Join a plan');
await page.getByTestId('device-screen').screenshot({path:'qa-kunal-join-plan.png'});
await page.getByRole('button',{name:'Join this plan',exact:true}).click();
await page.getByText('Open padel with space').waitFor({state:'detached'});
await planViews.getByRole('button',{name:'My plans'}).click();
await page.getByRole('button',{name:/Open padel with space/}).waitFor();
await page.getByRole('button',{name:/Dinner with Weekend Friends/}).click();
await page.getByRole('heading',{name:'Dinner with Weekend Friends'}).waitFor();
if(await page.getByRole('button',{name:/Ask another Circle member/}).count())throw new Error('Circle plan exposes a redundant member invitation action');

await page.getByRole('navigation',{name:'Main navigation'}).getByRole('button',{name:'Social'}).click();
for(const name of ['Circles','Communities','My Yaars'])await page.getByRole('tab',{name}).waitFor();

if(errors.length)throw new Error(errors.join('\n'));
await browser.close();
console.log('Kunal selective merge QA passed');
