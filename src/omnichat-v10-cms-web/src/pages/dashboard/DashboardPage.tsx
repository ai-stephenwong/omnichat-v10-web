import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { FileText, Clock, CheckCircle, AlertCircle, Send, Calendar } from 'lucide-react';
import { formatRelativeTime, formatPercentage } from '@/utils/formatters';
import { LOCALE_LABELS, STATUS_COLORS } from '@/types';
import type { ContentStatus } from '@/types';

const STATUS_CHART_COLORS: Record<ContentStatus, string> = {
  draft: '#9ca3af',
  pending: '#3b82f6',
  approved: '#22c55e',
  rejected: '#ef4444',
  published: '#10b981',
  scheduled: '#f59e0b',
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  draft: <FileText className="h-5 w-5 text-gray-500" />,
  pending: <Send className="h-5 w-5 text-blue-500" />,
  approved: <CheckCircle className="h-5 w-5 text-green-500" />,
  rejected: <AlertCircle className="h-5 w-5 text-red-500" />,
  published: <CheckCircle className="h-5 w-5 text-emerald-500" />,
  scheduled: <Calendar className="h-5 w-5 text-amber-500" />,
};

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardApi.getSummary(),
    staleTime: 60_000,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  const summary = data;
  const statusEntries = summary
    ? (Object.entries(summary.statusCounts) as [ContentStatus, number][])
    : [];

  const pieData = statusEntries
    .filter(([, count]) => count > 0)
    .map(([status, count]) => ({
      name: status.charAt(0).toUpperCase() + status.slice(1),
      value: count,
      color: STATUS_CHART_COLORS[status],
    }));

  const languageData = summary?.languageProgress.map((lp) => ({
    locale: LOCALE_LABELS[lp.locale] ?? lp.locale,
    progress: Math.round(lp.progress),
  })) ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {/* Status cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statusEntries.map(([status, count]) => (
          <Card key={status}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                {STATUS_ICONS[status]}
                <div>
                  <p className="text-2xl font-bold">{count}</p>
                  <p className="text-xs text-muted-foreground capitalize">{status}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Content by status chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Content by Status</CardTitle>
          </CardHeader>
          <CardContent>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">No content data yet.</p>
            )}
          </CardContent>
        </Card>

        {/* Language progress chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Language Progress</CardTitle>
            <CardDescription>Translation completion by locale</CardDescription>
          </CardHeader>
          <CardContent>
            {languageData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={languageData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                  <YAxis type="category" dataKey="locale" width={160} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value: number) => formatPercentage(value)} />
                  <Bar dataKey="progress" fill="hsl(221.2, 83.2%, 53.3%)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">No language data yet.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {summary?.recentActivity.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No recent activity.</p>
            ) : (
              <ul className="space-y-3" role="list">
                {summary?.recentActivity.slice(0, 10).map((entry) => (
                  <li key={entry.id} className="flex items-start gap-3 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p>
                        <span className="font-medium">{entry.actorName}</span>{' '}
                        <span className="text-muted-foreground">{entry.action}</span>{' '}
                        {entry.resourceType && (
                          <span className="text-muted-foreground">on {entry.resourceType}</span>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">{formatRelativeTime(entry.timestamp)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Scheduled items */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Upcoming Scheduled Actions</CardTitle>
          </CardHeader>
          <CardContent>
            {summary?.scheduledItems.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No scheduled actions.</p>
            ) : (
              <ul className="space-y-3" role="list">
                {summary?.scheduledItems.slice(0, 10).map((item) => (
                  <li key={item.id} className="flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium">{item.pageTitle ?? item.pageId}</p>
                      <p className="text-xs text-muted-foreground">
                        {LOCALE_LABELS[item.locale] ?? item.locale}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className={STATUS_COLORS[item.action_type === 'publish' ? 'scheduled' : 'draft']}>
                        {item.action_type}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatRelativeTime(item.scheduled_at)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
