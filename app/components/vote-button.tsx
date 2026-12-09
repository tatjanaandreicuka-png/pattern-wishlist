'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth-context';

interface VoteButtonProps {
  requestId: string;
  requestUserId: string;
  voteCount: number;
  onVoteChange?: () => void;
}

export function VoteButton({ requestId, requestUserId, voteCount, onVoteChange }: VoteButtonProps) {
  const { session } = useAuth();
  const [hasVoted, setHasVoted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [displayCount, setDisplayCount] = useState(voteCount);

  useEffect(() => {
    if (session) {
      checkIfVoted();
    }
  }, [session, requestId]);

  async function checkIfVoted() {
    try {
      const { data } = await supabase
        .from('votes')
        .select('id')
        .eq('pattern_request_id', requestId)
        .eq('user_id', session?.user?.id)
        .single();

      setHasVoted(!!data);
    } catch (err) {
      setHasVoted(false);
    }
  }

  async function handleVoteToggle() {
    if (!session) return;

    if (session.user?.id === requestUserId) {
      return;
    }

    setLoading(true);

    try {
      if (hasVoted) {
        const { error } = await supabase
          .from('votes')
          .delete()
          .eq('pattern_request_id', requestId)
          .eq('user_id', session.user?.id);

        if (error) throw error;
        setHasVoted(false);
        setDisplayCount(displayCount - 1);
      } else {
        const { error } = await supabase
          .from('votes')
          .insert([
            {
              user_id: session.user?.id,
              pattern_request_id: requestId,
            },
          ]);

        if (error) throw error;
        setHasVoted(true);
        setDisplayCount(displayCount + 1);
      }

      onVoteChange?.();
    } catch (err) {
      console.error('Vote error:', err);
    } finally {
      setLoading(false);
    }
  }

  const isOwnRequest = session?.user?.id === requestUserId;

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        onClick={handleVoteToggle}
        disabled={!session || isOwnRequest || loading}
        className={`flex flex-col items-center gap-1 px-4 py-2 rounded font-medium transition ${
          isOwnRequest
            ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
            : hasVoted
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
        } ${loading ? 'opacity-50 cursor-not-allowed' : ''} ${
          !session ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : ''
        }`}
        title={
          isOwnRequest
            ? "You can't vote for your own requests"
            : !session
              ? 'Sign in to vote'
              : hasVoted
                ? 'Click to remove your vote'
                : 'Click to vote'
        }
      >
        <span className="text-lg">👍</span>
        {hasVoted && '✓'}
      </button>
      <div className="text-center">
        <div className="text-2xl font-bold text-blue-600">{displayCount}</div>
        <p className="text-xs text-gray-600">{displayCount === 1 ? 'vote' : 'votes'}</p>
      </div>
    </div>
  );
}
