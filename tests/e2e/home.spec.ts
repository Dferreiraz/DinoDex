import { expect, test } from '@playwright/test'

test('home renderiza o hero e os dois cards', async ({ page }) => {
  await page.goto('/')

  await expect(
    page.getByRole('heading', { level: 1, name: /Explore a era dos dinossauros/ })
  ).toBeVisible()
  await expect(page.getByRole('link', { name: /Abrir Modo DinoDex/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /Abrir Catálogo em Lista/ })).toBeVisible()
})

test('clicar no card Atlas navega para /atlas', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('link', { name: /Abrir Catálogo em Lista/ }).click()

  await expect(page).toHaveURL(/\/atlas$/)
  await expect(page.getByRole('heading', { level: 1, name: 'DinoAtlas' })).toBeVisible()
})
