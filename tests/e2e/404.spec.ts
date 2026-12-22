import { expect, test } from '@playwright/test'
import { mockApi } from './fixtures/api'

test.beforeEach(async ({ page }) => {
  await mockApi(page)
})

test('/dex/99999 mostra 404 de dinossauro', async ({ page }) => {
  await page.goto('/dex/99999')

  await expect(
    page.getByRole('heading', { name: '404 - Dinossauro não encontrado' })
  ).toBeVisible({ timeout: 20_000 })
})

test('rota inexistente mostra NotFoundPage', async ({ page }) => {
  await page.goto('/rota-inexistente')

  await expect(
    page.getByRole('heading', { name: '404 - Dinossauro não encontrado' })
  ).toBeVisible()
})
