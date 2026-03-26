import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  CheckSquare,
  Image,
  Users,
  ScrollText,
  Settings,
  Calendar,
  X,
} from 'lucide-react';
import { useUiStore } from '@/store/uiStore';
import { usePermissions } from '@/hooks/usePermissions';
import { useQuery } from '@tanstack/react-query';
import { contentApi } from '@/services/api';
import { cn } from '@/utils/cn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  badge?: number;
  requiredPermission?: 'canManageUsers' | 'canManageSettings' | 'canViewAuditLog';
}

export function Sidebar() {
  const { sidebarCollapsed, sidebarMobileOpen, setSidebarMobileOpen } = useUiStore();
  const permissions = usePermissions();

  // Fetch pending approval count for badge
  const { data: pendingData } = useQuery({
    queryKey: ['pages', 'pending-count'],
    queryFn: () => contentApi.listPages({ status: 'pending', limit: 1 }),
    staleTime: 60_000,
    enabled: permissions.canApprove,
  });

  const pendingCount = pendingData?.meta.total ?? 0;

  const navItems: NavItem[] = [
    { label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
    { label: 'Pages', path: '/pages', icon: <FileText className="h-5 w-5" /> },
    {
      label: 'Approvals',
      path: '/approvals',
      icon: <CheckSquare className="h-5 w-5" />,
      badge: pendingCount > 0 ? pendingCount : undefined,
    },
    { label: 'Media', path: '/media', icon: <Image className="h-5 w-5" /> },
    { label: 'Schedule', path: '/schedule', icon: <Calendar className="h-5 w-5" /> },
    {
      label: 'Users',
      path: '/users',
      icon: <Users className="h-5 w-5" />,
      requiredPermission: 'canManageUsers',
    },
    {
      label: 'Audit Log',
      path: '/audit-log',
      icon: <ScrollText className="h-5 w-5" />,
      requiredPermission: 'canViewAuditLog',
    },
    {
      label: 'Settings',
      path: '/settings',
      icon: <Settings className="h-5 w-5" />,
      requiredPermission: 'canManageSettings',
    },
  ];

  const filteredItems = navItems.filter((item) => {
    if (!item.requiredPermission) return true;
    return permissions[item.requiredPermission];
  });

  const sidebarContent = (
    <nav className="flex flex-col h-full" aria-label="Main navigation">
      <div className="flex items-center h-16 px-4 border-b">
        {!sidebarCollapsed && (
          <span className="text-lg font-bold text-primary">OmniChat CMS</span>
        )}
        {sidebarCollapsed && (
          <span className="text-lg font-bold text-primary mx-auto">OC</span>
        )}
        {sidebarMobileOpen && (
          <Button
            variant="ghost"
            size="icon"
            className="ml-auto md:hidden"
            onClick={() => setSidebarMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </Button>
        )}
      </div>

      <div className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1 px-2" role="list">
          {filteredItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                onClick={() => setSidebarMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent/50',
                    sidebarCollapsed && 'justify-center px-2',
                  )
                }
                title={sidebarCollapsed ? item.label : undefined}
              >
                {item.icon}
                {!sidebarCollapsed && (
                  <>
                    <span className="flex-1">{item.label}</span>
                    {item.badge !== undefined && (
                      <Badge variant="default" className="ml-auto h-5 px-1.5 text-xs">
                        {item.badge}
                      </Badge>
                    )}
                  </>
                )}
                {sidebarCollapsed && item.badge !== undefined && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'hidden md:flex flex-col border-r bg-sidebar transition-all duration-200',
          sidebarCollapsed ? 'w-16' : 'w-60',
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setSidebarMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile sidebar drawer */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-60 bg-sidebar border-r transform transition-transform duration-200 md:hidden',
          sidebarMobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
