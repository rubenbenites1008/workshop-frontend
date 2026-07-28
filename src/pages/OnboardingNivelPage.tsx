import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { authApi } from '@/api/authApi';
import { Button } from '@/components/common/Button';
import { ROUTES } from '@/constants';
import { useAuthStore } from '@/store/authStore';
import type {
  EjemplaresRealizados,
  ExperienciaArte,
  TiempoExperiencia,
} from '@/types/auth.types';
import { extractErrorMessage } from '@/utils/apiHelper';

type QuestionKey = 'experienciaArte' | 'ejemplaresRealizados' | 'tiempoExperiencia';

interface QuestionOption<T extends string> {
  value: T;
  label: string;
}

interface Answers {
  experienciaArte: ExperienciaArte | '';
  ejemplaresRealizados: EjemplaresRealizados | '';
  tiempoExperiencia: TiempoExperiencia | '';
}

const questions = [
  {
    key: 'experienciaArte' as const,
    title: 'Eres nuevo(a) en el arte de ceramica en frio?',
    options: [
      { value: 'SOY_NUEVO', label: 'Soy nuevo' },
      { value: 'CONOCIMIENTO_PREVIO', label: 'Tengo previo conocimiento' },
      { value: 'CONOCIMIENTO_TOTAL', label: 'Tengo conocimiento total' },
    ] satisfies QuestionOption<ExperienciaArte>[],
  },
  {
    key: 'ejemplaresRealizados' as const,
    title: 'Ya haz realizado ejemplares de ceramica en frio?',
    options: [
      { value: 'NINGUNO', label: 'Ninguno' },
      { value: 'POCOS', label: 'Solo unos pocos' },
      { value: 'CONSTANTE_PRODUCCION', label: 'Estoy en constante produccion' },
    ] satisfies QuestionOption<EjemplaresRealizados>[],
  },
  {
    key: 'tiempoExperiencia' as const,
    title: 'Cuanto tiempo llevas realizando arte de ceramica en frio?',
    options: [
      { value: 'NUNCA', label: 'Nunca' },
      { value: 'MENOS_1_ANIO', label: 'Menos de 1 año' },
      { value: 'MAS_2_ANIOS', label: 'Mas de 2 años' },
    ] satisfies QuestionOption<TiempoExperiencia>[],
  },
];

export default function OnboardingNivelPage() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);
  const user = useAuthStore((s) => s.user);
  const [answers, setAnswers] = useState<Answers>({
    experienciaArte: '',
    ejemplaresRealizados: '',
    tiempoExperiencia: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isComplete = useMemo(
    () => questions.every((question) => Boolean(answers[question.key])),
    [answers]
  );

  function updateAnswer(key: QuestionKey, value: string) {
    setAnswers((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isComplete) {
      toast.error('Marca una opcion en cada pregunta.');
      return;
    }

    setIsSubmitting(true);
    try {
      const updatedUser = await authApi.completarFormularioNivel({
        experienciaArte: answers.experienciaArte as ExperienciaArte,
        ejemplaresRealizados: answers.ejemplaresRealizados as EjemplaresRealizados,
        tiempoExperiencia: answers.tiempoExperiencia as TiempoExperiencia,
      });
      setUser(updatedUser);
      toast.success('Tu nivel recomendado quedo guardado.');
      navigate(ROUTES.CATALOGO, { replace: true });
    } catch (error) {
      toast.error(extractErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  const answeredCount = questions.filter((question) => Boolean(answers[question.key])).length;
  const progressPercent = Math.round((answeredCount / questions.length) * 100);

  return (
    <section className="relative overflow-hidden">
      {/* Fondo decorativo de marca, sutil y consistente con el resto del sitio */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-gradient-radial" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-grid-faint bg-grid-32 opacity-[0.04]" />

      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Encabezado */}
        <div className="mb-10 text-center">
          <span className="chip mx-auto border-greenBrand-500/30 bg-greenBrand-500/10 text-white">
            <span className="h-1.5 w-1.5 rounded-full bg-greenBrand-600" />
            Bienvenido{user?.nombre ? `, ${user.nombre}` : ''}
          </span>

          <h1 className="mt-5 font-display text-4xl font-semibold text-ink-primary sm:text-5xl">
            Conozcamos <span className="text-white">tu nivel</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-ink-secondary">
            Responde estas tres preguntas rapidas para recomendarte una ruta de aprendizaje
            a tu medida dentro de la ceramica en frio.
          </p>
        </div>

        {/* Barra de progreso */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span className="font-medium uppercase tracking-[0.14em]">
              {answeredCount} de {questions.length} preguntas
            </span>
            <span className="font-medium text-brand-300">{progressPercent}%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-border">
            <div
              className="h-full rounded-full bg-gradient-brand transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {questions.map((question, index) => {
            const questionAnswered = Boolean(answers[question.key]);

            return (
              <fieldset
                key={question.key}
                className={[
                  'card rounded-2xl p-5 transition-colors duration-200 sm:p-6',
                  questionAnswered ? 'border-brand-500/25' : 'border-surface-border',
                ].join(' ')}
              >
                <legend className="mb-4 flex w-full items-center gap-3 px-0">
                  <span
                    className={[
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-display text-sm font-semibold transition-colors',
                      questionAnswered
                        ? 'bg-gradient-brand text-white'
                        : 'border border-surface-border-strong text-ink-muted',
                    ].join(' ')}
                  >
                    {questionAnswered ? <CheckIcon className="h-4 w-4 bg-brand" /> : index + 1}
                  </span>
                  <span className="font-display text-lg font-medium leading-snug text-ink-primary sm:text-xl">
                    {question.title}
                  </span>
                </legend>

                <div className="grid gap-2.5 sm:grid-cols-3">
                  {question.options.map((option) => {
                    const inputId = `${question.key}-${option.value}`;
                    const checked = answers[question.key] === option.value;

                    return (
                      <label
                        key={option.value}
                        htmlFor={inputId}
                        className={[
                          'group relative flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3.5 text-sm transition-all duration-150',
                          checked
                            ? 'border-brand-400 bg-brand-500/12 text-ink-primary shadow-glow'
                            : 'border-surface-border bg-surface-tertiary/40 text-ink-secondary hover:border-brand-500/40 hover:bg-surface-tertiary/70',
                        ].join(' ')}
                      >
                        <input
                          id={inputId}
                          type="radio"
                          name={question.key}
                          value={option.value}
                          checked={checked}
                          onChange={() => updateAnswer(question.key, option.value)}
                          className="peer sr-only"
                        />
                        <span
                          className={[
                            'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                            checked
                              ? 'border-brand-400 bg-brand-500'
                              : 'border-surface-border-strong bg-transparent group-hover:border-brand-400/60',
                          ].join(' ')}
                        >
                          {checked && <CheckIcon className="h-3 w-3 text-white" />}
                        </span>
                        <span className="leading-snug">{option.label}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}

          <div className="sticky bottom-4 z-10 mt-8 flex flex-col-reverse items-center gap-3 rounded-2xl border border-surface-border bg-surface-secondary/95 p-4 shadow-card backdrop-blur sm:flex-row sm:justify-between">
            <p className="text-xs text-ink-muted">
              {isComplete
                ? 'Todo listo. Vamos a preparar tu recomendacion.'
                : `Responde ${questions.length - answeredCount} pregunta${questions.length - answeredCount === 1 ? '' : 's'} mas para continuar.`}
            </p>
            <Button type="submit" size="lg" loading={isSubmitting} disabled={!isComplete} className="w-full sm:w-auto">
              Ver mis clases recomendadas
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M5 13l4 4L19 7"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}