import { useEffect, useRef, useState } from 'react'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  debounceMs?: number
}

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Buscar dinossauros...',
  debounceMs = 300,
}: SearchBarProps) {
  const [term, setTerm] = useState(value)
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  // Sincroniza quando o valor externo muda (ex.: limpar filtros).
  useEffect(() => {
    setTerm(value)
  }, [value])

  // Debounce: só propaga quando o termo local difere do valor externo.
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (term !== value) onChangeRef.current(term)
    }, debounceMs)

    return () => clearTimeout(timeoutId)
  }, [term, value, debounceMs])

  return (
    <div className="relative w-full">
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-fossil"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
        />
      </svg>
      <input
        type="search"
        value={term}
        onChange={(event) => setTerm(event.target.value)}
        placeholder={placeholder}
        aria-label="Buscar dinossauros"
        className="w-full rounded-atlas-sm border border-ink-border bg-ink-card py-3 pl-11 pr-4 text-sm text-paper placeholder:text-paper-soft/60 focus:border-brand focus:outline-none"
      />
    </div>
  )
}
