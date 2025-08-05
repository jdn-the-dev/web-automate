import puppeteer from 'puppeteer';
// Or import puppeteer from 'puppeteer-core';

// Launch the browser and open a new blank page
const browser = await puppeteer.launch({ headless: false });
const page = await browser.newPage();

// Navigate the page to a URL.
await page.goto('https://developer.chrome.com/');

// Set screen size.
await page.setViewport({width: 1080, height: 1024});

// Type into search box using accessible input name.
await page.locator('aria/Search').fill('automate beyond recorder');

// Wait and click on first result.
await page.locator('.devsite-result-item-link').click();

// Wait for the element containing the unique string to appear.
await page.waitForSelector('text/Customize and automate', { timeout: 10000 });
const fullTitle = await page.$eval(
  'text/Customize and automate',
  el => el.textContent
);

// Print the full title.
console.log('The title of this blog post is "%s".', fullTitle);

await browser.close();