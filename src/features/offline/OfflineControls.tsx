import { CircleCheck, Download, RefreshCw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/client';
import type { Dictionary } from '@/api/types';
import { Button } from '@/components/ui';
import { useOfflineDictionaries } from './hooks';
import { downloadDictionary, removeDictionary } from './store';

type DictionaryRef = Pick<Dictionary, 'id' | 'title'>;

/** IndexedDB xatolarining matni inglizcha va brauzerga bog'liq */
function errorText(err: unknown): string {
  if (!(err instanceof DOMException)) return getErrorMessage(err);
  return err.name === 'QuotaExceededError'
    ? "Qurilmada joy yetarli emas: lug'at saqlanmadi"
    : "Brauzer lug'atni saqlashga ruxsat bermadi. Maxfiy rejimda bo'lsangiz, oddiy oynada oching";
}

async function download(dictionaries: DictionaryRef[]) {
  try {
    // Ketma-ket: bir nechta katta lug'at bir vaqtda xotiraga olinmasin
    for (const d of dictionaries) await downloadDictionary(d.id);
    toast.success(
      dictionaries.length === 1
        ? `«${dictionaries[0].title}» yuklab olindi`
        : `${dictionaries.length} ta lug'at yuklab olindi`,
    );
  } catch (err) {
    toast.error(errorText(err));
  }
}

async function remove(d: DictionaryRef) {
  try {
    await removeDictionary(d.id);
    toast.success("Yuklab olingan nusxa o'chirildi");
  } catch (err) {
    toast.error(errorText(err));
  }
}

/**
 * Qidiruv maydoni ostida: tanlangan lug'at (yoki barcha faol lug'atlar) yuklab olinganmi.
 * Barcha lug'atlarda qidirilganda nusxa faqat hammasi yuklab olingan bo'lsa ishlatiladi.
 */
export function OfflineSearchStatus({ dictionaries }: { dictionaries: DictionaryRef[] }) {
  const { saved, downloading } = useOfflineDictionaries();
  if (dictionaries.length === 0) return null;

  const missing = dictionaries.filter((d) => saved.get(d.id)?.stale !== false);
  if (missing.length === 0) {
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <CircleCheck aria-hidden className="size-4 shrink-0 text-success" />
        Qidiruv yuklab olingan lug&apos;atda, serverga so&apos;rovsiz ishlaydi
      </p>
    );
  }
  const outdated = missing.every((d) => saved.has(d.id));
  const label = outdated
    ? 'Yuklab olingan nusxani yangilash'
    : dictionaries.length === 1
      ? "Tez qidirish uchun lug'atni yuklab olish"
      : "Tez qidirish uchun barcha lug'atlarni yuklab olish";
  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-auto min-h-8 whitespace-normal text-muted-foreground"
      loading={missing.some((d) => downloading.has(d.id))}
      onClick={() => void download(missing)}
    >
      {outdated ? <RefreshCw /> : <Download />}
      {label}
    </Button>
  );
}

/** Lug'at sahifasidagi tugmalar: yuklab olish, yangilash, nusxani o'chirish */
export function OfflineDictionaryActions({ dictionary }: { dictionary: Dictionary }) {
  const { saved, downloading } = useOfflineDictionaries();
  const copy = saved.get(dictionary.id);
  const loading = downloading.has(dictionary.id);

  if (copy && !copy.stale) {
    return (
      <Button variant="outline" loading={loading} onClick={() => void remove(dictionary)}>
        <Trash2 />
        Yuklab olingan nusxani o&apos;chirish
      </Button>
    );
  }
  // Nofaol lug'atni server yuklab olishga bermaydi
  if (!dictionary.isActive) return null;
  return (
    <Button variant="outline" loading={loading} onClick={() => void download([dictionary])}>
      {copy ? <RefreshCw /> : <Download />}
      {copy ? 'Nusxani yangilash' : 'Yuklab olish'}
    </Button>
  );
}
