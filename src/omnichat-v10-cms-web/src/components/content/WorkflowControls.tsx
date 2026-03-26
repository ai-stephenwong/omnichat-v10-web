import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Send,
  CheckCircle,
  XCircle,
  Globe,
  GlobeLock,
  Calendar,
} from 'lucide-react';
import { usePermissions } from '@/hooks/usePermissions';
import { useContentWorkflow } from '@/hooks/useContentWorkflow';
import { STATUS_COLORS } from '@/types';
import type { ContentStatus, LocaleCode, UserSummary } from '@/types';

interface WorkflowControlsProps {
  pageId: string;
  locale: LocaleCode;
  status: ContentStatus;
  maker?: UserSummary | null;
  checkerComment?: string | null;
  isDirty?: boolean;
}

export function WorkflowControls({
  pageId,
  locale,
  status,
  maker,
  checkerComment,
  isDirty,
}: WorkflowControlsProps) {
  const permissions = usePermissions();
  const workflow = useContentWorkflow(pageId, locale);

  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectComment, setRejectComment] = useState('');
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleAction, setScheduleAction] = useState<'publish' | 'unpublish'>('publish');

  const canSubmit = permissions.canPerformAction('submit', status);
  const canApprove = permissions.canPerformAction('approve', status, maker?.id);
  const canReject = permissions.canPerformAction('reject', status);
  const canPublish = permissions.canPerformAction('publish', status);
  const canSchedule = permissions.canPerformAction('schedule', status);
  const canUnpublish = permissions.canPerformAction('unpublish', status);

  const handleReject = () => {
    if (!rejectComment.trim()) return;
    workflow.reject.mutate(rejectComment, {
      onSuccess: () => {
        setShowRejectDialog(false);
        setRejectComment('');
      },
    });
  };

  const handleSchedule = () => {
    if (!scheduleDate) return;
    workflow.schedule.mutate(
      { action_type: scheduleAction, scheduled_at: new Date(scheduleDate).toISOString() },
      {
        onSuccess: () => {
          setShowScheduleDialog(false);
          setScheduleDate('');
        },
      },
    );
  };

  return (
    <div className="space-y-4">
      {/* Current status */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">Status:</span>
        <Badge className={STATUS_COLORS[status]} variant="outline">
          {status}
        </Badge>
      </div>

      {/* Rejection comment */}
      {status === 'rejected' && checkerComment && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm">
          <p className="font-medium text-destructive">Rejection reason:</p>
          <p className="text-destructive/80 mt-1">{checkerComment}</p>
        </div>
      )}

      {/* Dirty warning */}
      {isDirty && (
        <div className="rounded-md bg-warning/10 p-3 text-sm text-warning-foreground">
          You have unsaved changes. Save before submitting for review.
        </div>
      )}

      {/* Maker-checker notice */}
      {status === 'pending' && maker && (
        <p className="text-xs text-muted-foreground">
          Submitted by: {maker.name} ({maker.email})
        </p>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2">
        {canSubmit && (
          <Button
            size="sm"
            onClick={() => workflow.submit.mutate()}
            disabled={workflow.isActioning || isDirty}
          >
            <Send className="h-4 w-4 mr-1" />
            Submit for Review
          </Button>
        )}

        {canApprove && (
          <Button
            size="sm"
            variant="default"
            className="bg-primary hover:bg-primary/90"
            onClick={() => workflow.approve.mutate()}
            disabled={workflow.isActioning}
          >
            <CheckCircle className="h-4 w-4 mr-1" />
            Approve
          </Button>
        )}

        {canReject && (
          <Button
            size="sm"
            variant="destructive"
            onClick={() => setShowRejectDialog(true)}
            disabled={workflow.isActioning}
          >
            <XCircle className="h-4 w-4 mr-1" />
            Reject
          </Button>
        )}

        {canPublish && (
          <Button
            size="sm"
            className="bg-primary hover:bg-primary/90"
            onClick={() => workflow.publish.mutate()}
            disabled={workflow.isActioning}
          >
            <Globe className="h-4 w-4 mr-1" />
            Publish
          </Button>
        )}

        {canSchedule && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setScheduleAction('publish');
              setShowScheduleDialog(true);
            }}
            disabled={workflow.isActioning}
          >
            <Calendar className="h-4 w-4 mr-1" />
            Schedule
          </Button>
        )}

        {canUnpublish && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => workflow.unpublish.mutate()}
            disabled={workflow.isActioning}
          >
            <GlobeLock className="h-4 w-4 mr-1" />
            Unpublish
          </Button>
        )}
      </div>

      {/* Reject dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Translation</DialogTitle>
            <DialogDescription>
              Provide a reason for rejection. The submitter will see this comment.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="rejectComment">Reason</Label>
            <Textarea
              id="rejectComment"
              value={rejectComment}
              onChange={(e) => setRejectComment(e.target.value)}
              placeholder="Explain what needs to be changed..."
              rows={4}
              required
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={!rejectComment.trim() || workflow.reject.isPending}
            >
              {workflow.reject.isPending ? 'Rejecting...' : 'Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Schedule dialog */}
      <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule Action</DialogTitle>
            <DialogDescription>Choose when to {scheduleAction} this content.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="scheduleDate">Date and Time</Label>
              <Input
                id="scheduleDate"
                type="datetime-local"
                value={scheduleDate}
                onChange={(e) => setScheduleDate(e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowScheduleDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSchedule}
              disabled={!scheduleDate || workflow.schedule.isPending}
            >
              {workflow.schedule.isPending ? 'Scheduling...' : 'Schedule'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
