import { expect, test } from '@playwright/test';

const ledgerFile = {
	name: 'ledger.csv',
	mimeType: 'text/csv',
	buffer: Buffer.from(
		'Ref,Amount,Date\nINV-1,100.00,2024-01-01\nINV-2,200.00,2024-01-02\nINV-3,300.00,2024-01-03'
	)
};

const bankFile = {
	name: 'bank.csv',
	mimeType: 'text/csv',
	buffer: Buffer.from(
		'Reference,Value,Posted\ninv1,100,2024-01-01\nINV 2,250,2024-01-02\nINV-4,400,2024-01-04'
	)
};

test.describe('Reconciliation workspace', () => {
	test('matches two files as soon as they are added and lists the differences', async ({
		page
	}) => {
		await page.goto('/reconcile');
		await page.locator('input[type="file"]').first().setInputFiles([ledgerFile, bankFile]);

		await expect(page.getByRole('heading', { name: '3 things to look at' })).toBeVisible();
		await expect(page.getByText('Off by -50.00')).toBeVisible();
		await expect(page).toHaveURL(/match=1/);
	});

	test('undoes removing a match', async ({ page }) => {
		await page.goto('/reconcile');
		await page.getByRole('button', { name: /System stock against the shelf/ }).click();

		await page.getByRole('button', { name: 'Remove this match' }).click();
		await page.getByRole('button', { name: 'Undo' }).first().click();

		await expect(page.getByRole('button', { name: 'Open match 1' })).toBeVisible();
	});

	test('redirects retired pages to the new flow', async ({ page }) => {
		await page.goto('/upload');
		await expect(page).toHaveURL(/\/reconcile$/);
	});
});
