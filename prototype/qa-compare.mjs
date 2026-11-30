import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';

const browser = await chromium.launch({ headless: true, executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' });
const page = await browser.newPage();
const sourceWelcome = readFileSync('../reference-page-4.png').toString('base64');
const sourceAuth = readFileSync('../reference-page-6.png').toString('base64');
for (const [name, source, capture, crop] of [
  ['welcome', sourceWelcome, 'qa-welcome.png', [68, 116, 337, 742]],
  ['register', sourceAuth, 'qa-register.png', [68, 116, 337, 742]],
  ['otp', sourceAuth, 'qa-otp.png', [748, 116, 337, 742]],
]) {
  const implementation = readFileSync(capture).toString('base64');
  const dataUrl = await page.evaluate(async ({ source, implementation, crop }) => {
    const load = (base64) => new Promise((resolve) => { const img = new Image(); img.onload = () => resolve(img); img.src = 'data:image/png;base64,' + base64; });
    const a = await load(source), b = await load(implementation);
    const canvas = document.createElement('canvas'); canvas.width = 806; canvas.height = 852;
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0,0,806,852);
    ctx.drawImage(a, crop[0],crop[1],crop[2],crop[3],0,0,393,852);
    ctx.drawImage(b,0,0,393,852,413,0,393,852);
    return canvas.toDataURL('image/png');
  }, { source, implementation, crop });
  writeFileSync('qa-comparison-' + name + '.png', Buffer.from(dataUrl.split(',')[1], 'base64'));
}
await browser.close();
