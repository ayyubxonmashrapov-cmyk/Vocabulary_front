import { Play } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { dictionaryHooks } from '@/api/resources';
import { CEFR_LEVELS, type CefrLevel } from '@/api/types';
import { Button, Card, CardContent, FormField, Select } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useMyLists } from '../api';
import type { QuizSetupValues } from '../quiz';
import {
  cefrLabel,
  MODE_DESCRIPTIONS,
  MODE_LABELS,
  QUIZ_COUNTS,
  QUIZ_MODES,
  QUIZ_SOURCES,
  SOURCE_LABELS,
} from '../utils';

/** Test sozlamalari: rejim, manba (ro'yxat / lug'at + CEFR), savollar soni */
export function QuizSetup({
  initial,
  loading,
  onStart,
}: {
  initial: QuizSetupValues;
  loading: boolean;
  onStart: (v: QuizSetupValues) => void;
}) {
  const [v, setV] = useState<QuizSetupValues>(initial);
  const [error, setError] = useState<string | null>(null);
  const lists = useMyLists();
  const dictionaries = dictionaryHooks.useList({ limit: 100, isActive: true });

  const set = <K extends keyof QuizSetupValues>(k: K, val: QuizSetupValues[K]) => {
    setError(null);
    setV((p) => ({ ...p, [k]: val }));
  };

  const dictId = v.dictionaryId ?? dictionaries.data?.items[0]?.id;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (v.source === 'list' && !v.listId) return setError("Ro'yxatni tanlang");
    if (v.source === 'dictionary' && !dictId) return setError("Lug'atni tanlang");
    onStart({ ...v, dictionaryId: dictId });
  };

  const toggleCefr = (c: CefrLevel) =>
    set('cefr', v.cefr.includes(c) ? v.cefr.filter((x) => x !== c) : [...v.cefr, c]);

  return (
    <Card>
      <CardContent className="pt-5 sm:pt-6">
        <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Savol turi</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {QUIZ_MODES.map((m) => (
                <label
                  key={m}
                  className={cn(
                    'flex cursor-pointer flex-col rounded-lg border px-4 py-3 transition-colors',
                    'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                    v.mode === m
                      ? 'border-primary bg-primary-soft'
                      : 'border-border hover:bg-muted',
                  )}
                >
                  <input
                    type="radio"
                    name="mode"
                    value={m}
                    checked={v.mode === m}
                    onChange={() => set('mode', m)}
                    className="sr-only"
                  />
                  <span className="text-sm font-semibold">{MODE_LABELS[m]}</span>
                  <span className="text-xs text-muted-foreground">{MODE_DESCRIPTIONS[m]}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">So'zlar manbasi</legend>
            <div className="flex flex-wrap gap-2" role="radiogroup">
              {QUIZ_SOURCES.map((s) => (
                <label
                  key={s}
                  className={cn(
                    'cursor-pointer rounded-full border px-3.5 py-1.5 text-sm transition-colors',
                    'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                    v.source === s
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border hover:bg-muted',
                  )}
                >
                  <input
                    type="radio"
                    name="source"
                    value={s}
                    checked={v.source === s}
                    onChange={() => set('source', s)}
                    className="sr-only"
                  />
                  {SOURCE_LABELS[s]}
                </label>
              ))}
            </div>
          </fieldset>

          {v.source === 'list' && (
            <FormField label="Ro'yxat" required>
              <Select
                value={v.listId ?? ''}
                onChange={(e) => set('listId', e.target.value ? Number(e.target.value) : undefined)}
                placeholder={lists.isLoading ? 'Yuklanmoqda…' : "Ro'yxatni tanlang"}
                options={(lists.data ?? []).map((l) => ({
                  value: l.id,
                  label: typeof l.itemCount === 'number' ? `${l.title} (${l.itemCount})` : l.title,
                }))}
              />
            </FormField>
          )}

          {v.source === 'dictionary' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Lug'at" required>
                <Select
                  value={dictId ?? ''}
                  onChange={(e) =>
                    set('dictionaryId', e.target.value ? Number(e.target.value) : undefined)
                  }
                  placeholder={dictionaries.isLoading ? 'Yuklanmoqda…' : undefined}
                  options={(dictionaries.data?.items ?? []).map((d) => ({
                    value: d.id,
                    label: d.title,
                  }))}
                />
              </FormField>
              <fieldset>
                <legend className="mb-1.5 text-sm font-medium">
                  Daraja (CEFR){' '}
                  <span className="font-normal text-muted-foreground">— ixtiyoriy</span>
                </legend>
                <div className="flex flex-wrap gap-1.5">
                  {CEFR_LEVELS.map((c) => {
                    const on = v.cefr.includes(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggleCefr(c)}
                        className={cn(
                          'h-9 min-w-11 rounded-lg border px-2.5 text-sm font-medium transition-colors',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                          on
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border hover:bg-muted',
                        )}
                      >
                        {cefrLabel(c)}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>
          )}

          {v.source === 'srs' && (
            <p className="-mt-2 text-sm text-muted-foreground">
              Takrorlash vaqti kelgan va yangi kartalaringizdan savollar tuziladi.
            </p>
          )}
          {v.source === 'saved' && (
            <p className="-mt-2 text-sm text-muted-foreground">
              Barcha ro'yxatlaringizdagi so'zlardan savollar tuziladi.
            </p>
          )}

          <FormField label="Savollar soni">
            <Select
              value={v.count}
              onChange={(e) => set('count', Number(e.target.value))}
              options={QUIZ_COUNTS.map((n) => ({ value: n, label: `${n} ta savol` }))}
              className="sm:max-w-[200px]"
            />
          </FormField>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <div className="flex justify-end">
            <Button type="submit" size="lg" loading={loading} className="w-full sm:w-auto">
              <Play />
              Testni boshlash
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
