import { expect, test } from '@playwright/test'
import { mockApi } from './fixtures/api'

test.beforeEach(async ({ page }) => {
  await mockApi(page)
})

test('atlas → modal → scanner mostra o mesmo dinossauro', async ({ page }) => {
  await page.goto('/atlas')

  const firstCard = page.getByRole('button', { name: /Ver detalhes de/ }).first()
  await expect(firstCard).toBeVisible({ timeout: 20_000 })
  await firstCard.click()

  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()

  const name = (await dialog.getByRole('heading').first().textContent())?.trim()
  expect(name).toBeTruthy()

  await dialog.getByRole('link', { name: /no Scanner/ }).click()

  await expect(page).toHaveURL(/\/dex\/\d+/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(name ?? '')
  await expect(page.getByRole('tablist', { name: 'Informações do dinossauro' })).toBeVisible()
})
