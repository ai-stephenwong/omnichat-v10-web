/**
 * NotificationPanel is now integrated directly into TopBar.tsx
 * (the dropdown panel in TopBar already renders notifications).
 * This file serves as a re-export / separate component if needed
 * in other contexts.
 */

import { useNotificationList, useMarkNotificationRead, useMarkAllNotificationsRead } from '@/hooks/useNotifications';
import { Button } from '@/components/ui/button';
import { formatRelativeTime } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import { useNavigate } from 'react-router-dom';

interface NotificationPanelProps {
  onClose?: () => void;
}

export function NotificationPanel({ onClose }: NotificationPanelProps) {
  const navigate = useNavigate();
  const { data } = useNotificationList({ limit: 20 });
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const notifications = data?.data ?? [];
  const hasUnread = notifications.some((n) => !n.isRead);

  return (
    <div
      className="w-80 max-h-96 overflow-y-auto rounded-md border bg-popover shadow-lg"
      role="dialog"
      aria-label="Notifications"
    >
      <div className="flex items-center justify-between p-3 border-b">
        <h3 className="text-sm font-semibold">Notifications</h3>
        {hasUnread && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => markAllRead.mutate()}
            className="h-auto py-1 px-2 text-xs"
          >
            Mark all read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="p-4 text-sm text-muted-foreground text-center">No notifications</p>
      ) : (
        <ul role="list">
          {notifications.map((n) => (
            <li
              key={n.id}
              className={cn(
                'px-3 py-2 border-b last:border-0 hover:bg-muted/50 cursor-pointer',
                !n.isRead && 'bg-blue-50',
              )}
              onClick={() => {
                if (!n.isRead) markRead.mutate(n.id);
                if (n.resourceType && n.resourceId) {
                  onClose?.();
                }
              }}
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

      <div className="p-2 border-t">
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-xs"
          onClick={() => {
            onClose?.();
            navigate('/notifications');
          }}
        >
          View all notifications
        </Button>
      </div>
    </div>
  );
}
