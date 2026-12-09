import { test, expect } from '@playwright/test';

const toNumber = (text: string) => Number(text.replace(/[^0-9.]/g, ''));

test('Scenario 2: login validation and cart removal', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('username').fill('invalid_user');
  await page.getByTestId('password').fill('wrong_password');
  await page.getByTestId('login-button').click();

  await expect(page.getByTestId('error')).toHaveText(
    'Epic sadface: Username and password do not match any user in this service'
  );
  await expect(page).not.toHaveURL(/inventory\.html/);

  await page.getByTestId('username').fill('standard_user');
  await page.getByTestId('password').fill('secret_sauce');
  await page.getByTestId('login-button').click();

  await expect(page).toHaveURL(/inventory\.html/);
  await expect(page.getByTestId('title')).toHaveText('Products');

  await page.getByTestId('product-sort-container').selectOption('lohi');
  await expect(page.getByTestId('active-option')).toHaveText('Price (low to high)');

  const prices = (await page.getByTestId('inventory-item-price').allInnerTexts()).map(toNumber);
  expect(prices.length).toBeGreaterThan(1);
  expect(prices).toEqual([...prices].sort((a, b) => a - b));

  const items = page.getByTestId('inventory-item');
  const firstProduct = await items.nth(0).getByTestId('inventory-item-name').innerText();
  const secondProduct = await items.nth(1).getByTestId('inventory-item-name').innerText();

  await items.nth(0).getByRole('button', { name: 'Add to cart' }).click();
  await items.nth(1).getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');

  await page.getByTestId('shopping-cart-link').click();
  await expect(page.getByTestId('title')).toHaveText('Your Cart');

  const cartNames = page.getByTestId('inventory-item-name');
  await expect(cartNames).toHaveCount(2);
  await expect(cartNames).toContainText([firstProduct, secondProduct]);

  await page
    .getByTestId('inventory-item')
    .filter({ hasText: firstProduct })
    .getByRole('button', { name: 'Remove' })
    .click();

  await expect(cartNames).toHaveCount(1);
  await expect(cartNames).toHaveText(secondProduct);
  await expect(page.getByText(firstProduct)).toHaveCount(0);
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');

  await page.getByTestId('continue-shopping').click();
  await expect(page).toHaveURL(/inventory\.html/);
  await expect(page.getByTestId('title')).toHaveText('Products');
});
