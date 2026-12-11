import { Eye, EyeOff } from 'lucide-react';
import { forwardRef, useState } from 'react';
import { Button, Input, type InputProps } from '@/components/ui';

/** Ko'rsatish/yashirish tugmali parol maydoni (react-hook-form `register` bilan ishlaydi). */
export const PasswordInput = forwardRef<HTMLInputElement, Omit<InputProps, 'type' | 'rightSlot'>>(
  function PasswordInput(props, ref) {
    const [visible, setVisible] = useState(false);
    return (
      <Input
        ref={ref}
        type={visible ? 'text' : 'password'}
        autoCapitalize="none"
        spellCheck={false}
        {...props}
        rightSlot={
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Parolni yashirish' : "Parolni ko'rsatish"}
            aria-pressed={visible}
          >
            {visible ? <EyeOff /> : <Eye />}
          </Button>
        }
      />
    );
  },
);
