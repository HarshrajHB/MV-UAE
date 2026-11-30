import { chromium } from '@playwright/test';

const browser=await chromium.launch({headless:true,executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'});
const page=await browser.newPage({viewport:{width:1400,height:1200},deviceScaleFactor:1});
const errors=[];page.on('pageerror',error=>errors.push(error.message));
const phone='509556677';
await page.goto('http://127.0.0.1:4173/');
await page.evaluate(phone=>{
  localStorage.setItem('meetvoy-members',JSON.stringify([phone]));
  localStorage.setItem('meetvoy-onboarding-'+phone,JSON.stringify({name:'Aisha',categories:['Food & Drinks'],slots:['AM5','PM6'],area:'JLT',pledges:[],consent:true,verified:true}));
  localStorage.setItem('meetvoy-connections-'+phone,JSON.stringify(['Maya','Noor']));
},phone);
await page.getByRole('button',{name:'I already have an account'}).click();
await page.getByLabel('Mobile number').fill('50 955 6677');
await page.getByRole('button',{name:'Send code'}).click();
await page.getByLabel('Verification code').fill('482719');
await page.getByRole('button',{name:'Continue',exact:true}).click();
try { await page.getByText('Guest member').waitFor({timeout:5000}); await page.getByRole('group',{name:'Member type'}).getByRole('button',{name:'Buddy',exact:true}).click(); await page.getByText('Buddy member').waitFor(); } catch(error) { console.log((await page.locator('body').innerText()).slice(0,3000)); await page.screenshot({path:'qa-circle-login-debug.png'}); throw error; }
const screen=page.getByTestId('device-screen');
const nav=page.getByRole('navigation',{name:'Main navigation'});
await nav.getByRole('button',{name:'Social'}).click();
await page.getByRole('heading',{name:"Life's better with your people."}).waitFor();
await screen.screenshot({path:'qa-circle-overview.png'});
await page.getByRole('button',{name:/Weekend Friends.*Created by you/}).click();
await page.getByRole('heading',{name:'Something to look forward to'}).waitFor();
await screen.screenshot({path:'qa-circle-feed.png'});
await page.getByRole('button',{name:/Open Weekend Friends group chat/}).click();
await page.getByLabel('Message your Circle').fill('Hi');
console.log(await page.evaluate(()=>{const e=document.querySelector('.cm-chat-compose'),k=document.querySelector('.keyboard-dock'),q=x=>{const r=x.getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:r.height}};return {compose:q(e),keyboard:q(k),ancestor:e.closest('[data-keyboard-visible]')?.outerHTML.slice(0,280),page:document.querySelector('.mobile-page')?.getAttribute('data-keyboard-visible')};}));
await browser.close();
