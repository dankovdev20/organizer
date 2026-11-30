'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaArrowLeft } from 'react-icons/fa6';
import { GoCheckCircleFill, GoCircle } from 'react-icons/go';
import { createQuickNote, updateQuickNote } from './data';
import { quickNoteInputSchema } from './schema';
import type { QuickNote } from '@/types/quicknote';

export default function NoteEditor({ note }: { note?: QuickNote }) {
  const router = useRouter();
  const [title, setTitle] = useState(note?.title ?? '');
  const [content, setContent] = useState(note?.content ?? '');
  const [done, setDone] = useState(note?.done ?? false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    if (content.trim() === '') {
      router.push('/notes');
      return;
    }

    const result = quickNoteInputSchema.safeParse({ title, content });

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? 'Something is wrong with this note.');
      return;
    }

    setIsSaving(true);
    try {
      if (!note) {
        const id = await createQuickNote(result.data);
        if (done) await updateQuickNote(id, { done });
        // Next.js 16 не размонтирует страницу при уходе, поэтому чистим форму сами
        setTitle('');
        setContent('');
        setDone(false);
      } else {
        await updateQuickNote(note.id, { ...result.data, done });
      }
      setError(null);
      router.push('/notes');
    } catch (err) {
      console.error(err);
      setError("Couldn't save the note. Your text is still here — try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col gap-4 px-4 pt-[calc(env(safe-area-inset-top)+16px)] pb-[calc(env(safe-area-inset-bottom)+16px)]">
      <header className="flex items-center justify-between gap-3 border-b pb-2  border-b-border">
        <button
          type="button"
          aria-label="Back to notes"
          onClick={() => void handleSave()}
          disabled={isSaving}
          className="flex size-11 items-center justify-center"
        >
          <FaArrowLeft aria-hidden size={20} />
        </button>

        <button
          type="button"
          aria-pressed={done}
          aria-label="Mark as done"
          onClick={() => setDone(!done)}
          className="flex size-11 items-center justify-center"
        >
          {done ? <GoCheckCircleFill aria-hidden size={22} /> : <GoCircle aria-hidden size={22} />}
        </button>
      </header>

      {error && (
        <p role="alert" className="text-sm">
          {error}
        </p>
      )}

      <form className="flex flex-1 flex-col gap-3" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="note-title" className="sr-only">
          Title
        </label>
        <input
          id="note-title"
          placeholder="Title"
          maxLength={100}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="font-bold text-2xl tracking-wide"
        />

        <label htmlFor="note-content" className="sr-only">
          Note
        </label>
        <textarea
          id="note-content"
          placeholder="Write your thought…"
          maxLength={5000}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="flex-1 resize-none text-lg"
        />
      </form>

      <button
        type="button"
        onClick={() => void handleSave()}
        disabled={isSaving || content.trim() === ''}
        className="fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+16px)] h-11 rounded-full bg-accent px-6 font-medium text-background disabled:opacity-40"
      >
        {isSaving ? 'Saving…' : 'Save'}
      </button>
    </div>
  );
}
