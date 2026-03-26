import { FileImage, Film, FileText, Trash2, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatFileSize, formatDate } from '@/utils/formatters';
import type { MediaResponse } from '@/types';

interface MediaCardProps {
  media: MediaResponse;
  viewMode: 'grid' | 'list';
  canDelete: boolean;
  onEdit: (media: MediaResponse) => void;
  onDelete: (id: string) => void;
}

function getMediaIcon(mimeType: string) {
  if (mimeType.startsWith('image/')) return <FileImage className="h-5 w-5" />;
  if (mimeType.startsWith('video/')) return <Film className="h-5 w-5" />;
  return <FileText className="h-5 w-5" />;
}

function getThumbnailUrl(media: MediaResponse): string | null {
  const thumb = media.variants.find((v) => v.size === 'thumbnail');
  return thumb?.url ?? (media.mime_type.startsWith('image/') ? media.url : null);
}

export function MediaCard({ media, viewMode, canDelete, onEdit, onDelete }: MediaCardProps) {
  const thumbnail = getThumbnailUrl(media);

  if (viewMode === 'list') {
    return (
      <div className="flex items-center gap-4 rounded-md border p-3 hover:bg-muted/50 transition-colors">
        <div className="h-12 w-12 rounded bg-muted flex items-center justify-center shrink-0 overflow-hidden">
          {thumbnail ? (
            <img
              src={thumbnail}
              alt={media.alt_text}
              className="h-full w-full object-cover"
            />
          ) : (
            getMediaIcon(media.mime_type)
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{media.original_filename}</p>
          <p className="text-xs text-muted-foreground">
            {media.mime_type} - {formatFileSize(media.file_size)} - {formatDate(media.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => onEdit(media)} aria-label="Edit alt text">
            <Pencil className="h-4 w-4" />
          </Button>
          {canDelete && (
            <Button variant="ghost" size="icon" onClick={() => onDelete(media.id)} aria-label="Delete media">
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <Card className="overflow-hidden group hover:shadow-md transition-shadow">
      <div className="aspect-video bg-muted flex items-center justify-center overflow-hidden relative">
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={media.alt_text}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="text-muted-foreground">
            {getMediaIcon(media.mime_type)}
          </div>
        )}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
          <div className="flex gap-1">
            <Button size="icon" variant="secondary" className="h-8 w-8" onClick={() => onEdit(media)} aria-label="Edit">
              <Pencil className="h-3 w-3" />
            </Button>
            {canDelete && (
              <Button size="icon" variant="destructive" className="h-8 w-8" onClick={() => onDelete(media.id)} aria-label="Delete">
                <Trash2 className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>
      </div>
      <CardContent className="p-3">
        <p className="text-sm font-medium truncate">{media.original_filename}</p>
        <p className="text-xs text-muted-foreground">
          {formatFileSize(media.file_size)}
        </p>
      </CardContent>
    </Card>
  );
}
