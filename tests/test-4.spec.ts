import { test, expect, chromium } from '@playwright/test';
import { MailSlurp } from 'mailslurp-client';
import path from 'path';
import os from 'os';
import fs from 'fs';

test.setTimeout(180000 * 3); // 3 loops

test('Full Flow with Signature + Email (Three Loops)', async () => {
  const mailslurp = new MailSlurp({
    apiKey: '51e98463cadb5fd29e79b9bb3f7cc59227af429e4257c6dc58bc37f0e26b83e4'
  });
  const inboxId = '8ddd2a1a-9ec9-442e-a3c8-0d7290b5bac4';

  const paymentMethods = ['Credit Card', 'Mobile Wallet', 'Bills Payment'];

  // ---------- BROWSER 1 ----------
  const browser1 = await chromium.launch({ headless: false });
  const context1 = await browser1.newContext({
    geolocation: { latitude: 14.5995, longitude: 120.9842 },
    permissions: ['geolocation'],
    locale: 'en-PH'
  });

  await context1.grantPermissions(['geolocation'], {
    origin: 'https://pruoneph.prulifeuk.com.ph'
  });

  const page1 = await context1.newPage();
  await page1.goto('https://pruoneph.prulifeuk.com.ph/web');

  // 🔑 LOGIN
  await page1.getByRole('textbox', { name: 'Username' }).fill('70108186');
  await page1.getByRole('textbox', { name: 'Password' }).fill('Default@102');
  await page1.getByRole('button', { name: 'LOG IN' }).click();
  await expect(page1).toHaveURL('https://pruoneph.prulifeuk.com.ph/web/home');

  await page1.getByText('Customer Tracker').click();
  for (let loop = 0; loop < 3; loop++) {
    console.log(`🚀 Loop ${loop + 1} started with Payment Method: ${paymentMethods[loop]}`);

    await page1.getByRole('heading', { name: 'Mr Dummy Lim Ang Surrounding, 24' }).locator('..').click();
    await page1.locator('.application > .top > div:nth-child(3)').first().click();

    // ✅ CONFIRM
    await page1.getByText('CONFIRM', { exact: true }).click();
    await page1.waitForTimeout(2000);

    // 💳 INITIAL PAYMENT
    await page1.locator('#conversation > div:nth-child(1) .cards > div:nth-child(3)').click();
    const initialPaymentSection = page1.locator('text="What method will you use for Initial Payment?"').locator('../..');
    await initialPaymentSection.locator('.show').click();
    await page1.getByText(paymentMethods[loop]).click();
    await page1.getByRole('button', { name: 'DONE' }).click();
    await page1.locator('.popup-container').getByRole('button', { name: 'PROCEED', exact: true }).click();
    await expect(page1.getByText('Mr Dummy Lim Ang Surrounding , 24')).toBeVisible();

    // 📄 NEXT CARD
    await page1.locator('#conversation > div:nth-child(1) .cards > div:nth-child(4)').click();
    await page1.getByRole('button', { name: 'DONE' }).click();
    await page1.locator('.popup-container').getByRole('button', { name: 'PROCEED', exact: true }).click();
    await expect(page1.getByText('Mr Dummy Lim Ang Surrounding , 24')).toBeVisible();

    // 📷 UPLOAD PHOTO
    await page1.locator('#conversation > div:nth-child(1) .cards > div:nth-child(12)').click();
    if (loop === 2) {
      // Bills Payment → two photos
      const photoBoxes = page1.locator('.box', { hasText: 'Add Photo' });
      const count = await photoBoxes.count();
      for (let i = 0; i < count; i++) {
        const fileChooserPromise = page1.waitForEvent('filechooser');
        await photoBoxes.nth(i).click();
        const fileChooser = await fileChooserPromise;
        await fileChooser.setFiles('tests/1.png');
        await page1.waitForSelector('.loading-spinner', { state: 'detached', timeout: 20000 });
      }
    } else {
      // Credit Card / Mobile Wallet → one photo
      const fileChooserPromise = page1.waitForEvent('filechooser');
      await page1.locator('.box', { hasText: 'Add Photo' }).first().click();
      const fileChooser = await fileChooserPromise;
      await fileChooser.setFiles('tests/1.png');
      await page1.waitForSelector('.loading-spinner', { state: 'detached', timeout: 20000 });
    }

    // 🛒 SELLING PROCESS
    const sellingProcess = page1.locator('text="Type of Selling Process"').locator('../..');
    await sellingProcess.locator('.show').click();
    await page1.getByText('Non-Face-to-Face').click();
    await page1.getByText('I do hereby attest that the uploaded documents are authentic, accurate and complete.').click();
    await page1.getByRole('button', { name: 'DONE' }).click();
    await expect(page1.getByText('Mr Dummy Lim Ang Surrounding , 24')).toBeVisible();

    // 📑 AGENT REPORT
    await page1.locator('#conversation > div:nth-child(1) .cards > div:nth-child(14)').click();
    await page1.getByPlaceholder('Number of years').fill('1');
    await page1.locator('[id="personalInfo[\'0\'].agentReport.isRelatedTo"] label').filter({ hasText: 'No' }).click();
    await page1.locator('[id="personalInfo[\'0\'].agentReport.isRelatedToFellowActiveAgent"]').filter({ hasText: 'No' }).click();
    await page1.getByPlaceholder('Please provide details').fill('1');
    await page1.locator('[id="personalInfo[\'0\'].agentReport.knowAnyOtherCondition"]').getByRole('radio', { name: 'No' }).check();
    await page1.locator('[id="personalInfo[\'0\'].agentReport.anyChangeInExistingInsurance"]').getByRole('radio', { name: 'No' }).check();
    await page1.locator('[id="personalInfo[\'0\'].agentReport.premiumPaidByLoanOrWithdrawal"]').getByRole('radio', { name: 'No' }).check();
    await page1.locator('[id="personalInfo[\'0\'].agentReport.recommendedproductofferpremiumrange"] label').filter({ hasText: 'No' }).click();
    await page1.locator('[id="personalInfo[\'0\'].agentReport.productAddressTheIdentifiedShortFall"]').getByRole('radio', { name: 'No' }).click();
    await page1.locator('[id="personalInfo[\'0\'].agentReport.isRelatedToFellowActiveAgent"]').getByRole('radio', { name: 'No' }).check();
    await page1.locator('label').filter({ hasText: 'Result of Assessment' }).click();
    await page1.locator('[id="personalInfo[\'0\'].agentReport.agentConfirmation"] label').filter({ hasText: 'Yes' }).click();
    await page1.locator('[id="personalInfo[\'0\'].agentReport.confirmation"] div').click();
    await page1.locator('[id="personalInfo[\'0\'].agentReport.attestContact"] div').click();
    await page1.getByRole('button', { name: 'DONE' }).click();
    await expect(page1.getByText('Mr Dummy Lim Ang Surrounding , 24')).toBeVisible();

    // 📦 PURCHASE REVIEW
    await page1.locator('#conversation > div:nth-child(1) .cards > div:nth-child(13)').click();
    await page1.locator('[id="purchaseReview.termsAndCondition.policyHolder.acknowledge"] div').click();
    await page1.locator('[id="purchaseReview.termsAndCondition.dataPrivacy.policyHolder.acknowledge"] div').click();
    await page1.getByRole('button', { name: 'Share Link' }).click();

    // 📩 Get Verification Code
    const verificationText = await page1.locator('text=Verification Code').textContent();
    const verificationCode = verificationText?.match(/\d+/)?.[0] ?? '';
    console.log(`🔑 Loop ${loop + 1} Verification Code:`, verificationCode);

    // ✍️ SIGNATURE
    const canvas = page1.locator('canvas.signPad');
    await canvas.waitFor({ state: 'visible', timeout: 10000 });
    await canvas.scrollIntoViewIfNeeded();
    const box = await canvas.boundingBox();
    if (box) {
      const startX = box.x + 50;
      const startY = box.y + box.height / 2;
      await page1.mouse.move(startX, startY);
      await page1.mouse.down();
      for (let i = 1; i <= 6; i++) {
        await page1.mouse.move(startX + i * 50, startY + Math.sin(i) * 15);
      }
      await page1.mouse.up();
    }
    await page1.getByRole('button', { name: 'DONE' }).click();
    await expect(page1.getByText('Mr Dummy Lim Ang Surrounding , 24')).toBeVisible();

    // ---------- BROWSER 2 ----------
    console.log(`📩 Loop ${loop + 1} Waiting for NEW unread email...`);
    const email = await mailslurp.waitForLatestEmail(inboxId, 60000, true);
    if (!email || !email.body) throw new Error("⚠️ No unread email received.");
    console.log(`✅ New email received: ${email.subject}`);

    const linkMatch = email?.body?.match(/<a[^>]+href=['"]([^'"]+)['"][^>]*>Click here<\/a>/i);
    if (!linkMatch || !linkMatch[1]) throw new Error("⚠️ No 'Click here' hyperlink found.");
    const emailLink = linkMatch[1];

    const browser2 = await chromium.launch({ headless: false });
    const context2 = await browser2.newContext({
      geolocation: { latitude: 14.5995, longitude: 120.9842 },
      permissions: ['geolocation'],
      locale: 'en-PH'
    });
    await context2.grantPermissions(['geolocation'], {
      origin: 'https://pruoneph.prulifeuk.com.ph/ecq/'
    });

    const page2 = await context2.newPage();
    await page2.goto(emailLink);

    // Validate code
    await page2.locator('input[type="text"]').fill(verificationCode);
    await page2.waitForTimeout(3000);
    await page2.getByRole('button', { name: 'VALIDATE' }).click();

    await expect(page2).toHaveURL(/https:\/\/pruoneph\.prulifeuk\.com\.ph\/ecq\//);
    try {
      const position = await page2.evaluate(() => {
        return new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            pos => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
            err => reject(err.message)
          );
        });
      });
      console.log(`📍 Loop ${loop + 1} Geolocation:`, position);
    } catch (error) {
      console.log(`⚠️ Geolocation not available: ${error}`);
    }

    const checkboxes = page2.locator('input[type="checkbox"]');
    await checkboxes.nth(0).check({ force: true });
    await checkboxes.nth(1).check({ force: true });

    const canvas1 = page2.locator('canvas.signature');
    await canvas1.waitFor({ state: 'visible', timeout: 10000 });
    await canvas1.scrollIntoViewIfNeeded();
    const box1 = await canvas1.boundingBox();
    if (box1) {
      const startX = box1.x + 50;
      const startY = box1.y + box1.height / 2;
      await page2.mouse.move(startX, startY);
      await page2.mouse.down();
      for (let i = 1; i <= 6; i++) {
        await page2.mouse.move(startX + i * 50, startY + Math.sin(i) * 15);
      }
      await page2.mouse.up();
    }
    await page2.getByRole('button', { name: 'DONE' }).click();
    await expect(page2.getByText('Credit/Debit Card')).toBeVisible({ timeout: 15000 });

    // Stay for 5 seconds
    await page2.waitForTimeout(5000);

    // --- 📸 Save screenshot
    let desktopPath = path.join(os.homedir(), 'OneDrive', 'Desktop');
    if (!fs.existsSync(desktopPath)) desktopPath = path.join(os.homedir(), 'Desktop');

    const screenshotsFolder = path.join(desktopPath, 'Health Check Screenshots');
    if (!fs.existsSync(screenshotsFolder)) fs.mkdirSync(screenshotsFolder);

    const now = new Date();
    const fileName = now.toLocaleString('en-US', {
      month: 'long', day: 'numeric', year: 'numeric',
      hour: 'numeric', minute: '2-digit', hour12: true
    }).replace(/,/g, '').replace(/:/g, '-')
      .replace(/\sAM/, ' AM').replace(/\sPM/, ' PM') + ` Loop${loop + 1}.png`;

    const filePath = path.join(screenshotsFolder, fileName);
    await page2.screenshot({ path: filePath });
    console.log(`📸 Loop ${loop + 1} Screenshot saved to: ${filePath}`);
    await browser2.close();

    // SEND button only in Loop 1
    if (loop === 0) {
      await page1.locator('div:nth-child(7) > button:nth-child(2)').first().click();
      await page1.getByRole('button', { name: 'SEND' }).click();
      await page1.waitForTimeout(6000);
      const dateStr1 = now.toLocaleString('en-US', {
        month: 'long', day: 'numeric', year: 'numeric',
        hour: 'numeric', minute: '2-digit', hour12: true
      }).replace(/,/g, '').replace(/:/g, '-')
        .replace(/\sAM/, ' AM').replace(/\sPM/, ' PM');

      const filePath1 = path.join(screenshotsFolder, `${dateStr1} SUBMISSION Loop${loop + 1}.png`);
      await page1.screenshot({ path: filePath1, fullPage: true });
      console.log(`💾 Loop ${loop + 1} Browser 1 Screenshot saved: ${filePath1}`);
    }
  }

  await browser1.close();
});
