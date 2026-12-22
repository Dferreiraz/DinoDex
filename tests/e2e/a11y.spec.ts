import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { mockApi } from './fixtures/api'

test.beforeEach(async ({ page }) => {
  await mockApi(page)
})

async function audit(page: Page, path: string) {
  await page.goto(path)

  const results = await new AxeBuilder({ page }).analyze()
  const blocking = results.violations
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

  expect(blocking).toEqual([])
}

test('home sem violações críticas/serious', async ({ page }) => {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { level: 1, name: /Explore a era dos dinossauros/ })
  ).toBeVisible()
  await audit(page, '/')
})

test('atlas sem violações críticas/serious', async ({ page }) => {
  await page.goto('/atlas')
  await expect(page.getByRole('button', { name: /Ver detalhes de/ }).first()).toBeVisible({
    timeout: 20_000,
  })
  await audit(page, '/atlas')
})

test('scanner sem violações críticas/serious', async ({ page }) => {
  await page.goto('/dex/1')
  await expect(page.getByRole('tablist', { name: 'Informações do dinossauro' })).toBeVisible({
    timeout: 20_000,
  })
  await audit(page, '/dex/1')
})
