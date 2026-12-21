// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import Tabs from '../../src/components/ui/Tabs'

afterEach(cleanup)

const tabs = [
  { id: 'info', label: 'Info', content: <p>Conteúdo info</p> },
  { id: 'dimensions', label: 'Dimensões', content: <p>Conteúdo dimensões</p> },
  { id: 'taxonomy', label: 'Taxonomia', content: <p>Conteúdo taxonomia</p> },
]

describe('Tabs', () => {
  it('renderiza tablist, tabs e apenas o painel ativo', () => {
    render(<Tabs tabs={tabs} ariaLabel="Informações do dinossauro" />)

    expect(screen.getByRole('tablist', { name: 'Informações do dinossauro' })).toBeInTheDocument()
    expect(screen.getAllByRole('tab')).toHaveLength(3)
    expect(screen.getByRole('tab', { name: 'Info' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Conteúdo info')
    const panels = document.querySelectorAll('[role="tabpanel"]')
    expect(panels).toHaveLength(3)
    expect(panels[1]).toHaveAttribute('hidden')
  })

  it('navega com ArrowRight/ArrowLeft de forma circular', async () => {
    const user = userEvent.setup()
    render(<Tabs tabs={tabs} />)

    const info = screen.getByRole('tab', { name: 'Info' })
    info.focus()

    await user.keyboard('{ArrowRight}')
    const dimensions = screen.getByRole('tab', { name: 'Dimensões' })
    expect(dimensions).toHaveFocus()
    expect(dimensions).toHaveAttribute('aria-selected', 'true')

    await user.keyboard('{ArrowLeft}')
    expect(info).toHaveFocus()
    expect(info).toHaveAttribute('aria-selected', 'true')

    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('tab', { name: 'Taxonomia' })).toHaveFocus()
  })

  it('mantém roving tabindex (apenas a aba ativa é tabulável)', async () => {
    const user = userEvent.setup()
    render(<Tabs tabs={tabs} />)

    expect(screen.getByRole('tab', { name: 'Info' })).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('tab', { name: 'Dimensões' })).toHaveAttribute('tabindex', '-1')

    screen.getByRole('tab', { name: 'Info' }).focus()
    await user.keyboard('{ArrowRight}')

    expect(screen.getByRole('tab', { name: 'Info' })).toHaveAttribute('tabindex', '-1')
    expect(screen.getByRole('tab', { name: 'Dimensões' })).toHaveAttribute('tabindex', '0')
  })

  it('suporta Home e End', async () => {
    const user = userEvent.setup()
    render(<Tabs tabs={tabs} />)

    screen.getByRole('tab', { name: 'Info' }).focus()
    await user.keyboard('{End}')
    expect(screen.getByRole('tab', { name: 'Taxonomia' })).toHaveFocus()

    await user.keyboard('{Home}')
    expect(screen.getByRole('tab', { name: 'Info' })).toHaveFocus()
  })

  it('associa tabs e painéis via aria-controls/aria-labelledby', () => {
    render(<Tabs tabs={tabs} />)

    const info = screen.getByRole('tab', { name: 'Info' })
    const panel = screen.getByRole('tabpanel')

    expect(info).toHaveAttribute('aria-controls', 'panel-info')
    expect(panel).toHaveAttribute('id', 'panel-info')
    expect(panel).toHaveAttribute('aria-labelledby', 'tab-info')
  })
})
