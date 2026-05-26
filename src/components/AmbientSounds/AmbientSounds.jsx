import React, { useEffect, useRef, useState } from 'react';

// Free sound URLs – these are publicly available and can be used without attribution.
const SOUND_OPTIONS = [
  {
    name: 'White Noise',
    url: 'https://cdn.pixabay.com/audio/2022/03/31/audio_348e2b919f.mp3', // generic white noise
  },
  {
    name: 'Rain',
    url: 'https://cdn.pixabay.com/audio/2022/03/31/audio_5b6e762437.mp3',
  },
  {
    name: 'Coffee Shop',
    url: 'https://cdn.pixabay.com/audio/2022/10/14/audio_2d89628f03.mp3',
  },
  {
    name: 'Forest',
    url: 'https://cdn.pixabay.com/audio/2022/10/09/audio_6a92890c8b.mp3',
  },
  {
    name: 'Lo‑fi Beats',
    url: 'https://cdn.pixabay.com/audio/2022/08/04/audio_4d5111c98f.mp3',
  },
];

/**
 * AmbientSounds – a small widget that lets the user select a looping background track.
 *
 * Features:
 *  • Dropdown to choose a sound.
 *  • Play / pause button.
 *  • Volume slider (0‑100 %). Volume is persisted in localStorage under "ambientVolume".
 *  • Current track name display.
 *  • Play‑time indicator (mm:ss / mm:ss).
 *  • Audio element loops automatically.
 */
const AmbientSounds = () => {
  const audioRef = useRef(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(() => {
    const stored = localStorage.getItem('ambientVolume');
    return stored !== null ? Number(stored) : 50; // default 50 %
  });
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Update audio source & reset when selection changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = SOUND_OPTIONS[selectedIdx].url;
    audio.load();
    setCurrentTime(0);
    setDuration(0);
    if (isPlaying) {
      // Autoplay after changing track
      audio.play().catch(() => {});
    }
  }, [selectedIdx]);

  // Apply stored volume and keep it in sync with the audio element
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = volume / 100;
    }
    localStorage.setItem('ambientVolume', volume);
  }, [volume]);

  // Attach time update listener
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };
    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
    };
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.loop = true;
    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
    };
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(() => {});
    }
    setIsPlaying(!isPlaying);
  };

  const formatTime = (sec) => {
    const minutes = Math.floor(sec / 60);
    const seconds = Math.floor(sec % 60)
      .toString()
      .padStart(2, '0');
    return `${minutes}:${seconds}`;
  };

  return (
    <div className="p-4 bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm space-y-4">
      <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Ambient Sounds</h2>

      <div className="flex items-center space-x-3">
        <select
          value={selectedIdx}
          onChange={(e) => setSelectedIdx(Number(e.target.value))}
          className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-600 rounded"
        >
          {SOUND_OPTIONS.map((opt, idx) => (
            <option key={opt.name} value={idx}>
              {opt.name}
            </option>
          ))}
        </select>
        <button
          onClick={togglePlay}
          className="p-2 bg-primary-500 hover:bg-primary-600 text-white rounded-full transition"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="6" y="4" width="4" height="16" />
              <rect x="14" y="4" width="4" height="16" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          )}
        </button>
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{SOUND_OPTIONS[selectedIdx].name}</span>
      </div>

      <div className="flex items-center space-x-2">
        <label htmlFor="volume" className="text-sm text-slate-600 dark:text-slate-300 w-12">
          Volume
        </label>
        <input
          id="volume"
          type="range"
          min="0"
          max="100"
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          className="flex-1"
        />
        <span className="text-sm w-10 text-right text-slate-600 dark:text-slate-300">{volume}%</span>
      </div>

      <div className="text-xs text-slate-500 dark:text-slate-400">
        {duration > 0 ? `${formatTime(currentTime)} / ${formatTime(duration)}` : 'Loading…'}
      </div>

      {/* Hidden audio element – it handles playback, looping and volume */}
      <audio ref={audioRef} />
    </div>
  );
};

export default AmbientSounds;
