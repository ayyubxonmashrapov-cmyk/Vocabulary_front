import { BrainCircuit } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/client';
import { buttonVariants, PageHeader, useConfirm } from '@/components/ui';
import { useStartQuiz } from '../api';
import { QuizHistory } from '../components/QuizHistory';
import { QuizPlay } from '../components/QuizPlay';
import { QuizResult } from '../components/QuizResult';
import { QuizSetup } from '../components/QuizSetup';
import { toStartDto, type QuizSetupValues } from '../quiz';
import type { QuizMode, QuizSource, QuizStart, QuizSubmitResult } from '../types';
import { QUIZ_MODES, QUIZ_SOURCES } from '../utils';

type Stage =
  | { kind: 'setup' }
  | { kind: 'play'; quiz: QuizStart }
  | { kind: 'result'; result: QuizSubmitResult };

/** `?source=list&sourceId=3&mode=typing` → boshlang'ich sozlamalar */
function initialFromParams(params: URLSearchParams): QuizSetupValues {
  const source = params.get('source') as QuizSource | null;
  const mode = params.get('mode') as QuizMode | null;
  const sourceId = Number(params.get('sourceId'));
  const validId = Number.isInteger(sourceId) && sourceId > 0 ? sourceId : undefined;
  const src: QuizSource = source && QUIZ_SOURCES.includes(source) ? source : 'saved';
  return {
    mode: mode && QUIZ_MODES.includes(mode) ? mode : 'word_to_meaning',
    source: src,
    listId: src === 'list' ? validId : undefined,
    dictionaryId: src === 'dictionary' ? validId : undefined,
    cefr: [],
    count: 10,
  };
}

/** /study/quiz — sozlash → savollar → natija (+ tarix). */
export default function QuizPage() {
  const [params] = useSearchParams();
  const [settings, setSettings] = useState(() => initialFromParams(params));
  const [stage, setStage] = useState<Stage>({ kind: 'setup' });
  const start = useStartQuiz();
  const confirm = useConfirm();

  const run = (v: QuizSetupValues) => {
    setSettings(v);
    start.mutate(toStartDto(v), {
      onSuccess: (quiz) => setStage({ kind: 'play', quiz }),
      onError: (e) => toast.error(getErrorMessage(e)),
    });
  };

  const quit = async () => {
    if (
      await confirm({
        title: 'Testni tark etasizmi?',
        description: 'Natija saqlanmaydi va XP berilmaydi.',
        confirmText: 'Tark etish',
        variant: 'destructive',
      })
    ) {
      setStage({ kind: 'setup' });
    }
  };

  return (
    <div>
      <PageHeader
        title="Testlar"
        description={
          stage.kind === 'setup'
            ? "So'z boyligingizni sinang: to'g'ri javob +1 XP, test yakuni +5 XP"
            : undefined
        }
        actions={
          stage.kind === 'setup' && (
            <Link to="/study" className={buttonVariants({ variant: 'outline' })}>
              <BrainCircuit />
              Kartalarni takrorlash
            </Link>
          )
        }
      />

      {stage.kind === 'setup' && (
        <div className="flex flex-col gap-6">
          <QuizSetup initial={settings} loading={start.isPending} onStart={run} />
          <QuizHistory />
        </div>
      )}

      {stage.kind === 'play' && (
        <QuizPlay
          key={stage.quiz.attemptId}
          quiz={stage.quiz}
          onFinish={(result) => setStage({ kind: 'result', result })}
          onQuit={() => void quit()}
        />
      )}

      {stage.kind === 'result' && (
        <QuizResult
          result={stage.result}
          retrying={start.isPending}
          onRetry={() => run(settings)}
          onNew={() => setStage({ kind: 'setup' })}
        />
      )}
    </div>
  );
}
