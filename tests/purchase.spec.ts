import { test, expect } from '@playwright/test';

const toNumber = (text: string) => Number(text.replace(/[^0-9.]/g, ''));

test('Scenario 1: login and complete a successful purchase', async ({ page }) => {
  const product = 'Sauce Labs Backpack';

  await page.goto('/');
  await page.getByTestId('username').fill('standard_user');
  await page.getByTestId('password').fill('secret_sauce');
  await page.getByTestId('login-button').click();

  await expect(page).toHaveURL(/inventory\.html/);
  await expect(page.getByTestId('title')).toHaveText('Products');

  const item = page.getByTestId('inventory-item').filter({ hasText: product });
  const price = toNumber(await item.getByTestId('inventory-item-price').innerText());

  await item.getByRole('button', { name: 'Add to cart' }).click();
  await expect(item.getByRole('button', { name: 'Remove' })).toBeVisible();
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');

  await page.getByTestId('shopping-cart-link').click();
  await expect(page.getByTestId('title')).toHaveText('Your Cart');
  await expect(page.getByTestId('inventory-item')).toHaveCount(1);
  await expect(page.getByTestId('inventory-item-name')).toHaveText(product);

  await page.getByTestId('checkout').click();
  await expect(page.getByTestId('title')).toHaveText('Checkout: Your Information');
  await page.getByTestId('firstName').fill('John');
  await page.getByTestId('lastName').fill('Tester');
  await page.getByTestId('postalCode').fill('500001');
  await page.getByTestId('continue').click();

  await expect(page.getByTestId('title')).toHaveText('Checkout: Overview');
  await expect(page.getByTestId('inventory-item-name')).toHaveText(product);
  await expect(page.getByTestId('subtotal-label')).toHaveText(`Item total: $${price.toFixed(2)}`);

  const tax = toNumber(await page.getByTestId('tax-label').innerText());
  await expect(page.getByTestId('total-label')).toHaveText(`Total: $${(price + tax).toFixed(2)}`);

  await page.getByTestId('finish').click();
  await expect(page).toHaveURL(/checkout-complete\.html/);
  await expect(page.getByTestId('complete-header')).toHaveText('Thank you for your order!');
  await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
});
