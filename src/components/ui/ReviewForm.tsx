'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import StarRating from './StarRating';
import { ThumbsUp, ThumbsDown, Loader2 } from 'lucide-react';

interface ReviewFormProps {
  sodaId: string;
  sodaName: string;
  onSuccess?: () => void;
}

export default function ReviewForm({ sodaId, sodaName, onSuccess }: ReviewFormProps) {
  const router = useRouter();
  const { isSignedIn } = useUser();

  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tasteRating, setTasteRating] = useState(0);
  const [valueRating, setValueRating] = useState(0);
  const [wouldBuyAgain, setWouldBuyAgain] = useState<boolean | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isSignedIn) {
      setError('Please sign in to submit a review.');
      return;
    }

    if (rating === 0) {
      setError('Please select a rating.');
      return;
    }

    if (content.length < 10) {
      setError('Review must be at least 10 characters.');
      return;
    }

    setIsSubmitting(true);

    try {
      // First sync the user
      await fetch('/api/users/sync', { method: 'POST' });

      // Then submit the review
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sodaId,
          rating,
          title: title || undefined,
          content,
          tasteRating: tasteRating || undefined,
          valueRating: valueRating || undefined,
          wouldBuyAgain,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit review');
      }

      // Reset form
      setRating(0);
      setTitle('');
      setContent('');
      setTasteRating(0);
      setValueRating(0);
      setWouldBuyAgain(null);

      if (onSuccess) {
        onSuccess();
      }

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit review');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isSignedIn) {
    return (
      <div className="bg-gray-50 rounded-xl p-6 text-center">
        <p className="text-gray-600 mb-4">Sign in to write a review for {sodaName}</p>
        <button
          onClick={() => router.push('/sign-in')}
          className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">
        Write a Review for {sodaName}
      </h3>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Overall Rating */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Overall Rating *
        </label>
        <StarRating
          rating={rating}
          size="lg"
          interactive
          onChange={setRating}
        />
      </div>

      {/* Title (Optional) */}
      <div className="mb-4">
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
          Review Title (Optional)
        </label>
        <input
          type="text"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Sum up your experience"
          maxLength={256}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
        />
      </div>

      {/* Content */}
      <div className="mb-6">
        <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
          Your Review *
        </label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Tell us about your experience with this drink..."
          rows={4}
          minLength={10}
          maxLength={5000}
          required
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent resize-none"
        />
        <p className="text-xs text-gray-500 mt-1">{content.length}/5000 characters</p>
      </div>

      {/* Sub-ratings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Taste Rating
          </label>
          <StarRating
            rating={tasteRating}
            size="md"
            interactive
            onChange={setTasteRating}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Value Rating
          </label>
          <StarRating
            rating={valueRating}
            size="md"
            interactive
            onChange={setValueRating}
          />
        </div>
      </div>

      {/* Would Buy Again */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Would you buy this again?
        </label>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setWouldBuyAgain(true)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
              wouldBuyAgain === true
                ? 'bg-green-50 border-green-500 text-green-700'
                : 'border-gray-300 text-gray-600 hover:bg-gray-50'
            }`}
          >
            <ThumbsUp className="h-4 w-4" />
            Yes
          </button>
          <button
            type="button"
            onClick={() => setWouldBuyAgain(false)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
              wouldBuyAgain === false
                ? 'bg-red-50 border-red-500 text-red-700'
                : 'border-gray-300 text-gray-600 hover:bg-gray-50'
            }`}
          >
            <ThumbsDown className="h-4 w-4" />
            No
          </button>
        </div>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isSubmitting || rating === 0}
        className="w-full py-3 bg-amber-600 text-white font-medium rounded-lg hover:bg-amber-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Submitting...
          </>
        ) : (
          'Submit Review'
        )}
      </button>
    </form>
  );
}
