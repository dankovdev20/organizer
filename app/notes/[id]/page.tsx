import { Suspense } from 'react';
import EditNote from '@/features/quick-notes/edit-note';

async function EditNoteLoader({ params }: { params: PageProps<'/notes/[id]'>['params'] }) {
  const { id } = await params;
  return <EditNote id={id} />;
}

export default function EditNotePage({ params }: PageProps<'/notes/[id]'>) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <EditNoteLoader params={params} />
    </Suspense>
  );
}
