import { expect, test } from '@playwright/test'
import { mockApi, seedFavorites } from './fixtures/api'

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

test('sidebar começa colapsado, expande e não cobre controles críticos', async ({ page }) => {
  await seedFavorites(page, [1, 2, 3])
  await page.goto('/dex/1')

  await expect(page.getByRole('heading', { level: 1, name: 'Tyrannosaurus Rex' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Expandir favoritos/ })).toBeVisible()

  await page.getByRole('button', { name: /Expandir favoritos/ }).click()

  await expect(page.getByRole('button', { name: 'Recolher favoritos' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ir para Tyrannosaurus Rex' })).toBeVisible()

  const sidebar = await page.getByRole('complementary', { name: 'Favoritos' }).boundingBox()
  expect(sidebar).not.toBeNull()

  const criticalControls = [
    page.getByLabel('Buscar dinossauro por nome ou número'),
    page.getByRole('button', { name: 'Dinossauro anterior' }),
    page.getByRole('button', { name: 'Dinossauro próximo' }),
  ]

  for (const control of criticalControls) {
    const box = await control.boundingBox()
    expect(box).not.toBeNull()

    const overlaps =
      sidebar!.x < box!.x + box!.width &&
      sidebar!.x + sidebar!.width > box!.x &&
      sidebar!.y < box!.y + box!.height &&
      sidebar!.y + sidebar!.height > box!.y

    expect(overlaps).toBe(false)
  }
})
