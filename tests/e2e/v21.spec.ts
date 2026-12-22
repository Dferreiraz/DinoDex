import { expect, test } from '@playwright/test'
import { mockApi } from './fixtures/api'

test.beforeEach(async ({ page }) => {
  await mockApi(page)
})

test('favoritos persistem após reload e o comparador monta a tabela', async ({ page }) => {
  await page.goto('/atlas')
  await page.getByRole('button', { name: /Ver detalhes de/ }).first().waitFor()

  const firstName = (
    (await page.getByRole('heading', { level: 2 }).first().textContent()) ?? ''
  ).trim()

  await page.getByRole('button', { name: 'Adicionar aos favoritos' }).first().click()
  await expect(
    page.getByRole('complementary', { name: 'Favoritos' }).getByRole('link', {
      name: `Ir para ${firstName}`,
    })
  ).toBeVisible()

  await page.reload()
  await expect(
    page.getByRole('complementary', { name: 'Favoritos' }).getByRole('link', {
      name: `Ir para ${firstName}`,
    })
  ).toBeVisible()

  await page.goto('/favorites')
  await expect(page.getByRole('button', { name: /Ver detalhes de/ })).toHaveCount(1)

  await page.goto('/compare')
  await page.locator('#compare-select option[value="1"]').waitFor({ state: 'attached' })
  await page.getByLabel('Adicionar espécie').selectOption('1')
  await page.getByLabel('Adicionar espécie').selectOption('2')

  await expect(page.getByRole('table')).toBeVisible()
  await expect(page.getByRole('columnheader', { name: /Tyrannosaurus Rex/ })).toBeVisible()
  await expect(page.getByRole('columnheader', { name: /Triceratops/ })).toBeVisible()
})
