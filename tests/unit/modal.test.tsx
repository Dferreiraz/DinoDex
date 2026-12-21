// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import Modal from '../../src/components/ui/Modal'

afterEach(cleanup)

function Harness() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>
        Abrir
      </button>
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Detalhes do dinossauro">
        <p>Conteúdo do modal</p>
        <button type="button">Primeiro</button>
        <button type="button">Último</button>
      </Modal>
    </>
  )
}

describe('Modal', () => {
  it('expõe role dialog, aria-modal e nome acessível', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    await user.click(screen.getByRole('button', { name: 'Abrir' }))

    const dialog = screen.getByRole('dialog', { name: 'Detalhes do dinossauro' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
  })

  it('move o foco para o modal e o devolve ao fechar com Escape', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    const trigger = screen.getByRole('button', { name: 'Abrir' })
    await user.click(trigger)

    expect(screen.getByRole('button', { name: 'Fechar modal' })).toHaveFocus()

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('prende o foco com Tab e Shift+Tab', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    await user.click(screen.getByRole('button', { name: 'Abrir' }))
    expect(screen.getByRole('button', { name: 'Fechar modal' })).toHaveFocus()

    await user.tab({ shift: true })
    expect(screen.getByRole('button', { name: 'Último' })).toHaveFocus()

    await user.tab()
    expect(screen.getByRole('button', { name: 'Fechar modal' })).toHaveFocus()
  })

  it('fecha ao clicar no backdrop', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    await user.click(screen.getByRole('button', { name: 'Abrir' }))
    const dialog = screen.getByRole('dialog')
    const backdrop = dialog.parentElement as HTMLElement

    await user.click(backdrop)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
