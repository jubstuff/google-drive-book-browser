import { google } from 'googleapis';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const fileId = searchParams.get('fileId');
    const apiKey = searchParams.get('apiKey') || process.env.GOOGLE_DRIVE_API_KEY;

    if (!fileId) {
      return NextResponse.json({ error: 'File ID is required' }, { status: 400 });
    }

    if (!apiKey) {
      return NextResponse.json({ error: 'API Key is required' }, { status: 400 });
    }

    // Initialize the Google Drive API with API key
    const drive = google.drive({
      version: 'v3',
      auth: apiKey
    });

    // Get the file
    const response = await drive.files.get(
      {
        fileId: fileId,
        alt: 'media',
      },
      { responseType: 'arraybuffer' }
    );

    // Determine content type based on file extension or default to jpeg
    const contentType = response.headers['content-type'] || 'image/jpeg';

    // Convert ArrayBuffer to Buffer for Next.js
    const buffer = Buffer.from(response.data as ArrayBuffer);

    // Return the image with proper headers
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Length': buffer.length.toString(),
        'Cache-Control': 'public, max-age=86400', // Cache for 24 hours
      },
    });
  } catch (error) {
    console.error('Error fetching image:', error);
    return NextResponse.json(
      { error: 'Failed to fetch image from Google Drive' },
      { status: 500 }
    );
  }
}
