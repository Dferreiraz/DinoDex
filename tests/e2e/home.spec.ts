import { expect, test } from '@playwright/test'
import { mockApi } from './fixtures/api'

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

test('faixa de ferramentas mostra contador e navega', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'dinodex-favorites',
      JSON.stringify({ state: { favorites: [1, 2, 3] }, version: 1 })
    )
  })
  await mockApi(page)
  await page.goto('/')

  const favoritesChip = page.getByRole('link', { name: 'Favoritos: 3 espécies' })
  await expect(favoritesChip).toContainText('3')
  await expect(page.getByRole('link', { name: 'Comparador de espécies' })).toBeVisible()

  const apiChip = page.getByRole('link', { name: 'API Docs da DinoAtlasAPI (abre em nova aba)' })
  await expect(apiChip).toHaveAttribute('href', 'https://dinoatlasapi.onrender.com/docs')
  await expect(apiChip).toHaveAttribute('target', '_blank')

  await favoritesChip.click()
  await expect(page).toHaveURL(/\/favorites$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Meus Favoritos' })).toBeVisible()

  await page.goto('/')
  await page.getByRole('link', { name: 'Comparador de espécies' }).click()
  await expect(page).toHaveURL(/\/compare$/)
  await expect(
    page.getByRole('heading', { level: 1, name: 'Comparador de Espécies' })
  ).toBeVisible()
})
