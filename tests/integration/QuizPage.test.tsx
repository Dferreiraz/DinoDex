// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import QuizPage from '../../src/pages/QuizPage'
import type { Dinosaur } from '../../src/lib/types'
import { mockDinosaurs } from '../mocks/handlers'
import { server } from '../mocks/server'

afterEach(cleanup)

const quizDinosaurs: Dinosaur[] = Array.from({ length: 12 }, (_, index) => ({
  ...mockDinosaurs[0],
  id: index + 1,
  name: `Espécie ${index + 1}`,
  scientificName: `Species ${index + 1}`,
}))

beforeEach(() => {
  server.use(
    http.get('*/api/dinosaurs', () =>
      HttpResponse.json({
        success: true,
        data: quizDinosaurs,
        meta: { page: 1, limit: 100, total: quizDinosaurs.length, totalPages: 1 },
      })
    )
  )
})

function renderQuiz() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/quiz']}>
        <Routes>
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/atlas" element={<div>Atlas stub</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe('QuizPage', () => {
  it('renderiza pergunta, responde, exibe feedback e avança', async () => {
    const user = userEvent.setup()
    renderQuiz()

    expect(
      await screen.findByRole('heading', { name: 'Quem é este dinossauro?' })
    ).toBeInTheDocument()
    expect(screen.getByText('Pergunta 1 de 10')).toBeInTheDocument()

    const blurredImage = screen.getByRole('img', {
      name: 'Imagem desfocada de dinossauro a adivinhar',
    })
    expect(blurredImage).toHaveClass('blur-xl')
    expect(blurredImage).toHaveClass('grayscale-[40%]')
    expect(blurredImage).toHaveClass('scale-105')
    expect(blurredImage).toHaveClass('transition-all')
    expect(blurredImage).not.toHaveClass('brightness-0')

    const hint = screen.getByRole('group', { name: 'Pistas' })
    expect(hint).toHaveTextContent('Período: Cretáceo')
    expect(hint).toHaveTextContent('Dieta: Carnívoro')

    const options = screen.getAllByRole('button', { name: /Espécie \d+/ })
    expect(options).toHaveLength(4)

    const nextButton = screen.getByRole('button', { name: /Próxima pergunta/ })
    expect(nextButton).toBeDisabled()

    await user.click(options[0])

    expect(
      screen.getByText(/Resposta correta!|Não foi dessa vez\. A resposta era/)
    ).toBeInTheDocument()
    expect(nextButton).toBeEnabled()
    expect(
      screen.queryByRole('img', { name: 'Imagem desfocada de dinossauro a adivinhar' })
    ).not.toBeInTheDocument()
    expect(screen.getByRole('img')).toHaveAccessibleName(/^Espécie \d+$/)
    expect(screen.getByRole('img')).toHaveClass('blur-0')
    expect(screen.queryByRole('group', { name: 'Pistas' })).not.toBeInTheDocument()

    await user.click(nextButton)

    expect(await screen.findByText('Pergunta 2 de 10')).toBeInTheDocument()
    expect(
      screen.queryByText(/Resposta correta!|Não foi dessa vez\. A resposta era/)
    ).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Próxima pergunta/ })).toBeDisabled()
  })

  it('mostra resultado ao fim das 10 perguntas e permite jogar novamente', async () => {
    const user = userEvent.setup()
    renderQuiz()

    await screen.findByRole('heading', { name: 'Quem é este dinossauro?' })

    for (let index = 0; index < 10; index += 1) {
      const options = screen.getAllByRole('button', { name: /Espécie \d+/ })
      await user.click(options[0])
      await user.click(screen.getByRole('button', { name: /Próxima pergunta/ }))

      if (index < 9) {
        expect(await screen.findByText(`Pergunta ${index + 2} de 10`)).toBeInTheDocument()
      }
    }

    expect(await screen.findByRole('heading', { name: /^\d+ \/ 10$/ })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Jogar novamente' }))

    expect(await screen.findByText('Pergunta 1 de 10')).toBeInTheDocument()
  })
})
