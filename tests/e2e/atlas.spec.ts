import { expect, test, type Page } from '@playwright/test'
import { mockApi, seedFavorites } from './fixtures/api'

const cards = (page: Page) => page.getByRole('button', { name: /Ver detalhes de/ })

test.beforeEach(async ({ page }) => {
  await mockApi(page)
})

async function openAtlas(page: Page) {
  await page.goto('/atlas')
  await expect(page.getByText('100 dinossauros encontrados').first()).toBeVisible({
    timeout: 20_000,
  })
}

test('carrega 24 cards na primeira página', async ({ page }) => {
  await openAtlas(page)

  await expect(cards(page)).toHaveCount(24)
  await expect(page.getByText('Página 1 de 5')).toBeVisible()
})

test('busca "tyrannosaurus" retorna 1 resultado', async ({ page }) => {
  await openAtlas(page)

  await page.getByLabel('Buscar dinossauros').fill('tyrannosaurus')

  await expect(page.getByText('1 dinossauro encontrado').first()).toBeVisible({
    timeout: 10_000,
  })
  await expect(cards(page)).toHaveCount(1)
})

test('filtro de dieta reduz os resultados', async ({ page }) => {
  await openAtlas(page)

  await page.getByLabel('Filtrar por dieta').selectOption({ label: 'Carnívoro' })

  await expect(page.getByText('40 dinossauros encontrados').first()).toBeVisible({
    timeout: 10_000,
  })
  await expect(cards(page)).toHaveCount(24)
})

test('paginação avança para a página 2', async ({ page }) => {
  await openAtlas(page)

  await page.getByRole('button', { name: 'Próxima página' }).click()

  await expect(page.getByText('Página 2 de 5')).toBeVisible()
  await expect(cards(page)).toHaveCount(24)
})

test('ordenação por numeração desc sincroniza com a URL e sobrevive ao reload', async ({
  page,
}) => {
  await openAtlas(page)

  await page.getByLabel('Ordenar por').selectOption({ label: 'Numeração (#100 → #001)' })

  await expect(page).toHaveURL(/sort=id&order=desc/)
  await expect(cards(page).first()).toHaveAccessibleName(/Espécime 100/)

  await page.reload()

  await expect(page.getByLabel('Ordenar por')).toHaveValue('id:desc')
  await expect(cards(page).first()).toHaveAccessibleName(/Espécime 100/)
})

test('sidebar de favoritos expande, lista e navega', async ({ page }) => {
  await seedFavorites(page, [1, 2, 3])
  await openAtlas(page)

  await expect(page.getByRole('button', { name: 'Recolher favoritos' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ir para Tyrannosaurus Rex' })).toBeVisible()

  await page.getByRole('button', { name: 'Recolher favoritos' }).click()
  await expect(page.getByRole('button', { name: /Expandir favoritos/ })).toBeVisible()

  await page.getByRole('button', { name: /Expandir favoritos/ }).click()
  await page.getByRole('link', { name: 'Ir para Tyrannosaurus Rex' }).click()

  await expect(page).toHaveURL(/\/dex\/1$/)
})
