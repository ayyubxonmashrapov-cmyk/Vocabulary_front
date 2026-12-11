import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useId, type ReactNode } from 'react';
import { useForm, type DefaultValues, type FieldValues, type UseFormReturn } from 'react-hook-form';
import type { ZodType, ZodTypeDef } from 'zod';
import { getErrorMessage } from '@/api/client';
import { Button, Modal, type ModalProps } from '@/components/ui';
import { FormAlert } from './FormAlert';

export interface ResourceFormModalProps<TIn extends FieldValues, TOut> {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  /** zod sxema — input (forma) va output (DTO) turlari avtomatik chiqariladi */
  schema: ZodType<TOut, ZodTypeDef, TIn>;
  /** Har ochilganda forma shu qiymatlarga reset qilinadi */
  defaultValues: DefaultValues<TIn>;
  /**
   * Yuborish. Xato tashlasa — xabar forma tepasida ko'rsatiladi va modal ochiq qoladi.
   * Odatda: `(dto) => create.mutateAsync(dto)` (hook'ni `{ silentError: true }` bilan yarating).
   */
  onSubmit: (values: TOut) => Promise<unknown>;
  /** Forma maydonlari: `(form) => <FormField …><Input {...form.register('title')} /></FormField>` */
  children: (form: UseFormReturn<TIn, unknown, TOut>) => ReactNode;
  submitText?: string;
  size?: ModalProps['size'];
}

/**
 * Yaratish/tahrirlash modali (react-hook-form + zod).
 * Namuna: src/features/taxonomy/pages/LanguagesPage.tsx
 */
export function ResourceFormModal<TIn extends FieldValues, TOut>({
  open,
  onClose,
  title,
  description,
  schema,
  defaultValues,
  onSubmit,
  children,
  submitText = 'Saqlash',
  size = 'md',
}: ResourceFormModalProps<TIn, TOut>) {
  const formId = useId();
  const form = useForm<TIn, unknown, TOut>({
    resolver: zodResolver(schema),
    defaultValues,
  });
  const {
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = form;

  // Modal ochilganda (yoki boshqa yozuv tanlanganda) formani yangilash
  useEffect(() => {
    if (open) reset(defaultValues);
    // defaultValues har renderda yangi obyekt bo'lishi mumkin — faqat ochilganda reset
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, reset, JSON.stringify(defaultValues)]);

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit(values);
      onClose();
    } catch (err) {
      setError('root', { message: getErrorMessage(err) });
    }
  });

  return (
    <Modal
      open={open}
      onClose={isSubmitting ? () => undefined : onClose}
      title={title}
      description={description}
      size={size}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Bekor qilish
          </Button>
          <Button type="submit" form={formId} loading={isSubmitting}>
            {submitText}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} noValidate className="flex flex-col gap-5 pb-2 pt-1">
        <FormAlert message={errors.root?.message} />
        {children(form)}
      </form>
    </Modal>
  );
}
