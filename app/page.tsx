import BookGrid from './components/BookGrid';

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 font-sans dark:bg-zinc-900">
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50 mb-4">
            My Book Collection
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-6">
            Browse and download books from Google Drive
          </p>
        </div>

        <BookGrid />
      </main>
    </div>
  );
}
