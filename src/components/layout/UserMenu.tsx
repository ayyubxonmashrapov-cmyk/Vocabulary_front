import { LogOut, MonitorSmartphone, ShieldAlert, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Avatar,
  Badge,
  Menu,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  useConfirm,
} from '@/components/ui';
import { SignInLinks } from '@/features/auth/components/SignInLinks';
import { useAuth } from '@/features/auth/useAuth';
import { fullName } from '@/lib/format';

export function UserMenu() {
  const { user, isLoading, isSuperadmin, signout, signoutAll } = useAuth();
  const navigate = useNavigate();
  const confirm = useConfirm();
  if (isLoading) return null;
  if (!user) return <SignInLinks size="sm" signupClassName="hidden md:inline-flex" />;
  const name = fullName(user);

  return (
    <Menu
      trigger={(props) => (
        <button
          type="button"
          {...props}
          aria-label="Foydalanuvchi menyusi"
          className="flex items-center gap-2 rounded-full p-0.5 transition-colors hover:bg-muted sm:rounded-lg sm:py-1 sm:pl-1 sm:pr-2.5"
        >
          <Avatar src={user.profileImage} name={name} size="sm" />
          <span className="hidden max-w-[10rem] truncate text-sm font-medium sm:block">
            {user.firstName}
          </span>
        </button>
      )}
    >
      {(close) => (
        <>
          <MenuLabel>
            <div className="flex items-center gap-3">
              <Avatar src={user.profileImage} name={name} size="md" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{name}</p>
                <p className="truncate text-xs text-muted-foreground">@{user.username}</p>
              </div>
            </div>
            {isSuperadmin && (
              <Badge variant="primary" className="mt-2">
                Superadmin
              </Badge>
            )}
          </MenuLabel>
          <MenuSeparator />
          <MenuItem
            icon={<User />}
            onClick={() => {
              close();
              navigate('/profile');
            }}
          >
            Profil
          </MenuItem>
          <MenuItem
            icon={<MonitorSmartphone />}
            onClick={() => {
              close();
              navigate('/profile/sessions');
            }}
          >
            Sessiyalar
          </MenuItem>
          <MenuSeparator />
          <MenuItem
            icon={<LogOut />}
            onClick={() => {
              close();
              void signout();
            }}
          >
            Chiqish
          </MenuItem>
          <MenuItem
            destructive
            icon={<ShieldAlert />}
            onClick={async () => {
              close();
              const ok = await confirm({
                title: 'Barcha qurilmalardan chiqilsinmi?',
                description:
                  'Barcha qurilmalardagi sessiyalaringiz yakunlanadi, shu jumladan joriy qurilma.',
                confirmText: 'Chiqish',
                variant: 'destructive',
              });
              if (ok) await signoutAll();
            }}
          >
            Barcha qurilmalardan chiqish
          </MenuItem>
        </>
      )}
    </Menu>
  );
}
