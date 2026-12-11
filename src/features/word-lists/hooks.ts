import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useConfirm } from '@/components/ui';
import { useDeleteWordList } from './api';
import type { WordList } from './types';

/** O'chirishni tasdiqlab, ro'yxatni o'chiradi. `redirectTo` berilsa — keyin o'sha sahifaga o'tadi. */
export function useConfirmDeleteList(redirectTo?: string) {
  const confirm = useConfirm();
  const remove = useDeleteWordList();
  const navigate = useNavigate();
  return async (list: Pick<WordList, 'id' | 'title' | 'itemCount' | 'isDefault'>) => {
    if (list.isDefault) return;
    const ok = await confirm({
      title: `"${list.title}" ro'yxati o'chirilsinmi?`,
      description:
        list.itemCount > 0
          ? `Ro'yxatdagi ${list.itemCount} ta so'z ro'yxatdan olinadi (lug'atdan o'chmaydi). Amalni qaytarib bo'lmaydi.`
          : "Amalni qaytarib bo'lmaydi.",
      confirmText: "O'chirish",
      variant: 'destructive',
    });
    if (!ok) return;
    remove.mutate(list.id, {
      onSuccess: () => {
        if (redirectTo) navigate(redirectTo, { replace: true });
      },
    });
  };
}

/** Ommaviy ro'yxat havolasini nusxalash. */
export async function copyListLink(id: number) {
  const url = `${window.location.origin}/lists/${id}`;
  try {
    await navigator.clipboard.writeText(url);
    toast.success('Havola nusxalandi');
  } catch {
    toast.error("Havolani nusxalab bo'lmadi: " + url);
  }
}
