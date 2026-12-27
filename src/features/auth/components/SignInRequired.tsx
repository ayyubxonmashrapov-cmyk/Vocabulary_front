import { UserRound } from 'lucide-react';
import { Card, EmptyState } from '@/components/ui';
import { SignInLinks } from './SignInLinks';

/** Hisob talab qiladigan sahifada mehmonga ko'rsatiladi. */
export function SignInRequired() {
  return (
    <Card>
      <EmptyState
        icon={UserRound}
        title="Bu bo'lim uchun hisob kerak"
        description="Kirsangiz, so'zlarni saqlab, takrorlab va natijalaringizni kuzatib borasiz. Lug'atdan esa hisobsiz ham foydalanish mumkin."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <SignInLinks />
          </div>
        }
        className="min-h-[50vh]"
      />
    </Card>
  );
}
