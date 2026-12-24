import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../components/ui/EmptyState'
import Skeleton from '../components/ui/Skeleton'
import { DinoImageWithFallback } from '../components/dino/DinoImage'
import { useDinoCatalog } from '../hooks/useDinoCatalog'
import type { EnrichedDinosaur } from '../lib/types'

const QUIZ_LENGTH = 10
const OPTIONS_COUNT = 4

interface QuizQuestion {
  dinosaur: EnrichedDinosaur
  options: EnrichedDinosaur[]
  correctId: number
}

const shuffle = <T,>(items: T[]): T[] => {
  const copy = [...items]

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]]
  }

  return copy
}

const buildQuiz = (dinosaurs: EnrichedDinosaur[]): QuizQuestion[] => {
  const targets = shuffle(dinosaurs).slice(0, QUIZ_LENGTH)

  return targets.map((dinosaur) => {
    const distractors = shuffle(dinosaurs.filter((item) => item.id !== dinosaur.id)).slice(
      0,
      OPTIONS_COUNT - 1
    )

    return {
      dinosaur,
      correctId: dinosaur.id,
      options: shuffle([dinosaur, ...distractors]),
    }
  })
}

export default function QuizPage() {
  const { dinosaurs, isLoading, isError, error, refetch } = useDinoCatalog()
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const questionHeadingRef = useRef<HTMLHeadingElement>(null)
  const resultHeadingRef = useRef<HTMLHeadingElement>(null)
  const hasMountedRef = useRef(false)

  useEffect(() => {
    if (!isLoading && !isError && dinosaurs.length >= OPTIONS_COUNT && questions.length === 0) {
      setQuestions(buildQuiz(dinosaurs))
    }
  }, [dinosaurs, isLoading, isError, questions.length])

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true
      return
    }

    if (finished) {
      resultHeadingRef.current?.focus()
    } else if (selectedId === null) {
      questionHeadingRef.current?.focus()
    }
  }, [currentIndex, finished, selectedId])

  const currentQuestion = questions[currentIndex]
  const answered = selectedId !== null
  const isCorrect = answered && currentQuestion ? selectedId === currentQuestion.correctId : false

  const handleAnswer = (optionId: number) => {
    if (answered || !currentQuestion) return

    setSelectedId(optionId)
    if (optionId === currentQuestion.correctId) {
      setScore((current) => current + 1)
    }
  }

  const handleNext = () => {
    if (!answered) return

    if (currentIndex + 1 >= questions.length) {
      setFinished(true)
      return
    }

    setCurrentIndex((index) => index + 1)
    setSelectedId(null)
  }

  const handleRestart = () => {
    setQuestions(buildQuiz(dinosaurs))
    setCurrentIndex(0)
    setSelectedId(null)
    setScore(0)
    setFinished(false)
  }

  const resultMessage = useMemo(() => {
    if (score >= 8) return 'Excelente olho de paleontólogo! Você dominou o acervo.'
    if (score >= 5) return 'Bom trabalho! Continue explorando o Atlas para afiar o olhar.'
    return 'Todo paleontólogo começa em campo. Explore o Atlas e tente de novo!'
  }, [score])

  if (isLoading) {
    return (
      <section
        className="mx-auto max-w-[1180px] px-4 py-10"
        role="status"
        aria-busy="true"
      >
        <span className="sr-only">Carregando quiz…</span>
        <Skeleton className="mb-4 h-9 w-72" />
        <Skeleton className="h-[520px] w-full" />
      </section>
    )
  }

  if (isError) {
    return (
      <section className="mx-auto max-w-[1180px] px-4 py-10">
        <EmptyState
          title="Erro ao carregar o quiz"
          description={error?.message ?? 'Erro inesperado ao consultar a DinoAtlas API.'}
          action={
            <button
              type="button"
              onClick={refetch}
              className="rounded-atlas-sm bg-brand px-4 py-2 text-sm font-bold text-ink transition-colors hover:bg-brand-light"
            >
              Tentar novamente
            </button>
          }
        />
      </section>
    )
  }

  if (dinosaurs.length < OPTIONS_COUNT) {
    return (
      <section className="mx-auto max-w-[1180px] px-4 py-10">
        <EmptyState
          title="Acervo insuficiente para o quiz"
          description="São necessárias pelo menos 4 espécies no catálogo para montar as alternativas."
        />
      </section>
    )
  }

  if (questions.length === 0 || !currentQuestion) {
    return (
      <section className="mx-auto max-w-[1180px] px-4 py-10" role="status" aria-busy="true">
        <span className="sr-only">Preparando perguntas…</span>
        <Skeleton className="mb-4 h-9 w-72" />
        <Skeleton className="h-[520px] w-full" />
      </section>
    )
  }

  if (finished) {
    return (
      <section className="mx-auto max-w-[720px] px-4 py-12">
        <div className="rounded-atlas border border-ink-border bg-ink-card p-6 text-center shadow-card sm:p-10">
          <p className="font-mono text-xs uppercase tracking-widest text-fossil">
            Resultado do Quiz
          </p>
          <h1
            ref={resultHeadingRef}
            tabIndex={-1}
            className="mt-3 font-display text-3xl font-semibold tracking-tight text-paper focus:outline-none sm:text-4xl"
          >
            {score} / {questions.length}
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm text-paper-soft sm:text-base">
            {resultMessage}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex min-h-[44px] items-center justify-center rounded-atlas-sm bg-brand px-5 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-brand-light"
            >
              Jogar novamente
            </button>
            <Link
              to="/atlas"
              className="inline-flex min-h-[44px] items-center justify-center rounded-atlas-sm border border-ink-border px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:border-brand hover:text-brand"
            >
              Explorar o Atlas
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const { dinosaur, options, correctId } = currentQuestion

  return (
    <section className="mx-auto max-w-[960px] px-4 py-10">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-fossil">
            Ferramenta educativa
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-paper sm:text-4xl">
            Quem é este dinossauro?
          </h1>
        </div>
        <div className="flex items-center gap-3 font-mono text-xs text-paper-soft">
          <span>
            Pergunta {currentIndex + 1} de {questions.length}
          </span>
          <span className="rounded-full border border-ink-border bg-ink-card px-3 py-1 text-brand-light">
            Acertos: {score}
          </span>
        </div>
      </header>

      <div className="rounded-atlas border border-ink-border bg-ink-card p-4 shadow-card sm:p-6">
        <div className="mx-auto flex aspect-[4/3] max-w-[520px] items-center justify-center overflow-hidden rounded-atlas border border-ink-border bg-paper p-4">
          <DinoImageWithFallback
            key={dinosaur.id}
            dinosaur={dinosaur}
            alt={answered ? dinosaur.name : 'Imagem desfocada de dinossauro a adivinhar'}
            width={800}
            height={600}
            priority
            loading="eager"
            placeholderClassName="font-mono text-xs text-ink/70"
            className={`max-h-full max-w-full object-contain transition-all duration-300 ${
              answered ? 'scale-100 blur-0 grayscale-0' : 'scale-105 blur-xl grayscale-[40%]'
            }`}
          />
        </div>

        <h2
          ref={questionHeadingRef}
          tabIndex={-1}
          className="mt-6 text-center font-display text-xl font-semibold text-paper focus:outline-none sm:text-2xl"
        >
          Qual espécie é esta?
        </h2>

        {!answered && (
          <div
            className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs"
            role="group"
            aria-label="Pistas"
          >
            <span className="font-mono uppercase tracking-widest text-paper-soft">Pista:</span>
            <span className="rounded-full border border-ink-border bg-ink-alt px-3 py-1 text-paper-soft">
              Período: {dinosaur.period?.name ?? 'desconhecido'}
            </span>
            <span className="rounded-full border border-ink-border bg-ink-alt px-3 py-1 text-paper-soft">
              Dieta: {dinosaur.diet?.name ?? 'desconhecida'}
            </span>
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {options.map((option) => {
            const isOptionCorrect = option.id === correctId
            const isSelected = option.id === selectedId
            const showCorrect = answered && isOptionCorrect
            const showWrong = answered && isSelected && !isOptionCorrect

            let stateClass =
              'border-ink-border bg-ink-alt text-paper hover:border-brand hover:bg-ink-card-alt'
            if (showCorrect) stateClass = 'border-fossil bg-moss/50 text-paper'
            else if (showWrong) stateClass = 'border-brand bg-brand/20 text-brand-light'
            else if (answered) stateClass = 'border-ink-border bg-ink-alt text-paper-soft'

            return (
              <button
                key={option.id}
                type="button"
                aria-disabled={answered}
                onClick={() => handleAnswer(option.id)}
                className={`flex min-h-[44px] items-center justify-between gap-2 rounded-atlas-sm border px-4 py-3 text-left text-sm font-medium transition-colors ${stateClass}`}
              >
                <span>{option.name}</span>
                {showCorrect && (
                  <span className="shrink-0 font-mono text-xs font-bold" aria-hidden="true">
                    ✓
                  </span>
                )}
                {showWrong && (
                  <span className="shrink-0 font-mono text-xs font-bold" aria-hidden="true">
                    ✕
                  </span>
                )}
              </button>
            )
          })}
        </div>

        <div aria-live="polite" className="mt-5">
          {answered && (
            <div
              className={`rounded-atlas-sm border p-4 ${
                isCorrect
                  ? 'border-fossil/60 bg-moss/20'
                  : 'border-brand/50 bg-brand/10'
              }`}
            >
              <p className="text-sm font-bold text-paper">
                {isCorrect
                  ? 'Resposta correta!'
                  : `Não foi dessa vez. A resposta era ${dinosaur.name}.`}
              </p>
              <p className="mt-1 text-sm text-paper-soft">
                {dinosaur.name}
                {dinosaur.scientificName && (
                  <span className="text-paper-soft/80"> ({dinosaur.scientificName})</span>
                )}{' '}
                — {dinosaur.period?.name ?? 'período desconhecido'} ·{' '}
                {dinosaur.diet?.name ?? 'dieta desconhecida'}
              </p>
            </div>
          )}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={handleNext}
            disabled={!answered}
            className="inline-flex min-h-[44px] items-center justify-center rounded-atlas-sm bg-brand px-5 py-2.5 text-sm font-bold text-ink transition-colors enabled:hover:bg-brand-light disabled:cursor-not-allowed disabled:opacity-40"
          >
            Próxima pergunta →
          </button>
        </div>
      </div>
    </section>
  )
}
