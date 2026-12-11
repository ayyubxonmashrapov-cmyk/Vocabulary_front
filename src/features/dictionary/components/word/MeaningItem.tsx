import {
  ArrowDown,
  ArrowUp,
  Info,
  MessageSquarePlus,
  MoreHorizontal,
  Pencil,
  Plus,
  Tags,
  Trash2,
  X,
} from 'lucide-react';
import type { Example, WordDetail } from '@/api/types';
import { Button, Menu, MenuItem, MenuSeparator } from '@/components/ui';
import { useAuth } from '@/features/auth/useAuth';
import { SaveWordButton } from '@/features/word-lists/SaveWordButton';
import { cn } from '@/lib/cn';
import { CefrBadge } from '../EntryBits';

type WordMeaning = WordDetail['meanings'][number];

export interface MeaningActions {
  onEdit: (m: WordMeaning) => void;
  onDelete: (m: WordMeaning) => void;
  onMove: (m: WordMeaning, dir: -1 | 1) => void;
  onAddExample: (m: WordMeaning) => void;
  onEditExample: (m: WordMeaning, e: Example) => void;
  onDeleteExample: (e: Example) => void;
  onProperties: (m: WordMeaning) => void;
  onRemoveProperty: (m: WordMeaning, propertyId: number, label: string) => void;
}

const iconBtn =
  'flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground';

