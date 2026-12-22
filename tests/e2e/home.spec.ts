import { expect, test } from '@playwright/test'
import { mockApi, seedFavorites } from './fixtures/api'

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

test('faixa de ferramentas tem 2 mini cards e navega', async ({ page }) => {
  await seedFavorites(page, [1, 2, 3])
  await mockApi(page)
  await page.goto('/')

  const tools = page.getByRole('region', { name: 'Ferramentas' })
  const favoritesCard = tools.getByRole('link', {
    name: 'Favoritos Sua coleção pessoal 3',
  })
  await expect(favoritesCard).toContainText('3')
  await expect(
    tools.getByRole('link', { name: 'Comparador Até 3 espécies lado a lado' })
  ).toBeVisible()
  await expect(tools.getByRole('link', { name: /API Docs/ })).toHaveCount(0)

  await favoritesCard.click()
  await expect(page).toHaveURL(/\/favorites$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Meus Favoritos' })).toBeVisible()

  await page.goto('/')
  await page.getByRole('link', { name: 'Comparador Até 3 espécies lado a lado' }).click()
  await expect(page).toHaveURL(/\/compare$/)
  await expect(
    page.getByRole('heading', { level: 1, name: 'Comparador de Espécies' })
  ).toBeVisible()
})
