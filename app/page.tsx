'use client';

import SearchPage from './search';

export default function Home() {
  return (
    <div className="min-h-screen bg-black text-white flex">
      {/* Left Sidebar */}
      <div className="w-72 bg-zinc-950 border-r border-zinc-800 h-screen p-6 flex-shrink-0 flex flex-col">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-black font-bold text-2xl">S</div>
          <h1 className="text-3xl font-bold tracking-tighter">Spotify</h1>
        </div>

        <nav className="space-y-6">
          <div className="flex items-center gap-4 text-lg font-medium text-white hover:text-green-500 cursor-pointer transition">
            🏠 <span>Home</span>
          </div>
          <div className="flex items-center gap-4 text-lg font-medium text-green-500 cursor-pointer">
            🔍 <span>Search</span>
          </div>
          <div className="flex items-center gap-4 text-lg font-medium text-white hover:text-green-500 cursor-pointer transition">
            📚 <span>Your Library</span>
          </div>
        </nav>

        <div className="mt-auto pt-8">
          <div className="bg-zinc-900 rounded-lg p-4 text-sm">
            <p className="font-medium mb-2">Create your own playlists</p>
            <p className="text-gray-400 text-xs">It's easy, we'll help you</p>
            <button className="mt-4 bg-white text-black px-6 py-2 rounded-full text-sm font-medium hover:scale-105 transition">
              Create Playlist
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Header */}
        <header className="bg-zinc-900/80 backdrop-blur-md border-b border-zinc-800 px-8 py-4 flex items-center justify-between sticky top-0 z-50">
          <div className="flex items-center gap-6">
            <div className="flex gap-2">
              <button className="w-8 h-8 bg-black/70 rounded-full flex items-center justify-center hover:bg-black transition">←</button>
              <button className="w-8 h-8 bg-black/70 rounded-full flex items-center justify-center hover:bg-black transition">→</button>
            </div>
          </div>
          
          <div className="text-sm text-gray-400">Made by you with ❤️</div>
        </header>

        {/* Search + Player Area */}
        <main className="flex-1 overflow-auto">
          <SearchPage />
        </main>
      </div>
    </div>
  );
}