'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import type { UUID } from '@/types/sync';
import NoteEditor from './note-editor';
import Link from 'next/link';

export default function EditNote({ id }: { id: string }) {
  const note = useLiveQuery(() => db.quickNotes.get(id as UUID), [id], null); // [id] зависимость useLiveQuery, за чем следить при следующем вызове

  if (note === null) return <p>Loading...</p>;

  if (note === undefined || note.deletedAt !== null) {
    return (
      <div>
        <p>Note not found.</p>
        <Link href="/notes">Back to notes</Link>
      </div>
    );
  }

  return <NoteEditor key={note.id} note={note} />;
}
