import { expect, test } from '@playwright/test'
import { mockApi } from './fixtures/api'

test.beforeEach(async ({ page }) => {
  await mockApi(page)
})

test('header desktop mostra apenas Atlas, Dex e API Docs', async ({ page }) => {
  await page.goto('/')

  const header = page.getByRole('banner')
  await expect(header.getByRole('link', { name: 'Atlas', exact: true })).toBeVisible()
  await expect(header.getByRole('link', { name: 'Dex', exact: true })).toBeVisible()

  const apiLink = header.getByRole('link', { name: /API Docs/ })
  await expect(apiLink).toHaveAttribute('href', 'https://dinoatlasapi.onrender.com/docs')
  await expect(apiLink).toHaveAttribute('target', '_blank')
  await expect(apiLink).toHaveAttribute('rel', 'noopener noreferrer')

  await expect(header.getByRole('link', { name: /Favoritos/ })).toHaveCount(0)
  await expect(header.getByRole('link', { name: /Comparador/ })).toHaveCount(0)
})

test('menu mobile reflete a mesma estrutura e fecha ao navegar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  await page.getByRole('button', { name: 'Abrir menu' }).click()
  const mobileNav = page.locator('#mobile-nav')

  await expect(mobileNav.getByRole('link', { name: 'Atlas' })).toBeVisible()
  await expect(mobileNav.getByRole('link', { name: 'Dex' })).toBeVisible()
  await expect(mobileNav.getByRole('link', { name: /API Docs/ })).toBeVisible()
  await expect(mobileNav.getByRole('link', { name: /Favoritos/ })).toHaveCount(0)
  await expect(mobileNav.getByRole('link', { name: /Comparador/ })).toHaveCount(0)

  await mobileNav.getByRole('link', { name: 'Atlas' }).click()

  await expect(page).toHaveURL(/\/atlas$/)
  await expect(page.locator('#mobile-nav')).toBeHidden()
})
