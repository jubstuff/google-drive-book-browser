import { google } from 'googleapis';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    // Use query params if provided, otherwise fall back to environment variables
    const folderId = searchParams.get('folderId') || process.env.GOOGLE_DRIVE_FOLDER_ID;
    const apiKey = searchParams.get('apiKey') || process.env.GOOGLE_DRIVE_API_KEY;

    if (!folderId) {
      return NextResponse.json(
        { error: 'Folder ID is required. Provide it in the query params or set GOOGLE_DRIVE_FOLDER_ID in .env.local' },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API Key is required. Provide it in the query params or set GOOGLE_DRIVE_API_KEY in .env.local' },
        { status: 400 }
      );
    }

    // Initialize the Google Drive API with API key (for public folders)
    const drive = google.drive({
      version: 'v3',
      auth: apiKey
    });

    // Get all folders (books) in the parent folder
    const foldersResponse = await drive.files.list({
      q: `'${folderId}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`,
      fields: 'files(id, name)',
      supportsAllDrives: true,
      includeItemsFromAllDrives: true,
    });

    const folders = foldersResponse.data.files || [];

    const books = await Promise.all(
      folders.map(async (folder) => {
        // Get files in each book folder
        const filesResponse = await drive.files.list({
          q: `'${folder.id}' in parents and trashed=false`,
          fields: 'files(id, name, mimeType, webContentLink)',
          supportsAllDrives: true,
          includeItemsFromAllDrives: true,
        });

        const files = filesResponse.data.files || [];

        // Find cover image
        const coverFile = files.find(
          (file) => file.name?.toLowerCase() === 'cover.jpg' ||
                    file.name?.toLowerCase() === 'cover.jpeg' ||
                    file.name?.toLowerCase() === 'cover.png'
        );

        // Find book file (PDF or EPUB)
        const bookFile = files.find(
          (file) => file.name?.toLowerCase().endsWith('.pdf') ||
                    file.name?.toLowerCase().endsWith('.epub')
        );

        if (!bookFile) {
          return null;
        }

        // Use our proxy endpoint for cover images to handle authentication
        const coverUrl = coverFile
          ? `/api/image?fileId=${coverFile.id}`
          : '/placeholder-book.svg';

        return {
          id: folder.id || '',
          name: folder.name || '',
          coverUrl,
          bookFileUrl: `https://drive.google.com/uc?export=download&id=${bookFile.id}`,
          bookFileName: bookFile.name || '',
        };
      })
    );

    // Filter out null values (folders without book files)
    const validBooks = books.filter((book) => book !== null);

    return NextResponse.json({ books: validBooks });
  } catch (error) {
    console.error('Error fetching books:', error);
    return NextResponse.json(
      { error: 'Failed to fetch books from Google Drive' },
      { status: 500 }
    );
  }
}
