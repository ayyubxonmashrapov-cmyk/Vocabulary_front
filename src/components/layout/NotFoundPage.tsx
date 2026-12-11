import { Link } from 'react-router-dom';
import { buttonVariants } from '@/components/ui';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-serif text-7xl font-semibold text-primary">404</p>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">Sahifa topilmadi</h1>
      <p className="mt-2 max-w-sm text-muted-foreground">
        Siz qidirgan sahifa mavjud emas yoki boshqa manzilga ko'chirilgan.
      </p>
      <Link to="/" className={buttonVariants({ className: 'mt-8' })}>
        Bosh sahifaga qaytish
      </Link>
    </div>
  );
}
