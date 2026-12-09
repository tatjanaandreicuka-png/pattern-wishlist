'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Header } from '@/app/components/header';
import Link from 'next/link';

interface Request {
  id: string;
  user_id: string;
  title: string;
  description: string;
}

export function EditRequestClient() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { session, loading } = useAuth();

  const [request, setRequest] = useState<Request | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [pageError, setPageError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    if (!loading) {
      fetchRequest();
    }
  }, [loading, id]);

  async function fetchRequest() {
    try {
      const { data, error } = await supabase
        .from('pattern_requests')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        setPageError('Request not found');
        return;
      }

      if (!session || data.user_id !== session.user?.id) {
        setPageError('You do not have permission to edit this request');
        return;
      }

      setRequest(data);
      setTitle(data.title);
      setDescription(data.description);
    } catch (err) {
      setPageError('Failed to load request');
      console.error(err);
    } finally {
      setPageLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    if (!description.trim()) {
      setError('Description is required');
      return;
    }

    if (title.length > 255) {
      setError('Title must be 255 characters or less');
      return;
    }

    setSubmitting(true);

    try {
      const { error } = await supabase
        .from('pattern_requests')
        .update({
          title: title.trim(),
          description: description.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) {
        setError(error.message);
      } else {
        router.push('/');
      }
    } catch (err) {
      setError('Failed to update request');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Are you sure you want to delete this request? This cannot be undone.')) {
      return;
    }

    setDeleting(true);

    try {
      const { error } = await supabase
        .from('pattern_requests')
        .delete()
        .eq('id', id);

      if (error) {
        setError(error.message);
        setDeleting(false);
      } else {
        router.push('/');
      }
    } catch (err) {
      setError('Failed to delete request');
      console.error(err);
      setDeleting(false);
    }
  }

  if (!loading && !session) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Header />
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="rounded-lg bg-white p-8 text-center">
            <p className="text-gray-600 mb-4">You must be logged in to edit requests</p>
            <Link href="/auth/login" className="text-blue-600 hover:text-blue-500">
              Log in →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (pageLoading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Header />
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="text-center">
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (pageError) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Header />
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="rounded-lg bg-white p-8 text-center">
            <p className="text-red-600 mb-4">{pageError}</p>
            <Link href="/" className="text-blue-600 hover:text-blue-500">
              Back to home →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />

      <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-lg bg-white p-8 shadow">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-6">
            Edit Request
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="rounded-md bg-red-50 p-4">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                Title
              </label>
              <input
                id="title"
                type="text"
                required
                maxLength={255}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-blue-500"
              />
              <p className="mt-1 text-xs text-gray-500">
                {title.length} / 255 characters
              </p>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <textarea
                id="description"
                required
                rows={6}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-blue-500"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {submitting ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
              <Link
                href="/"
                className="flex-1 rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 text-center"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