/** Lug'at maqolasidagi bitta ma'no: raqam, tarjima, CEFR, xususiyatlar, izoh, misollar. */
export function MeaningItem({
  meaning: m,
  index,
  total,
  reordering,
  actions,
}: {
  meaning: WordMeaning;
  index: number;
  total: number;
  reordering?: boolean;
  actions: MeaningActions;
}) {
  const { hasPermission } = useAuth();
  const can = {
    update: hasPermission('meanings:update'),
    delete: hasPermission('meanings:delete'),
    addExample: hasPermission('examples:create'),
    editExample: hasPermission('examples:update'),
    deleteExample: hasPermission('examples:delete'),
    addProp: hasPermission('meaning-properties:create'),
    removeProp: hasPermission('meaning-properties:delete'),
  };
  const hasMenu = can.update || can.delete || can.addExample || can.addProp || can.removeProp;

  return (
    <li className="group/meaning relative flex gap-3 py-5 first:pt-1 sm:gap-4">
      <span
        aria-hidden
        className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-soft font-serif text-sm font-semibold text-primary"
      >
        {index + 1}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {m.shortValue && (
                <span className="font-serif text-lg font-semibold leading-snug">
                  {m.shortValue}
                </span>
              )}
              {m.cefrLevel && <CefrBadge level={m.cefrLevel} />}
            </p>
            <p
              className={cn(
                'whitespace-pre-line leading-relaxed text-foreground/90',
                m.shortValue ? 'mt-1 text-[15px]' : 'font-serif text-lg',
              )}
            >
              {m.value}
            </p>
          </div>

          {/* Slot: Agent L (word-lists) — yulduzcha */}
          <SaveWordButton wordId={m.wordId} meaningId={m.id} size="md" className="shrink-0" />

          {hasMenu && (
            <Menu
              trigger={(p) => (
                <Button
                  {...p}
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`${index + 1}-ma'no amallari`}
                  className="-mr-1 shrink-0 text-muted-foreground"
                >
                  <MoreHorizontal />
                </Button>
              )}
            >
              {(close) => {
                const run = (fn: () => void) => () => {
                  close();
                  fn();
                };
                return (
                  <>
                    {can.update && (
                      <MenuItem icon={<Pencil />} onClick={run(() => actions.onEdit(m))}>
                        Tahrirlash
                      </MenuItem>
                    )}
                    {can.addExample && (
                      <MenuItem
                        icon={<MessageSquarePlus />}
                        onClick={run(() => actions.onAddExample(m))}
                      >
                        Misol qo&apos;shish
                      </MenuItem>
                    )}
                    {(can.addProp || can.removeProp) && (
                      <MenuItem icon={<Tags />} onClick={run(() => actions.onProperties(m))}>
                        Xususiyatlar
                      </MenuItem>
                    )}
                    {can.update && total > 1 && (
                      <>
                        <MenuSeparator />
                        <MenuItem
                          icon={<ArrowUp />}
                          disabled={index === 0 || reordering}
                          onClick={run(() => actions.onMove(m, -1))}
                        >
                          Yuqoriga
                        </MenuItem>
                        <MenuItem
                          icon={<ArrowDown />}
                          disabled={index === total - 1 || reordering}
                          onClick={run(() => actions.onMove(m, 1))}
                        >
                          Pastga
                        </MenuItem>
                      </>
                    )}
                    {can.delete && (
                      <>
                        <MenuSeparator />
                        <MenuItem
                          destructive
                          icon={<Trash2 />}
                          onClick={run(() => actions.onDelete(m))}
                        >
                          O&apos;chirish
                        </MenuItem>
                      </>
                    )}
                  </>
                );
              }}
            </Menu>
          )}
        </div>

        {(m.properties.length > 0 || can.addProp) && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {m.properties.map(({ property: p }) => (
              <span
                key={p.id}
                title={p.category.title}
                className="inline-flex h-6 items-center gap-1 rounded-full border border-border bg-surface-2 pl-2.5 pr-1 text-xs"
              >
                <span className="text-muted-foreground">{p.category.title}:</span>
                <span className="font-medium">{p.value}</span>
                {can.removeProp ? (
                  <button
                    type="button"
                    onClick={() => actions.onRemoveProperty(m, p.id, p.value)}
                    aria-label={`Olib tashlash: ${p.value}`}
                    className="flex size-4 items-center justify-center rounded-full text-muted-foreground hover:bg-destructive-soft hover:text-destructive"
                  >
                    <X className="size-3" />
                  </button>
                ) : (
                  <span className="w-1" />
                )}
              </span>
            ))}
            {can.addProp && (
              <button
                type="button"
                onClick={() => actions.onProperties(m)}
                className="inline-flex h-6 items-center gap-1 rounded-full border border-dashed border-input px-2.5 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <Plus className="size-3" />
                Xususiyat
              </button>
            )}
          </div>
        )}

        {m.notes && (
          <p className="mt-3 flex gap-2 rounded-lg bg-muted/60 px-3 py-2 text-sm text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0" />
            <span className="whitespace-pre-line">{m.notes}</span>
          </p>
        )}

        {(m.examples.length > 0 || can.addExample) && (
          <ul className="mt-3 flex flex-col gap-2.5">
            {m.examples.map((e) => (
              <li
                key={e.id}
                className="group/example flex items-start gap-2 border-l-2 border-primary/30 pl-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="whitespace-pre-line font-serif text-[15px] italic leading-relaxed text-foreground">
                    “{e.value}”
                  </p>
                  <p className="mt-0.5 whitespace-pre-line text-sm text-muted-foreground">
                    {e.usage}
                  </p>
                </div>
                {(can.editExample || can.deleteExample) && (
                  <div className="flex shrink-0 items-center transition-opacity focus-within:opacity-100 sm:opacity-0 sm:group-hover/example:opacity-100">
                    {can.editExample && (
                      <button
                        type="button"
                        onClick={() => actions.onEditExample(m, e)}
                        aria-label="Misolni tahrirlash"
                        title="Tahrirlash"
                        className={iconBtn}
                      >
                        <Pencil className="size-3.5" />
                      </button>
                    )}
                    {can.deleteExample && (
                      <button
                        type="button"
                        onClick={() => actions.onDeleteExample(e)}
                        aria-label="Misolni o'chirish"
                        title="O'chirish"
                        className={cn(iconBtn, 'hover:bg-destructive-soft hover:text-destructive')}
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </li>
            ))}
            {can.addExample && (
              <li>
                <button
                  type="button"
                  onClick={() => actions.onAddExample(m)}
                  className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  <Plus className="size-3.5" />
                  Misol qo&apos;shish
                </button>
              </li>
            )}
          </ul>
        )}
      </div>
    </li>
  );
}
