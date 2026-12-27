import { LogIn, UserPlus } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { buttonVariants } from '@/components/ui';
import { cn } from '@/lib/cn';
import { authLink } from '../next';

/** "Kirish" va "Ro'yxatdan o'tish" — kirgandan keyin shu sahifaga qaytaradi. */
export function SignInLinks({
  size = 'md',
  onNavigate,
  signupClassName,
}: {
  size?: 'sm' | 'md';
  onNavigate?: () => void;
  signupClassName?: string;
}) {
  const location = useLocation();
  return (
    <>
      <Link
        to={authLink('/signup', location)}
        onClick={onNavigate}
        className={cn(buttonVariants({ variant: 'outline', size }), signupClassName)}
      >
        <UserPlus />
        Ro&apos;yxatdan o&apos;tish
      </Link>
      <Link
        to={authLink('/login', location)}
        onClick={onNavigate}
        className={buttonVariants({ size })}
      >
        <LogIn />
        Kirish
      </Link>
    </>
  );
}
