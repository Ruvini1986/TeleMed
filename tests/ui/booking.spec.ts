import { expect, test } from '@playwright/test';

test('admin onboards a doctor, patient registers, books and cancels', async ({ page }) => {
  const signIn = async (email: string) => {
    await page.goto('/');
    await page.locator('#login [name=email]').fill(email);
    await page.locator('#login [name=password]').fill('synthetic-password');
    await page.getByRole('button', { name: 'Sign in' }).click();
  };

  await signIn('admin@example.test');
  const onboard = page.locator('#onboard');
  for (const [name, value] of Object.entries({ name: 'Dr Synthetic', specialty: 'Cardiology', fee: '2500.00', startHour: '0', endHour: '24', email: 'doc@example.test', password: 'synthetic-password' })) {
    await onboard.locator(`[name=${name}]`).fill(value);
  }
  await page.getByRole('button', { name: 'Add doctor' }).click();
  await expect(page.getByRole('status')).toHaveText('Doctor added');

  await page.getByRole('button', { name: 'Sign out' }).click();
  const register = page.locator('#register');
  await register.locator('[name=name]').fill('Synthetic Patient');
  await register.locator('[name=dateOfBirth]').fill('1990-05-05');
  await register.locator('[name=email]').fill('patient@example.test');
  await register.locator('[name=password]').fill('synthetic-password');
  await page.getByRole('button', { name: 'Register' }).click();

  await page.locator('#search [name=specialty]').fill('Cardiology');
  await page.getByRole('button', { name: 'Search' }).click();
  await page.getByRole('button', { name: 'Show slots' }).click();
  // The last listed slot is hours ahead, so the one-hour cancellation limit cannot apply.
  await page.getByRole('button', { name: 'Book' }).last().click();
  await expect(page.locator('#appointments')).toContainText('BOOKED');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.locator('#appointments')).toContainText('CANCELLED');
});
