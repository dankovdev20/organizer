'use client';

import { DropdownMenu } from 'radix-ui';
import { FaEllipsisVertical } from 'react-icons/fa6';
import Link from 'next/link';
import { useLiveQuery } from 'dexie-react-hooks';
import { GoCheckCircleFill, GoCircle } from 'react-icons/go';
import { db } from '@/lib/db';
import { softDeleteQuickNote, toggleQuickNote } from './data';

export default function NoteList() {
  const notes = useLiveQuery(() =>
    db.quickNotes
      .orderBy('createdAt')
      .reverse()
      .filter((n) => n.deletedAt === null)
      .toArray(),
  );

  if (notes === undefined) return <p>Loading…</p>;
  if (notes.length === 0) return <p>No notes yet.</p>;

  return (
    <ul className="grid grid-cols-2 gap-2">
      {notes.map((note) => (
        <li
          key={note.id}
          className="relative flex aspect-square flex-col overflow-hidden rounded-xl border border-border border-t-primary/30 bg-surface"
        >
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                type="button"
                aria-label="Note actions"
                className="absolute top-1 right-1 flex size-11 items-center justify-center"
              >
                <FaEllipsisVertical aria-hidden />
              </button>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
              <DropdownMenu.Content align="end" className="bg-surface p-2">
                <DropdownMenu.Item onSelect={() => toggleQuickNote(note.id, !note.done)}>
                  {note.done ? 'Mark as not done' : 'Mark as done'}
                </DropdownMenu.Item>
                <DropdownMenu.Item onSelect={() => softDeleteQuickNote(note.id)}>
                  Delete
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>

          <Link href={`/notes/${note.id}`} className="flex min-h-0 flex-1 flex-col p-3 pr-11">
            <span className={`block truncate text-lg font-bold ${note.done ? 'line-through' : ''}`}>
              {note.title ?? note.content}
            </span>
            {note.title !== null && (
              <span className={`mt-1 block ${note.done ? 'text-muted' : ''}`}>{note.content}</span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
