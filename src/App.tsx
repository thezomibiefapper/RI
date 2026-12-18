import { useEffect, useRef, useState } from 'react';
import { ChapterModal } from './components/ChapterModal';
import { ChronicleDrawer } from './components/ChronicleDrawer';
import { BarkToast, DialogueBox } from './components/DialogueBox';
import { GameHud } from './components/GameHud';
import {
  ControlsModal,
  GameOverOverlay,
  PauseOverlay,
  TitleOverlay,
  VictoryOverlay,
} from './components/Overlays';
import { GameEngine } from './game/engine';
import type { HudSnapshot } from './game/types';

export function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [showControls, setShowControls] = useState(false);
  const [showChapters, setShowChapters] = useState(false);
  const [showChronicle, setShowChronicle] = useState(false);
  const pausedByModalRef = useRef(false);

  const pauseIfActive = () => {
    const mode = hud?.mode;
    if (mode === 'playing' || mode === 'river') {
      engineRef.current?.togglePause();
      pausedByModalRef.current = true;
    }
  };

  const resumeIfPausedByModal = () => {
    if (pausedByModalRef.current) {
      pausedByModalRef.current = false;
      if (hud?.mode === 'paused') {
        engineRef.current?.togglePause();
      }
    }
  };

  const openControls = () => {
    pauseIfActive();
    setShowControls(true);
  };

  const closeControls = () => {
    setShowControls(false);
    resumeIfPausedByModal();
  };

  const openChapters = () => {
    pauseIfActive();
    setShowChapters(true);
  };

  const closeChapters = () => {
    setShowChapters(false);
    resumeIfPausedByModal();
  };

  const openChronicle = () => {
    pauseIfActive();
    setShowChronicle(true);
  };

  const closeChronicle = () => {
    setShowChronicle(false);
    resumeIfPausedByModal();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new GameEngine(canvas, setHud);
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // Quick hotkey [C] for Chronicle & Quotes Codex, [M] for all 2,063 Chapters
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyC' && !showChapters && !showControls) {
        if (showChronicle) closeChronicle();
        else openChronicle();
      } else if (e.code === 'KeyM' && !showChronicle && !showControls) {
        if (showChapters) closeChapters();
        else openChapters();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const engine = engineRef.current;
  const anyModalOpen = showControls || showChapters || showChronicle;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0b0507]">
      <canvas ref={canvasRef} className="block h-full w-full" />

      {hud?.mode === 'title' && (
        <TitleOverlay
          onStart={() => engine?.startChapter(hud.unlockedChapter > 1 ? hud.unlockedChapter : 1)}
          onOpenChapters={openChapters}
          onBossDuel={() => engine?.jumpToBoss()}
          onOpenChronicle={openChronicle}
          onOpenControls={openControls}
          unlockedChapter={hud.unlockedChapter}
          clearedCount={hud.clearedCount}
          totalChapters={hud.totalChapters}
          speechAvailable={hud.speechAvailable}
        />
      )}

      {hud && (hud.mode === 'playing' || hud.mode === 'river' || hud.mode === 'cutscene') && (
        <GameHud
          hud={hud}
          onTogglePause={() => engine?.togglePause()}
          onToggleVoice={() => engine?.toggleMuteVoice()}
          onToggleSfx={() => engine?.toggleMuteSfx()}
          onToggleControls={() => (showControls ? closeControls() : openControls())}
          onOpenChapters={openChapters}
          onOpenChronicle={openChronicle}
          onSkill={(s) => engine?.triggerSkill(s)}
          onInteract={() => engine?.interact()}
          onMiniGameAction={() => engine?.miniGameAction()}
          onCloseMiniGame={() => engine?.closeMiniGame()}
          onVirtualInput={(k, p) => engine?.setVirtualInput(k, p)}
        />
      )}

      {hud && (hud.mode === 'playing' || hud.mode === 'river') && hud.bark && (
        <BarkToast
          bark={hud.bark}
          queueCount={hud.storyQueueCount}
          isSpeaking={hud.isSpeaking}
          mutedVoice={hud.mutedVoice}
          lowerBand={Boolean(hud.boss || hud.river || hud.sectionBanner)}
          onAdvance={() => engine?.advanceBark()}
        />
      )}

      {hud?.mode === 'cutscene' && hud.cutscene && (
        <DialogueBox
          cutscene={hud.cutscene}
          isSpeaking={hud.isSpeaking}
          mutedVoice={hud.mutedVoice}
          autoAdvance={hud.autoAdvance}
          onAdvance={() => engine?.advanceDialogue()}
          onSkip={() => engine?.skipCutscene()}
          onReplayLine={() => engine?.replayCurrentLine()}
          onToggleAuto={() => engine?.toggleAutoAdvance()}
          onCicadaHold={(active) => engine?.setCicadaHold(active)}
        />
      )}

      {hud?.mode === 'paused' && !anyModalOpen && (
        <PauseOverlay
          hud={hud}
          onResume={() => engine?.togglePause()}
          onCheckpoint={() => engine?.restartFromCheckpoint()}
          onRestart={() => engine?.startChapter(hud.chapter)}
          onOpenChapters={openChapters}
          onTitle={() => engine?.returnToTitle()}
          onToggleVoice={() => engine?.toggleMuteVoice()}
          onToggleSfx={() => engine?.toggleMuteSfx()}
        />
      )}

      {hud?.mode === 'gameover' && (
        <GameOverOverlay
          checkpointLabel={hud.checkpointLabel}
          onRetry={() => engine?.restartFromCheckpoint()}
          onRestart={() => engine?.startChapter(hud.chapter)}
          onTitle={() => engine?.returnToTitle()}
        />
      )}

      {hud?.mode === 'victory' && (
        <VictoryOverlay
          hud={hud}
          onNextChapter={() => engine?.nextChapter()}
          onReplay={() => engine?.startChapter(hud.chapter)}
          onOpenChapters={openChapters}
          onReplayClimax={() => engine?.replayClimax()}
          onTitle={() => engine?.returnToTitle()}
        />
      )}

      {hud && showChapters && (
        <ChapterModal
          currentChapter={hud.chapter}
          unlockedChapter={hud.unlockedChapter}
          records={engine?.getChapterRecords() ?? {}}
          onSelectChapter={(n) => {
            setShowChapters(false);
            pausedByModalRef.current = false;
            engine?.startChapter(n);
          }}
          onJumpBoss={(n) => {
            setShowChapters(false);
            pausedByModalRef.current = false;
            engine?.jumpToBoss(n);
          }}
          onClose={closeChapters}
        />
      )}

      {hud && showChronicle && (
        <ChronicleDrawer
          chapter={hud.chapter}
          entries={hud.chronicle}
          onSpeak={(sp, txt) => engine?.speakCustomQuote(sp, txt)}
          onClose={closeChronicle}
        />
      )}

      {showControls && <ControlsModal onClose={closeControls} />}
    </div>
  );
}

export default App;
