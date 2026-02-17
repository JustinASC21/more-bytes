'use client';

import { useEffect, useState } from 'react';
import SearchDining from './components/SearchDining/SearchDining';
import SearchAllDining from './components/SearchAllDining/SearchAllDining';
import MapInput from './components/MapInput/MapInput';
import Auth from './components/Auth/Auth';
import Header from './components/Header/Header';
import { useAuth } from './contexts/AuthContext';

export default function Home() {
  const [data, setData] = useState(null);
  const { user, loading } = useAuth();

  useEffect(() => {
    fetch('/api/test/')
      .then((res) => res.json())
      .then(setData)
      .catch(console.error);
  }, []);

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  // Show auth page if not logged in
  if (!user) {
    return <Auth />;
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-[url(../public/bg_wood.jpg)]">
        <div className="flex min-h-screen flex-col md:flex-row">
          
          {/* LEFT COLUMN */}
          <div className="flex w-full md:w-1/2 flex-col items-center justify-center gap-6 p-6">
          
            <div className={`w-full max-w-md rounded-2xl bg-[#344E41] border border-double border-[#DEF8DB] p-8 shadow-xl`}>
              <SearchDining />
            </div>

            <div className={`w-full max-w-md rounded-2xl bg-[#344E41] border border-double border-[#DEF8DB] p-8 shadow-xl`}>
              <SearchAllDining />
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="flex w-full md:w-1/2 items-center justify-center p-6">
            <div className={`w-full h-full rounded-xl bg-[#344E41] border border-double border-[#DEF8DB] p-4 shadow-xl`}>
              <MapInput />
            </div>
          </div>

        </div>
      </main>
    </>
  );
}
