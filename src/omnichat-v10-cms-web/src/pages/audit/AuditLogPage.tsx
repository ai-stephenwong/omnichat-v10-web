import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuditLog } from '@/hooks/useAudit';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Download, ChevronRight } from 'lucide-react';
import { formatDateTime } from '@/utils/formatters';

const ACTIONS = [
  'all',
  'create',
  'update',
  'delete',
  'submit',
  'approve',
  'reject',
  'publish',
  'unpublish',
  'login',
  'logout',
];

const RESOURCE_TYPES = ['all', 'page', 'translation', 'section', 'media', 'user', 'setting'];

export default function AuditLogPage() {
  const [cursor, setCursor] = useState<string | undefined>(undefined);
  const [actionFilter, setActionFilter] = useState('all');
  const [resourceFilter, setResourceFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const { data, isLoading } = useAuditLog({
    cursor,
    limit: 50,
    action: actionFilter === 'all' ? undefined : actionFilter,
    resource_type: resourceFilter === 'all' ? undefined : resourceFilter,
    from: fromDate || undefined,
    to: toDate || undefined,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Audit Log</h1>
        <Button variant="outline" asChild>
          <Link to="/audit-log/export">
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <Select value={actionFilter} onValueChange={(v) => { setActionFilter(v); setCursor(undefined); }}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="All actions" />
              </SelectTrigger>
              <SelectContent>
                {ACTIONS.map((a) => (
                  <SelectItem key={a} value={a}>
                    {a === 'all' ? 'All actions' : a.charAt(0).toUpperCase() + a.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={resourceFilter} onValueChange={(v) => { setResourceFilter(v); setCursor(undefined); }}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="All resources" />
              </SelectTrigger>
              <SelectContent>
                {RESOURCE_TYPES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r === 'all' ? 'All resources' : r.charAt(0).toUpperCase() + r.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              type="date"
              value={fromDate}
              onChange={(e) => { setFromDate(e.target.value); setCursor(undefined); }}
              className="w-[160px]"
              aria-label="From date"
            />
            <Input
              type="date"
              value={toDate}
              onChange={(e) => { setToDate(e.target.value); setCursor(undefined); }}
              className="w-[160px]"
              aria-label="To date"
            />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 10 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : data?.data.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">
              <p>No audit log entries found.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Actor</TableHead>
                  <TableHead>Resource</TableHead>
                  <TableHead>IP</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.data.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="text-xs whitespace-nowrap">
                      {formatDateTime(entry.timestamp)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{entry.action}</Badge>
                    </TableCell>
                    <TableCell className="text-sm">{entry.actorName}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {entry.resourceType}
                      {entry.resourceId && (
                        <span className="text-xs ml-1">({entry.resourceId.slice(0, 8)}...)</span>
                      )}
                    </TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground">
                      {entry.ip}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Cursor pagination */}
      {data?.meta.hasMore && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => setCursor(data.meta.nextCursor ?? undefined)}
          >
            Load more
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      )}
    </div>
  );
}
