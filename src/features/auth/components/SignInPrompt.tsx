import { Modal } from '@/components/ui';
import { SignInLinks } from './SignInLinks';

/** Mehmon hisob talab qiladigan amalni bosganda chiqadigan taklif. */
export function SignInPrompt({
  onClose,
  title,
  description,
  onProceed,
}: {
  onClose: () => void;
  title: string;
  description: string;
  /** Kirish yoki ro'yxatdan o'tish tanlanganda (sahifadan chiqishdan oldin) */
  onProceed?: () => void;
}) {
  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title={title}
      description={description}
      footer={<SignInLinks onNavigate={onProceed} />}
    />
  );
}
