'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth-context';
import { Header } from './components/header';
import Link from 'next/link';

interface PatternRequest {
  id: string;
  user_id: string;
  title: string;
  description: string;
  created_at: string;
  vote_count: number;
}

export default function Home() {
  const { session } = useAuth();
  const [requests, setRequests] = useState<PatternRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRequests();
  }, []);

  async function fetchRequests() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('requests_with_vote_counts')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (err) {
      setError('Failed to load pattern requests');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-gray-900">
              Pattern Requests
            </h1>
            <p className="mt-2 text-lg text-gray-600">
              Request garment patterns you&apos;d like to see developed
            </p>
          </div>
          {session && (
            <Link
              href="/requests/new"
              className="inline-flex items-center rounded-md bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-700"
            >
              + New Request
            </Link>
          )}
        </div>

        {error && (
          <div className="rounded-md bg-red-50 p-4 mb-6">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading requests...</p>
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 bg-white p-12 text-center">
            <p className="text-gray-600">No pattern requests yet</p>
            {session && (
              <p className="mt-2 text-sm text-gray-500">
                Be the first to create one!
              </p>
            )}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-1 lg:grid-cols-2">
            {requests.map((request) => (
              <div key={request.id} className="rounded-lg bg-white p-6 shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {request.title}
                    </h3>
                    <p className="mt-2 text-gray-600">{request.description}</p>
                    <p className="mt-4 text-sm text-gray-500">
                      Created on {new Date(request.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="ml-4 text-center">
                    <div className="text-3xl font-bold text-blue-600">
                      {request.vote_count}
                    </div>
                    <p className="text-xs text-gray-600">
                      {request.vote_count === 1 ? 'vote' : 'votes'}
                    </p>
                  </div>
                </div>

                {session && (
                  <div className="mt-4 flex gap-2">
                    {session.user?.id === request.user_id && (
                      <>
                        <Link
                          href={`/requests/${request.id}/edit`}
                          className="flex-1 rounded bg-gray-200 px-3 py-2 text-center text-sm font-medium text-gray-800 hover:bg-gray-300"
                        >
                          Edit
                        </Link>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
