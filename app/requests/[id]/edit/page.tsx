import { Suspense } from 'react';
import { EditRequestClient } from './edit-client';

export default function EditRequestPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-100 flex items-center justify-center"><p>Loading...</p></div>}>
      <EditRequestClient />
    </Suspense>
  );
}
