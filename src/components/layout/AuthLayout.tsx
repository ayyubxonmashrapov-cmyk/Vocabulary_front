import { Link, Outlet } from 'react-router-dom';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

/** Login/Signup uchun: chapda brend paneli (lg+), o'ngda forma. */
export function AuthLayout() {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1fr_minmax(480px,560px)]">
      <aside className="relative hidden overflow-hidden bg-primary text-primary-foreground lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-white/5"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -left-16 size-[28rem] rounded-full bg-white/5"
        />
        <div className="relative flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-lg bg-white/15 font-serif text-xl font-bold">
            L
          </span>
          <span className="font-serif text-2xl font-semibold">Lug'at</span>
        </div>
        <figure className="relative max-w-lg">
          <p className="font-serif text-5xl font-semibold tracking-tight">so'z</p>
          <p className="mt-2 text-sm italic opacity-80">ot · [so‘z]</p>
          <blockquote className="mt-6 text-lg leading-relaxed opacity-90">
            1. Nutqning ma'no anglatuvchi eng kichik mustaqil birligi.
            <br />
            <span className="opacity-75">«Har bir so'zning o'z tarixi bor.»</span>
          </blockquote>
        </figure>
        <p className="relative text-sm opacity-70">Ko'p tilli lug'atlar platformasi</p>
      </aside>

      <div className="flex flex-col">
        <div className="flex h-16 items-center justify-between px-4 sm:px-8">
          <Logo className="lg:invisible" />
          <ThemeToggle />
        </div>
        <main className="flex flex-1 items-center justify-center px-4 pb-12 sm:px-8">
          <div className="w-full max-w-md">
            <Outlet />
            <p className="mt-3 text-center text-sm text-muted-foreground">
              <Link to="/" className="hover:text-foreground hover:underline">
                Lug'atdan hisobsiz foydalanish
              </Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
