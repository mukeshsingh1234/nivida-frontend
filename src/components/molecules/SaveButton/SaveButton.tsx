import { Bookmark, BookmarkCheck } from 'lucide-react';

import { Button } from '@/components/atoms/Button';

export interface SaveButtonProps {
  /** The tender's title, so a screen reader knows what is saved. */
  title: string;
  saved: boolean;
  onSave: (saved: boolean) => void;
}

/** Puts a tender in Saved or takes it out (design-system.md, SaveButton). */
export function SaveButton({ title, saved, onSave }: SaveButtonProps) {
  return (
    <Button
      variant="ghost"
      size="sm"
      icon={saved ? BookmarkCheck : Bookmark}
      onClick={() => onSave(!saved)}
    >
      {saved ? 'Remove from saved' : 'Save tender'}
      <span className="sr-only">: {title}</span>
    </Button>
  );
}
