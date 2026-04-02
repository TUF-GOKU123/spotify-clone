'use client';

import { useState, useRef, useEffect } from 'react';

interface Track {
  id: number;
  title: string;
  preview: string;
  artist: { name: string };
  album: { cover: string; title: string };
}

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeTab, setActiveTab] = useState<'home' | 'search' | 'library'>('home');
  const [likedSongs, setLikedSongs] = useState<Track[]>([]);

  const audioRef = useRef<HTMLAudioElement>(null);

  // Load liked songs from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('likedSongs');
    if (saved) setLikedSongs(JSON.parse(saved));
  }, []);

  // Save liked songs whenever it changes
  useEffect(() => {
    localStorage.setItem('likedSongs', JSON.stringify(likedSongs));
  }, [likedSongs]);

  // Load popular songs for Home
  useEffect(() => {
    if (activeTab === 'home') {
      loadPopularSongs();
    } else if (activeTab === 'library') {
      setResults(likedSongs);
    }
  }, [activeTab, likedSongs]);

  const loadPopularSongs = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `https://itunes.apple.com/search?term=bollywood+top+hits&media=music&limit=18&country=in`
      );
      const data = await res.json();

      const formatted = data.results.map((item: any) => ({
        id: item.trackId,
        title: item.trackName,
        preview: item.previewUrl || '',
        artist: { name: item.artistName },
        album: { 
          cover: item.artworkUrl100.replace('100x100', '300x300'),
          title: item.collectionName 
        }
      }));

      setResults(formatted);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setResults([]);

    try {
      const res = await fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&limit=15&country=in`
      );
      const data = await res.json();
      
      const formatted = data.results.map((item: any) => ({
        id: item.trackId,
        title: item.trackName,
        preview: item.previewUrl || '',
        artist: { name: item.artistName },
        album: { 
          cover: item.artworkUrl100.replace('100x100', '300x300'),
          title: item.collectionName 
        }
      }));

      setResults(formatted);
      setActiveTab('search');
    } catch (error) {
      alert('Search failed.');
    }
    setLoading(false);
  };

  const toggleLike = (track: Track) => {
    const isLiked = likedSongs.some(s => s.id === track.id);
    
    if (isLiked) {
      setLikedSongs(likedSongs.filter(s => s.id !== track.id));
    } else {
      setLikedSongs([...likedSongs, track]);
    }
  };

  const playTrack = (track: Track) => {
    if (!audioRef.current) return;

    if (currentTrack?.id === track.id) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
      return;
    }

    setCurrentTrack(track);
    audioRef.current.src = track.preview;
    audioRef.current.play().then(() => setIsPlaying(true)).catch(() => alert('Preview not available'));
  };

  const handleTimeUpdate = () => {
    if (audioRef.current && audioRef.current.duration) {
      setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
    }
  };

  const togglePlay = () => {
    if (!audioRef.current || !currentTrack) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  return (
    <div className="p-8 pb-32 min-h-screen">
      {/* Tabs */}
      <div className="flex gap-8 mb-8 border-b border-zinc-800 pb-4">
        <button onClick={() => setActiveTab('home')} className={`text-xl font-semibold pb-2 ${activeTab === 'home' ? 'text-white border-b-2 border-green-500' : 'text-gray-400'}`}>Home</button>
        <button onClick={() => setActiveTab('search')} className={`text-xl font-semibold pb-2 ${activeTab === 'search' ? 'text-white border-b-2 border-green-500' : 'text-gray-400'}`}>Search</button>
        <button onClick={() => setActiveTab('library')} className={`text-xl font-semibold pb-2 ${activeTab === 'library' ? 'text-white border-b-2 border-green-500' : 'text-gray-400'}`}>Your Library</button>
      </div>

      {/* Search Bar */}
      {activeTab === 'search' && (
        <form onSubmit={handleSearch} className="mb-10">
          <div className="bg-zinc-800 rounded-full px-6 py-3 flex items-center gap-3 max-w-2xl">
            <span className="text-gray-400">🔍</span>
            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="What do you want to play?" className="bg-transparent outline-none flex-1 text-sm placeholder-gray-400" />
            <button type="submit" className="bg-green-500 hover:bg-green-400 text-black px-8 py-2 rounded-full text-sm font-medium" disabled={loading}>
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </form>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div>
          <h2 className="text-3xl font-bold mb-8">
            {activeTab === 'home' ? 'Popular Right Now' : activeTab === 'library' ? 'Liked Songs' : `Results for "${query}"`}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {results.map((track) => {
              const isLiked = likedSongs.some(s => s.id === track.id);
              return (
                <div key={track.id} className="bg-zinc-900 rounded-xl overflow-hidden hover:bg-zinc-800 transition-all group cursor-pointer relative" onClick={() => playTrack(track)}>
                  <div className="relative">
                    <img src={track.album.cover} alt={track.title} className="w-full aspect-square object-cover" />
                    <button className="absolute bottom-4 right-4 bg-green-500 w-11 h-11 rounded-full flex items-center justify-center text-xl shadow-xl opacity-0 group-hover:opacity-100" onClick={(e) => { e.stopPropagation(); playTrack(track); }}>
                      {currentTrack?.id === track.id && isPlaying ? '❚❚' : '▶'}
                    </button>
                  </div>
                  <div className="p-4">
                    <p className="font-semibold line-clamp-1">{track.title}</p>
                    <p className="text-sm text-gray-400 line-clamp-1">{track.artist.name}</p>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); toggleLike(track); }}
                    className="absolute top-4 right-4 text-2xl transition"
                  >
                    {isLiked ? '❤️' : '♡'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Audio Element */}
      <audio ref={audioRef} onTimeUpdate={handleTimeUpdate} onEnded={() => { setIsPlaying(false); setProgress(0); }} />

      {/* Bottom Player */}
      {currentTrack && (
        <div className="fixed bottom-0 left-0 right-0 bg-zinc-950 border-t border-zinc-700 h-24 flex items-center px-6 z-50">
          <div className="flex items-center gap-4 w-80">
            <img src={currentTrack.album.cover} alt="" className="w-16 h-16 rounded-md object-cover" />
            <div className="min-w-0">
              <p className="font-medium text-white line-clamp-1">{currentTrack.title}</p>
              <p className="text-sm text-gray-400 line-clamp-1">{currentTrack.artist.name}</p>
            </div>
          </div>

          <div className="flex-1 flex flex-col items-center gap-2 px-8">
            <button onClick={togglePlay} className="text-4xl text-white hover:scale-110 transition">
              {isPlaying ? '❚❚' : '▶'}
            </button>
            <div className="w-full max-w-md bg-zinc-700 h-1 rounded-full overflow-hidden cursor-pointer relative group" onClick={(e) => {
              if (!audioRef.current) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const percent = (e.clientX - rect.left) / rect.width;
              audioRef.current.currentTime = percent * audioRef.current.duration;
            }}>
              <div className="bg-green-500 h-full rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="flex items-center gap-3 w-80 justify-end">
            <span className="text-gray-400 text-xl">🔊</span>
            <input type="range" min="0" max="1" step="0.01" defaultValue="0.7" onChange={(e) => { if (audioRef.current) audioRef.current.volume = parseFloat(e.target.value); }} className="w-28 accent-green-500 cursor-pointer" />
            <span className="text-xs text-gray-500">30s preview</span>
          </div>
        </div>
      )}
    </div>
  );
}