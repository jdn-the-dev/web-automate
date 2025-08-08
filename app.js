import puppeteer from 'puppeteer';
import dotenv from 'dotenv';
dotenv.config();

// Launch the browser and open a new blank page
const browser = await puppeteer.launch({ headless: false });
const page = await browser.newPage();

const CHANGE_URL = process.env.CHANGE_URL;

// Navigate the page to a URL.
await page.goto(CHANGE_URL);

// Function to log into Microsoft SSO
async function loginMicrosoftSSO(page) {
  // Wait for the Microsoft login page to load
  await page.waitForSelector('input[type="email"]', { timeout: 30000 });
  await page.type('input[type="email"]', process.env.MS_EMAIL);
  await page.click('input[type="submit"]');

  // Wait for password input
  await page.waitForSelector('input[type="password"]', { timeout: 30000 });
  await page.type('input[type="password"]', process.env.MS_PASSWORD);

  // Ensure the password field is blurred before clicking submit
  await page.focus('input[type="password"]');
  await page.keyboard.press('Tab');

  // Wait for the submit button to be enabled and visible
  await page.waitForSelector('input[type="submit"]:not([disabled])', { visible: true, timeout: 10000 });

  // Try clicking the submit button
  try {
    await page.click('input[type="submit"]:not([disabled])');
  } catch (e) {
    await page.keyboard.press('Enter');
  }

  // Try native DOM click as a fallback
  try {
    await page.evaluate(() => {
      const btn = document.querySelector('input[type="submit"]:not([disabled])');
      if (btn) btn.click();
    });
  } catch (e) {
    // ignore
  }

  // Check for error messages on the page
  const errorText = await page.evaluate(() => {
    const err = document.querySelector('.error, .alert, .field-validation-error');
    return err ? err.innerText : null;
  });

  // Wait for navigation or indicate failure
  try {
    await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 60000 });
  } catch (e) {
    // Optionally, take a screenshot for debugging
    await page.screenshot({ path: 'login-failure.png' });
  }
}

// Function to click the "Normal" <a> tag
async function clickNormalLink(page) {
  // Wait for the specific <a> tag containing "Normal:" to appear
   await page.waitForSelector('a', { timeout: 30000 });
  // Use XPath to match the <a> tag whose text starts with "Normal:"
  // Wait for an <a> tag whose text starts with "Normal:"
  await page.waitForFunction(() => {
    return Array.from(document.querySelectorAll('a')).some(
      el => el.textContent && el.textContent.trim().startsWith('Normal:')
    );
  }, { timeout: 30000 }); 

/*   // Find and click the <a> tag
  const normalLinks = await page.$$('a');
  for (const link of normalLinks) {
    const text = await page.evaluate(el => el.textContent, link);
    if (text && text.trim().startsWith('Normal:')) {
      await link.click();
      await new Promise(resolve => setTimeout(resolve, 10000));

      return;
    }
  }
    await normalLink.click();
    await new Promise(resolve => setTimeout(resolve, 10000));

    return; */
  }

// Call the login function
await loginMicrosoftSSO(page);


// Wait for the page to load and display the expected content
await new Promise(resolve => setTimeout(resolve, 10000));
console.log('Page loaded, waiting for expected content...');
await page.goto(CHANGE_URL);
// Wait for the h2 with the expected text using XPath
// Wait for the h2 with the expected text using Puppeteer's XPath support
console.log('Looking for h2 elements...outer..');
console.log('Waiting for h2 with "What type of change is required?"...');
await page.waitForFunction(() => {
  const h2s = Array.from(document.querySelectorAll('h2'));
  return h2s.some(h2 => h2.textContent && h2.textContent.includes('What type of change is required?'));
}, { timeout: 30000 });
console.log('Found h2 with "What type of change is required?".');

await clickNormalLink(page);

console.log('Clicked on the "Normal" link, waiting for the next step...');
// Set screen size.
await page.setViewport({width: 1080, height: 1024});

await new Promise(resolve => setTimeout(resolve, 10000));

await browser.close();