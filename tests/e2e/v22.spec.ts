import { expect, test } from '@playwright/test'
import { mockApi, seedFavorites } from './fixtures/api'

test.beforeEach(async ({ page }) => {
  await mockApi(page)
})

test('quiz renderiza pergunta com pistas, responde, exibe feedback e avança', async ({
  page,
}) => {
  await page.goto('/quiz')

  await expect(
    page.getByRole('heading', { name: 'Quem é este dinossauro?' })
  ).toBeVisible({ timeout: 20_000 })
  await expect(page.getByText('Pergunta 1 de 10')).toBeVisible()

  const hints = page.getByRole('group', { name: 'Pistas' })
  await expect(hints).toBeVisible()
  await expect(hints).toContainText('Período:')
  await expect(hints).toContainText('Dieta:')

  const options = page.getByRole('button', {
    name: /^(Tyrannosaurus Rex|Triceratops|Espécime \d{3})$/,
  })
  await expect(options).toHaveCount(4)

  await options.first().click()

  await expect(
    page.getByText(/Resposta correta!|Não foi dessa vez\. A resposta era/)
  ).toBeVisible()
  await expect(hints).toHaveCount(0)

  const nextButton = page.getByRole('button', { name: /Próxima pergunta/ })
  await expect(nextButton).toBeEnabled()
  await nextButton.click()

  await expect(page.getByText('Pergunta 2 de 10')).toBeVisible()
  await expect(page.getByRole('group', { name: 'Pistas' })).toBeVisible()
})

test('favoritos exibem os botões de exportação JSON e CSV', async ({ page }) => {
  await seedFavorites(page, [1, 2])
  await page.goto('/favorites')

  await expect(page.getByRole('heading', { name: 'Meus Favoritos' })).toBeVisible({
    timeout: 20_000,
  })
  await expect(page.getByRole('button', { name: 'Exportar JSON' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Exportar CSV' })).toBeVisible()
})
