import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuditExport } from '@/hooks/useAudit';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Download } from 'lucide-react';

export default function AuditExportPage() {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [action, setAction] = useState('all');
  const [resourceType, setResourceType] = useState('all');

  const exportMutation = useAuditExport();

  const handleExport = () => {
    exportMutation.mutate({
      from: fromDate || undefined,
      to: toDate || undefined,
      action: action === 'all' ? undefined : action,
      resource_type: resourceType === 'all' ? undefined : resourceType,
    });
  };

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/audit-log" aria-label="Back to audit log">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">Export Audit Log</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Export Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fromDate">From</Label>
              <Input
                id="fromDate"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="toDate">To</Label>
              <Input
                id="toDate"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Action</Label>
            <Select value={action} onValueChange={setAction}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All actions</SelectItem>
                <SelectItem value="create">Create</SelectItem>
                <SelectItem value="update">Update</SelectItem>
                <SelectItem value="delete">Delete</SelectItem>
                <SelectItem value="publish">Publish</SelectItem>
                <SelectItem value="login">Login</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Resource Type</Label>
            <Select value={resourceType} onValueChange={setResourceType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All resources</SelectItem>
                <SelectItem value="page">Page</SelectItem>
                <SelectItem value="translation">Translation</SelectItem>
                <SelectItem value="media">Media</SelectItem>
                <SelectItem value="user">User</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {exportMutation.isSuccess && (
            <div className="rounded-md bg-green-50 p-3 text-sm text-green-700" role="status">
              Export downloaded successfully.
            </div>
          )}
          {exportMutation.isError && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive" role="alert">
              Export failed. Please try again.
            </div>
          )}

          <Button onClick={handleExport} disabled={exportMutation.isPending} className="w-full">
            <Download className="h-4 w-4 mr-2" />
            {exportMutation.isPending ? 'Exporting...' : 'Download CSV'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
