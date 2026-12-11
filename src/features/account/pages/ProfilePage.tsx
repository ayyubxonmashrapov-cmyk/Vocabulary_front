import { Card, ErrorState, PageHeader, Skeleton } from '@/components/ui';
import { AccountTabs } from '../components/AccountTabs';
import { AvatarUploader } from '../components/AvatarUploader';
import { ProfileCard } from '../components/ProfileCard';
import { ProfileForm } from '../components/ProfileForm';
import { useAccountMe } from '../hooks';

function ProfileSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]" aria-busy="true">
      <span className="sr-only" role="status">
        Yuklanmoqda…
      </span>
      <div className="flex flex-col gap-6">
        <Card className="flex flex-col items-center gap-4 p-6">
          <Skeleton className="size-24 rounded-full" />
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-24 w-full" />
        </Card>
        <Card className="p-6">
          <Skeleton className="h-28 w-full" />
        </Card>
      </div>
      <Card className="flex flex-col gap-5 p-6">
        <Skeleton className="h-5 w-48" />
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </Card>
    </div>
  );
}

export default function ProfilePage() {
  const me = useAccountMe();

  return (
    <>
      <PageHeader title="Profil" description="Shaxsiy ma'lumotlaringiz va profil rasmingiz" />
      <AccountTabs />

      {me.isPending ? (
        <ProfileSkeleton />
      ) : me.isError ? (
        <Card>
          <ErrorState
            title="Profilni yuklab bo'lmadi"
            error={me.error}
            onRetry={() => void me.refetch()}
          />
        </Card>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
          <div className="flex flex-col gap-6">
            <ProfileCard user={me.data} />
            <AvatarUploader user={me.data} />
          </div>
          <ProfileForm user={me.data} />
        </div>
      )}
    </>
  );
}
