import { expect, test } from '@playwright/test'
import { mockApi, seedFavorites } from './fixtures/api'

test.beforeEach(async ({ page }) => {
  await mockApi(page)
})

test('drawer mobile abre, prende o foco e fecha com Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await seedFavorites(page, [1, 2, 3])
  await page.goto('/atlas')
  await expect(page.getByRole('button', { name: /Ver detalhes de/ }).first()).toBeVisible({
    timeout: 20_000,
  })

  const trigger = page.getByRole('button', { name: 'Abrir favoritos (3)' })
  await trigger.click()

  const dialog = page.getByRole('dialog', { name: 'Favoritos' })
  await expect(dialog).toBeVisible()
  await expect(page.getByRole('button', { name: 'Fechar favoritos' })).toBeFocused()

  await page.keyboard.press('Shift+Tab')
  await expect(page.getByRole('button', { name: 'Limpar todos' })).toBeFocused()

  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Fechar favoritos' })).toBeFocused()

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
})
