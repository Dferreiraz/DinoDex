import { expect, test } from '@playwright/test'
import { mockApi } from './fixtures/api'

test.beforeEach(async ({ page }) => {
  await mockApi(page)
})

test('/dex redireciona para /dex/1 e busca rápida por número funciona', async ({ page }) => {
  await page.goto('/dex')

  await expect(page).toHaveURL(/\/dex\/1$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Tyrannosaurus Rex' })).toBeVisible()

  await page.getByLabel('Buscar dinossauro por nome ou número').fill('#002')
  await page.getByRole('button', { name: 'Buscar' }).click()

  await expect(page).toHaveURL(/\/dex\/2$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Triceratops' })).toBeVisible()
})
