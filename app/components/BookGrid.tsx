'use client';

import { useState, useEffect } from 'react';
import { Book } from '../types/book';

export default function BookGrid({ folderId, apiKey }: { folderId?: string; apiKey?: string }) {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchBooks() {
      try {
        setLoading(true);
        // Build URL with optional query params
        const params = new URLSearchParams();
        if (folderId) params.append('folderId', folderId);
        if (apiKey) params.append('apiKey', apiKey);

        const url = `/api/books${params.toString() ? '?' + params.toString() : ''}`;
        const response = await fetch(url);

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to fetch books');
        }
        const data = await response.json();
        setBooks(data.books);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    }

    fetchBooks();
  }, [folderId, apiKey]);

  const handleDownload = (book: Book) => {
    // Open the download link in a new tab
    window.open(book.bookFileUrl, '_blank');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-lg text-zinc-600 dark:text-zinc-400">
          Loading books...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-lg text-red-600 dark:text-red-400">
          Error: {error}
        </div>
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-lg text-zinc-600 dark:text-zinc-400">
          No books found in this folder
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {books.map((book) => (
        <div
          key={book.id}
          className="group cursor-pointer transition-transform hover:scale-105"
          onClick={() => handleDownload(book)}
        >
          <div className="aspect-[2/3] relative overflow-hidden rounded-lg bg-zinc-200 dark:bg-zinc-800 shadow-lg">
            <img
              src={book.coverUrl}
              alt={book.name}
              className="w-full h-full object-cover"
              loading="lazy"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                console.error('Image failed to load:', book.coverUrl);
                target.src = '/placeholder-book.svg';
              }}
              onLoad={() => {
                console.log('Image loaded successfully:', book.coverUrl);
              }}
            />
            <div className="absolute inset-0 bg-transparent group-hover:bg-black/20 transition-all flex items-center justify-center pointer-events-none">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                <svg
                  className="w-12 h-12 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
              </div>
            </div>
          </div>
          <h3 className="mt-2 text-sm font-medium text-zinc-900 dark:text-zinc-100 line-clamp-2">
            {book.name}
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            {book.bookFileName}
          </p>
        </div>
      ))}
    </div>
  );
}
