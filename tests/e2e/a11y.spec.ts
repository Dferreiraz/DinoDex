import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { mockApi, seedFavorites } from './fixtures/api'

test.beforeEach(async ({ page }) => {
  await mockApi(page)
})

async function getBlockingViolations(page: Page) {
  const results = await new AxeBuilder({ page }).analyze()

  return results.violations
    .filter((violation) => violation.impact === 'critical' || violation.impact === 'serious')
    .map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      help: violation.help,
      nodes: violation.nodes.map((node) => ({
        target: node.target,
        html: node.html,
        failure: node.failureSummary,
      })),
    }))
}

async function audit(page: Page, path: string) {
  await page.goto(path)

  expect(await getBlockingViolations(page)).toEqual([])
}

test('home sem violações críticas/serious', async ({ page }) => {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { level: 1, name: /Explore a era dos dinossauros/ })
  ).toBeVisible()
  await audit(page, '/')
})

test('atlas sem violações críticas/serious', async ({ page }) => {
  await seedFavorites(page, [1, 2, 3])
  await page.goto('/atlas')
  await expect(page.getByRole('button', { name: /Ver detalhes de/ }).first()).toBeVisible({
    timeout: 20_000,
  })
  await audit(page, '/atlas')
})

test('scanner sem violações críticas/serious', async ({ page }) => {
  await seedFavorites(page, [1, 2, 3])
  await page.goto('/dex/1')
  await expect(page.getByRole('tablist', { name: 'Informações do dinossauro' })).toBeVisible({
    timeout: 20_000,
  })

  await page.getByRole('button', { name: /Expandir favoritos/ }).click()
  await expect(page.getByRole('button', { name: 'Recolher favoritos' })).toBeVisible()

  expect(await getBlockingViolations(page)).toEqual([])
})

test('todas as abas do scanner sem violações críticas/serious', async ({ page }) => {
  await page.goto('/dex/1')
  await expect(page.getByRole('tablist', { name: 'Informações do dinossauro' })).toBeVisible({
    timeout: 20_000,
  })

  for (const label of ['Info', 'Dimensões', 'Taxonomia', 'Habitat']) {
    await page.getByRole('tab', { name: label }).click()
    await expect(page.getByRole('tabpanel', { name: label })).toBeVisible()
    // Aguarda o transition-colors terminar antes de medir contraste.
    await page.waitForTimeout(350)
    expect(await getBlockingViolations(page)).toEqual([])
  }
})

test('favoritos sem violações críticas/serious', async ({ page }) => {
  await seedFavorites(page, [1, 2, 3])
  await page.goto('/favorites')
  await expect(page.getByRole('button', { name: /Ver detalhes de/ }).first()).toBeVisible({
    timeout: 20_000,
  })

  expect(await getBlockingViolations(page)).toEqual([])
})

test('comparador sem violações críticas/serious', async ({ page }) => {
  await page.goto('/compare?ids=1,2')
  await expect(page.getByRole('table')).toBeVisible({ timeout: 20_000 })

  expect(await getBlockingViolations(page)).toEqual([])
})

test('rota inexistente sem violações críticas/serious', async ({ page }) => {
  await page.goto('/rota-inexistente')
  await expect(
    page.getByRole('heading', { name: '404 - Dinossauro não encontrado' })
  ).toBeVisible()

  expect(await getBlockingViolations(page)).toEqual([])
})
