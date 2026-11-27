import { useEffect, useRef, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { audioPlayer } from "./audio/player";
import { Header } from "./components/Header";
import { PlayerBar } from "./components/PlayerBar";
import { CatalogPage } from "./pages/CatalogPage";
import { HomePage } from "./pages/HomePage";
import { InstrumentDetailPage } from "./pages/InstrumentDetailPage";
import { InstrumentsPage } from "./pages/InstrumentsPage";
import type { SoundSample } from "./types";

export default function App() {
  const location = useLocation();
  const [search, setSearch] = useState("");

  const [playingSample, setPlayingSample] = useState<SoundSample | null>(null);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [playbackNotice, setPlaybackNotice] = useState<string | null>(null);
  const playlist = useRef<SoundSample[]>([]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname]);

  useEffect(() => {
    audioPlayer.setVolume(volume);
  }, [volume]);

  function stopPlayback() {
    audioPlayer.stop();
    playlist.current = [];
    setPlayingSample(null);
    setPaused(false);
    setProgress(0);
    setDuration(0);
    setPlaybackNotice(null);
  }

  async function startSample(sample: SoundSample) {
    if (playlist.current.length === 0) playlist.current = [sample];
    setPlaybackNotice(null);
    try {
      await audioPlayer.play(sample, {
        onProgress: (current, total) => {
          setProgress(current);
          if (total > 0) setDuration(total);
        },
        onDuration: (total) => setDuration(total),
        onEnded: () => {
          setPlayingSample(null);
          setPaused(false);
          setProgress(0);
          setDuration(0);
        },
        onError: (message) => {
          setPlaybackNotice(message);
          setPlayingSample(null);
          setPaused(false);
          setProgress(0);
          setDuration(0);
        },
      });
      setPlayingSample(sample);
      setPaused(false);
      setProgress(0);
      setDuration(sample.duration);
    } catch (caught) {
      if ((caught as DOMException)?.name === "AbortError") return;
      setPlaybackNotice("Preview tidak dapat diputar.");
      setPlayingSample(null);
    }
  }

  function toggleSample(sample: SoundSample) {
    if (playingSample?.id === sample.id) {
      if (paused) {
        audioPlayer.resume();
        setPaused(false);
      } else {
        audioPlayer.pause();
        setPaused(true);
      }
      return;
    }
    void startSample(sample);
  }

  function skip(step: number) {
    const list = playlist.current;
    if (list.length === 0) return;
    const index = list.findIndex((sample) => sample.id === playingSample?.id);
    const next = list[(index + step + list.length) % list.length];
    void startSample(next);
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (event.code === "Space" && playingSample) {
        event.preventDefault();
        toggleSample(playingSample);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div className="min-h-screen pb-28">
      <Header query={search} onQueryChange={setSearch} />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/instrumen" element={<InstrumentsPage />} />
        <Route path="/instrumen/:instrumentId" element={<InstrumentDetailPage />} />
        <Route
          path="/katalog"
          element={
            <CatalogPage
              search={search}
              onSearchChange={setSearch}
              playingSample={playingSample}
              paused={paused}
              progress={progress}
              duration={duration}
              onToggle={toggleSample}
              onPlaylist={(samples) => {
                playlist.current = samples;
              }}
              onStopPlayback={stopPlayback}
              onNotice={setPlaybackNotice}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <PlayerBar
        sample={playingSample}
        isPaused={paused}
        progress={progress}
        duration={duration}
        volume={volume}
        notice={playbackNotice}
        onTogglePlay={() => playingSample && toggleSample(playingSample)}
        onStop={stopPlayback}
        onSeek={(seconds) => audioPlayer.seek(seconds)}
        onNext={() => skip(1)}
        onPrev={() => skip(-1)}
        onVolumeChange={setVolume}
      />
    </div>
  );
}
