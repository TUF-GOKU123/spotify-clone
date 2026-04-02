import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q');
  
  if (!query) {
    return NextResponse.json({ error: 'Query is required' }, { status: 400 });
  }

  try {
    const deezerUrl = `https://api.deezer.com/search?q=${encodeURIComponent(query)}&limit=15`;
    
    const res = await fetch(deezerUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; SpotifyClone/1.0)',
      },
    });

    if (!res.ok) {
      throw new Error(`Deezer returned ${res.status}`);
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch from Deezer. Please try again.' }, 
      { status: 500 }
    );
  }
}