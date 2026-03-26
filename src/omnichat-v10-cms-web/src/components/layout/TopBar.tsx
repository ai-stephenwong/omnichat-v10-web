import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, Menu, PanelLeftClose, PanelLeft, LogOut, User } from 'lucide-react';
import { useUiStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { notificationsApi, authApi } from '@/services/api';
import { Button } from '@/components/ui/button';
import { formatRelativeTime } from '@/utils/formatters';
import { getRoleLabel } from '@/utils/permissions';
import { cn } from '@/utils/cn';
import { useNavigate } from 'react-router-dom';

export function TopBar() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { sidebarCollapsed, toggleSidebar, setSidebarMobileOpen } = useUiStore();
  const { user, logout: storeLogout } = useAuthStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const { data: unreadCount } = useQuery({
    queryKey: ['notifications', 'count'],
    queryFn: () => notificationsApi.getUnreadCount(),
    refetchInterval: 30_000, // Poll every 30s
  });

  const { data: notifications } = useQuery({
    queryKey: ['notifications', 'recent'],
    queryFn: () => notificationsApi.list({ limit: 20 }),
    enabled: showNotifications,
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: () => {
      storeLogout();
      queryClient.clear();
      navigate('/login');
    },
    onError: () => {
      storeLogout();
      queryClient.clear();
      navigate('/login');
    },
  });

  const unread = unreadCount?.unread ?? 0;

  return (
    <header className="flex items-center h-16 px-4 border-b bg-background gap-4">
      {/* Mobile hamburger */}
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={() => setSidebarMobileOpen(true)}
        aria-label="Open navigation menu"
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Desktop sidebar toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="hidden md:inline-flex"
        onClick={toggleSidebar}
        aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {sidebarCollapsed ? <PanelLeft className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
      </Button>

      <div className="flex-1" />

      {/* Notifications bell */}
      <div className="relative">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            setShowNotifications(!showNotifications);
            setShowUserMenu(false);
          }}
          aria-label={`Notifications${unread > 0 ? ` (${unread} unread)` : ''}`}
          aria-expanded={showNotifications}
        >
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </Button>

        {showNotifications && (
          <div
            className="absolute right-0 top-12 z-50 w-80 max-h-96 overflow-y-auto rounded-md border bg-popover shadow-lg"
            role="dialog"
            aria-label="Notifications"
          >
            <div className="flex items-center justify-between p-3 border-b">
              <h3 className="text-sm font-semibold">Notifications</h3>
              {unread > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => markAllReadMutation.mutate()}
                  className="h-auto py-1 px-2 text-xs"
                >
                  Mark all read
                </Button>
              )}
            </div>
            {notifications?.data.length === 0 ? (
              <p className="p-4 text-sm text-muted-foreground text-center">No notifications</p>
            ) : (
              <ul role="list">
                {notifications?.data.map((n) => (
                  <li
                    key={n.id}
                    className={cn(
                      'px-3 py-2 border-b last:border-0 hover:bg-muted/50 cursor-pointer',
                      !n.isRead && 'bg-blue-50',
                    )}
                  >
                    <p className="text-sm font-medium">{n.title}</p>
                    <p className="text-xs text-muted-foreground">{n.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatRelativeTime(n.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* User menu */}
      <div className="relative">
        <Button
          variant="ghost"
          className="flex items-center gap-2 h-10 px-2"
          onClick={() => {
            setShowUserMenu(!showUserMenu);
            setShowNotifications(false);
          }}
          aria-label="User menu"
          aria-expanded={showUserMenu}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-semibold">
            {user?.name?.[0]?.toUpperCase() ?? 'U'}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-sm font-medium leading-none">{user?.name ?? 'User'}</p>
            <p className="text-xs text-muted-foreground">{user?.role ? getRoleLabel(user.role) : ''}</p>
          </div>
        </Button>

        {showUserMenu && (
          <div
            className="absolute right-0 top-12 z-50 w-56 rounded-md border bg-popover shadow-lg"
            role="menu"
            aria-label="User menu"
          >
            <div className="p-2">
              <button
                className="flex w-full items-center gap-2 rounded-sm px-2 py-2 text-sm hover:bg-accent"
                role="menuitem"
                onClick={() => {
                  setShowUserMenu(false);
                  navigate('/profile');
                }}
              >
                <User className="h-4 w-4" />
                Profile
              </button>
              <button
                className="flex w-full items-center gap-2 rounded-sm px-2 py-2 text-sm text-destructive hover:bg-accent"
                role="menuitem"
                onClick={() => logoutMutation.mutate()}
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Close dropdowns on outside click */}
      {(showNotifications || showUserMenu) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setShowNotifications(false);
            setShowUserMenu(false);
          }}
          aria-hidden="true"
        />
      )}
    </header>
  );
}
