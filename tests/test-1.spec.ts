import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://pruoneph.prulifeuk.com.ph/ecq/?ecq_id=66a5f99b-3930-40a8-996d-1f367964a28d');
  await page.getByRole('textbox').fill('5');
  await page.getByRole('textbox').click();
  await page.getByRole('textbox').fill('522434');
  await page.getByRole('textbox').press('Enter');
  await page.getByRole('button', { name: 'VALIDATE' }).click();
  await page.getByRole('button', { name: 'VALIDATE' }).click();
});