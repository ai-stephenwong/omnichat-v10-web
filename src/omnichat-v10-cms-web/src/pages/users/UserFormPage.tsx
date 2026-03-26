import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { useUserDetail, useCreateUser, useUpdateUser, useUpdateUserPermissions } from '@/hooks/useUsers';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Save } from 'lucide-react';
import { LOCALE_LABELS } from '@/types';
import type { LocaleCode, UserRole } from '@/types';
import { ApiClientError } from '@/services/api/client';

const ROLES: { value: UserRole; label: string }[] = [
  { value: 'super_admin', label: 'Super Admin' },
  { value: 'admin', label: 'Admin' },
  { value: 'normal_user', label: 'Editor' },
];

const ALL_LOCALES = Object.keys(LOCALE_LABELS) as LocaleCode[];

const PAGE_GROUPS = ['main', 'product', 'solutions', 'resources', 'company', 'legal', 'blog', 'landing'];

export default function UserFormPage() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user: currentUser } = useAuthStore();

  const isProfile = location.pathname === '/profile';
  const effectiveUserId = isProfile ? currentUser?.id : userId;
  const isNew = !effectiveUserId;

  const { data: existingUser, isLoading } = useUserDetail(effectiveUserId);

  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const updatePermissions = useUpdateUserPermissions();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('normal_user');
  const [isActive, setIsActive] = useState(true);
  const [allowedLocales, setAllowedLocales] = useState<string[]>([]);
  const [allowedPageGroups, setAllowedPageGroups] = useState<string[]>([]);

  useEffect(() => {
    if (existingUser) {
      setName(existingUser.name);
      setEmail(existingUser.email);
      setRole(existingUser.role);
      setIsActive(existingUser.isActive);
      setAllowedLocales(existingUser.allowed_locales ?? []);
      setAllowedPageGroups(existingUser.allowed_page_groups ?? []);
    }
  }, [existingUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isNew) {
      await createUser.mutateAsync({
        email,
        password,
        name,
        role,
        allowed_locales: role === 'normal_user' ? allowedLocales : undefined,
        allowed_page_groups: role === 'normal_user' ? allowedPageGroups : undefined,
      });
      navigate('/users');
    } else if (effectiveUserId) {
      await updateUser.mutateAsync({
        id: effectiveUserId,
        data: {
          name,
          role: isProfile ? undefined : role,
          isActive: isProfile ? undefined : isActive,
        },
      });

      if (!isProfile && role === 'normal_user') {
        await updatePermissions.mutateAsync({
          id: effectiveUserId,
          data: {
            allowed_locales: allowedLocales,
            allowed_page_groups: allowedPageGroups,
          },
        });
      }
      navigate(isProfile ? '/dashboard' : '/users');
    }
  };

  const toggleLocale = (locale: string) => {
    setAllowedLocales((prev) =>
      prev.includes(locale) ? prev.filter((l) => l !== locale) : [...prev, locale],
    );
  };

  const togglePageGroup = (group: string) => {
    setAllowedPageGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group],
    );
  };

  const error = createUser.error ?? updateUser.error ?? updatePermissions.error;
  const errorMessage = error instanceof ApiClientError ? error.message : error ? 'An error occurred.' : null;
  const isPending = createUser.isPending || updateUser.isPending || updatePermissions.isPending;

  if (!isNew && isLoading) {
    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to={isProfile ? '/dashboard' : '/users'} aria-label="Back">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">
          {isProfile ? 'My Profile' : isNew ? 'Create User' : 'Edit User'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Account Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={!isNew}
              />
            </div>
            {isNew && (
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required={isNew}
                  minLength={8}
                  autoComplete="new-password"
                />
              </div>
            )}
            {!isProfile && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Select value={role} onValueChange={(v) => setRole(v as UserRole)}>
                    <SelectTrigger id="role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map((r) => (
                        <SelectItem key={r.value} value={r.value}>
                          {r.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {!isNew && (
                  <div className="flex items-center gap-3">
                    <Switch
                      id="isActive"
                      checked={isActive}
                      onCheckedChange={setIsActive}
                    />
                    <Label htmlFor="isActive">Active</Label>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Permissions - only for normal_user role */}
        {!isProfile && role === 'normal_user' && (
          <Card>
            <CardHeader>
              <CardTitle>Permissions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label>Allowed Locales</Label>
                <div className="grid grid-cols-2 gap-2">
                  {ALL_LOCALES.map((locale) => (
                    <label
                      key={locale}
                      className="flex items-center gap-2 text-sm cursor-pointer"
                    >
                      <Checkbox
                        checked={allowedLocales.includes(locale)}
                        onCheckedChange={() => toggleLocale(locale)}
                      />
                      {LOCALE_LABELS[locale]}
                    </label>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <Label>Allowed Page Groups</Label>
                <div className="grid grid-cols-2 gap-2">
                  {PAGE_GROUPS.map((group) => (
                    <label
                      key={group}
                      className="flex items-center gap-2 text-sm cursor-pointer"
                    >
                      <Checkbox
                        checked={allowedPageGroups.includes(group)}
                        onCheckedChange={() => togglePageGroup(group)}
                      />
                      {group.charAt(0).toUpperCase() + group.slice(1)}
                    </label>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {errorMessage && (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive" role="alert">
            {errorMessage}
          </div>
        )}

        <div className="flex justify-end gap-3">
          <Button variant="outline" type="button" asChild>
            <Link to={isProfile ? '/dashboard' : '/users'}>Cancel</Link>
          </Button>
          <Button type="submit" disabled={isPending}>
            <Save className="h-4 w-4 mr-2" />
            {isPending ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </form>
    </div>
  );
}
