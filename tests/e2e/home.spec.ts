import { expect, test } from '@playwright/test'

test('home renderiza o hero e os dois cards', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 1, name: 'DinoDex' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Modo Catálogo/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /Modo Scanner/ })).toBeVisible()
})

test('clicar no card Atlas navega para /atlas', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('link', { name: /Modo Catálogo/ }).click()

  await expect(page).toHaveURL(/\/atlas$/)
  await expect(page.getByRole('heading', { level: 1, name: 'DinoAtlas' })).toBeVisible()
})
