/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Trophy, 
  Zap, 
  Check, 
  Plus, 
  Play, 
  Pause, 
  Eraser, 
  Pencil, 
  Undo2, 
  Redo2, 
  Trash2 
} from 'lucide-react';
import { motion } from 'motion/react';

// --- Types ---

interface GridCell {
  isBlocked: boolean;
  isBlingo: boolean;
}

interface Player {
  id: string;
  name: string;
  baseScore: number;
  currentBling: number | null;
  isVerified: boolean;
}

// --- Drawing Board Component ---

const DrawingBoard = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const getCtx = () => canvasRef.current?.getContext('2d');

  const saveState = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL();
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      return [...newHistory, dataUrl];
    });
    setHistoryIndex(prev => prev + 1);
  }, [historyIndex]);

  useEffect(() => {
    if (history.length === 0) {
      setTimeout(() => saveState(), 50);
    }
  }, []);

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const ctx = getCtx();
    const { x, y } = getCoordinates(e);
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const ctx = getCtx();
    const { x, y } = getCoordinates(e);
    if (ctx) {
      ctx.lineWidth = tool === 'pen' ? 4 : 35;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = tool === 'pen' ? '#0E38B1' : '#FFFFFF';
      ctx.globalCompositeOperation = tool === 'pen' ? 'source-over' : 'destination-out';
      
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  const stopDrawing = () => {
    if (isDrawing) {
      setIsDrawing(false);
      saveState();
    }
  };

  const undo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      const img = new Image();
      img.src = history[newIndex];
      img.onload = () => {
        const ctx = getCtx();
        if (ctx && canvasRef.current) {
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          ctx.globalCompositeOperation = 'source-over';
          ctx.drawImage(img, 0, 0);
        }
      };
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      const img = new Image();
      img.src = history[newIndex];
      img.onload = () => {
        const ctx = getCtx();
        if (ctx && canvasRef.current) {
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          ctx.globalCompositeOperation = 'source-over';
          ctx.drawImage(img, 0, 0);
        }
      };
    }
  };

  const reset = () => {
    const canvas = canvasRef.current;
    const ctx = getCtx();
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setHistory([]);
      setHistoryIndex(-1);
      setTimeout(() => saveState(), 10);
    }
  };

  return (
    <div className="flex flex-col items-center gap-2 flex-shrink-0">
      <div className="flex gap-2 mb-2 scale-90">
        <button 
          onClick={() => setTool('pen')}
          className={`px-4 py-1.5 rounded-full font-bold transition-all ${tool === 'pen' ? 'bg-bling-blue text-white shadow-lg' : 'bg-white text-bling-blue border-2 border-bling-blue'}`}
        >
          <Pencil className="w-4 h-4 inline-block mr-2" /> PEN
        </button>
        <button 
          onClick={() => setTool('eraser')}
          className={`px-4 py-1.5 rounded-full font-bold transition-all ${tool === 'eraser' ? 'bg-bling-blue text-white shadow-lg' : 'bg-white text-bling-blue border-2 border-bling-blue'}`}
        >
          <Eraser className="w-4 h-4 inline-block mr-2" /> ERASER
        </button>
        <div className="w-[1px] bg-bling-blue/20 mx-2" />
        <button onClick={undo} className="p-2 bg-white text-bling-blue rounded-full border-2 border-bling-blue hover:bg-bling-pink/20"><Undo2 className="w-4 h-4" /></button>
        <button onClick={redo} className="p-2 bg-white text-bling-blue rounded-full border-2 border-bling-blue hover:bg-bling-pink/20"><Redo2 className="w-4 h-4" /></button>
        <button onClick={reset} className="p-2 bg-white text-bling-blue rounded-full border-2 border-bling-blue hover:bg-bling-pink/20"><Trash2 className="w-4 h-4" /></button>
      </div>

      <div className="relative bg-white border-4 border-bling-pink rounded-3xl shadow-2xl overflow-hidden">
        <canvas
          ref={canvasRef}
          width={800}
          height={240}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseOut={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="cursor-crosshair w-full max-w-[85vw]"
        />
      </div>
    </div>
  );
};

// --- Main App Component ---

export default function App() {
  const [time, setTime] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState({ left: false, right: false });
  const [players, setPlayers] = useState<Player[]>([
    { id: '1', name: 'Player 1', baseScore: 0, currentBling: null, isVerified: false },
    { id: '2', name: 'Player 2', baseScore: 0, currentBling: null, isVerified: false },
  ]);
  
  const [gridCells, setGridCells] = useState<GridCell[]>(new Array(26).fill(null).map(() => ({ isBlocked: false, isBlingo: false })));
  const [activeGridTool, setActiveGridTool] = useState<'block' | 'unblock' | 'blingo'>('block');

  // Timer Effect
  useEffect(() => {
    let interval: any;
    if (isTimerRunning) {
      interval = setInterval(() => setTime(prev => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const toggleSidebar = (dir: 'left' | 'right') => {
    setSidebarOpen(prev => ({ ...prev, [dir]: !prev[dir] }));
  };

  const handleBling = (id: string) => {
    setPlayers(prev => prev.map(p => {
      if (p.id === id && p.currentBling === null) {
        return { ...p, currentBling: time };
      }
      return p;
    }));
  };

  const verifyBling = (id: string, correct: boolean) => {
    setPlayers(prev => prev.map(p => {
      if (p.id === id) {
        return { ...p, isVerified: correct, currentBling: correct ? p.currentBling : null };
      }
      return p;
    }));
  };

  const updateGridCell = (index: number) => {
    setGridCells(prev => {
      const next = [...prev];
      if (activeGridTool === 'block') {
        next[index] = { ...next[index], isBlocked: true };
      } else if (activeGridTool === 'unblock') {
        next[index] = { ...next[index], isBlocked: false };
      } else if (activeGridTool === 'blingo') {
        next[index] = { ...next[index], isBlingo: !next[index].isBlingo };
      }
      return next;
    });
  };

  const changeRound = (delta: number) => {
    const confirmed = window.confirm("Selesaikan round ini?");
    if (!confirmed) return;

    setPlayers(prev => {
      const verifiedInOrder = [...prev]
        .filter(pl => pl.isVerified && pl.currentBling !== null)
        .sort((a, b) => (a.currentBling || 0) - (b.currentBling || 0));

      return prev.map(p => {
        const rank = verifiedInOrder.findIndex(pl => pl.id === p.id);
        let roundBonus = 0;
        if (rank === 0) roundBonus = 3;
        else if (rank === 1) roundBonus = 2;
        else if (rank >= 2) roundBonus = 1;

        return {
          ...p,
          baseScore: p.baseScore + roundBonus,
          currentBling: null,
          isVerified: false
        };
      });
    });

    setTime(0);
    setIsTimerRunning(false);
  };

  return (
    <div className="flex flex-col h-screen relative bg-bling-blue text-white overflow-hidden p-0 m-0">
      
      {/* Timer Header */}
      <header className="flex flex-col items-center py-4 z-10 flex-shrink-0">
        <h1 className="font-display text-8xl text-white tracking-widest drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]">
          {formatTime(time)}
        </h1>
      </header>

      {/* Workspace */}
      <main className="flex-1 flex flex-col items-center justify-center gap-4 px-4 overflow-hidden -mt-6">
        
        {/* Background Title */}
        <div className="absolute top-10 left-10 pointer-events-none">
          <h1 className="font-display text-6xl text-white/5 uppercase italic">BlingO</h1>
        </div>

        {/* Drawing Board */}
        <DrawingBoard />

        {/* Grid Area */}
        <div className="w-full max-w-5xl flex flex-col items-center gap-2 flex-shrink-0">
          {/* Grid Rows */}
          <div className="grid grid-cols-13 gap-1.5 w-full">
            {gridCells.slice(0, 13).map((cell, i) => (
              <NumberCircle key={i} num={i} cell={cell} onClick={() => updateGridCell(i)} />
            ))}
          </div>
          <div className="grid grid-cols-13 gap-1.5 w-full">
            {gridCells.slice(13, 26).map((cell, i) => (
              <NumberCircle key={i + 13} num={i + 13} cell={cell} onClick={() => updateGridCell(i + 13)} />
            ))}
          </div>

          {/* Grid Controls */}
          <div className="flex gap-4 mt-3">
            <button 
              onClick={() => setActiveGridTool('block')}
              className={`px-10 py-2.5 rounded-2xl font-display text-xl transition-all border-2 ${activeGridTool === 'block' ? 'bg-white text-bling-blue shadow-[0_0_20px_white] scale-105' : 'bg-transparent text-white border-white/40'}`}
            >
              BLOCK
            </button>
            <button 
              onClick={() => setActiveGridTool('unblock')}
              className={`px-10 py-2.5 rounded-2xl font-display text-xl transition-all border-2 ${activeGridTool === 'unblock' ? 'bg-white text-bling-blue shadow-[0_0_20px_white] scale-105' : 'bg-transparent text-white border-white/40'}`}
            >
              UNBLOCK
            </button>
            <button 
              onClick={() => setActiveGridTool('blingo')}
              className={`px-10 py-2.5 rounded-2xl font-display text-xl transition-all border-4 ${activeGridTool === 'blingo' ? 'bg-bling-pink text-bling-blue shadow-[0_0_20px_#F3C9DD] scale-105' : 'bg-transparent text-bling-pink border-bling-pink/50'}`}
            >
              BlingO
            </button>
          </div>
        </div>
      </main>

      {/* Global Controls - Optimized for horizontal visibility */}
      <footer className="h-24 flex items-center justify-center gap-6 px-10 flex-shrink-0 mb-4">
        <button onClick={() => changeRound(-1)} className="bg-white/10 hover:bg-white/20 p-4 rounded-3xl font-display text-lg px-8">BACK</button>
        <button onClick={() => setIsTimerRunning(true)} className="bg-green-500 hover:bg-green-600 p-4 rounded-3xl font-display text-xl px-12 shadow-2xl">PLAY</button>
        <button onClick={() => setIsTimerRunning(false)} className="bg-white text-bling-blue p-4 rounded-3xl font-display text-xl px-12 shadow-2xl active:scale-95">STOP</button>
        <button onClick={() => { setTime(0); setIsTimerRunning(false); }} className="bg-white/10 hover:bg-white/20 p-4 rounded-3xl font-display text-lg px-8">RESET</button>
        <button onClick={() => changeRound(1)} className="bg-white/10 hover:bg-white/20 p-4 rounded-3xl font-display text-lg px-8">NEXT</button>
      </footer>

      {/* Sidebars */}
      
      {/* Left: Leaderboard & Players */}
      <Sidebar 
        isOpen={sidebarOpen.left} 
        onToggle={() => toggleSidebar('left')} 
        side="left" 
        icon={<Trophy className="w-10 h-10" />}
      >
        <div className="flex flex-col h-full gap-6">
          <section className="flex flex-col max-h-[45%] overflow-hidden">
            <h2 className="font-display text-2xl text-bling-blue mb-3 flex items-center gap-2">
              <Trophy className="w-6 h-6" /> LEADERBOARD
            </h2>
            <div className="flex-1 overflow-y-auto space-y-2 pr-2 scrollbar-thin">
              {[...players].sort((a,b) => b.baseScore - a.baseScore).map((p, i) => (
                <div key={p.id} className="flex justify-between items-center bg-bling-blue/5 p-3 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <span className="font-display text-bling-blue/20 text-xl">#0{i+1}</span>
                    <span className="font-bold text-bling-blue truncate max-w-[120px]">{p.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="bg-bling-blue text-white font-display px-3 py-1 rounded-xl text-sm">
                      {p.baseScore} PT
                    </span>
                    <div className="flex gap-1">
                      <button onClick={() => setPlayers(prev => prev.map(pl => pl.id === p.id ? {...pl, baseScore: pl.baseScore + 1} : pl))} className="w-6 h-6 bg-bling-pink rounded-lg text-bling-blue font-bold flex items-center justify-center">+</button>
                      <button onClick={() => setPlayers(prev => prev.map(pl => pl.id === p.id ? {...pl, baseScore: pl.baseScore - 1} : pl))} className="w-6 h-6 bg-bling-pink rounded-lg text-bling-blue font-bold flex items-center justify-center">-</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="flex-1 flex flex-col overflow-hidden pb-4">
            <h2 className="font-display text-2xl text-bling-blue mb-3">PARTICIPANTS</h2>
            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {players.map(p => (
                <div key={p.id} className="bg-white border-2 border-bling-blue/10 p-5 rounded-[32px] shadow-sm">
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => handleBling(p.id)}
                      className="w-16 h-16 bg-bling-pink rounded-full flex-shrink-0 flex items-center justify-center font-display text-[10px] text-bling-blue border-4 border-white shadow-xl active:scale-95 transition-all"
                    >
                      BLING!
                    </button>
                    <div className="flex-1">
                      <input 
                        value={p.name}
                        onChange={(e) => setPlayers(prev => prev.map(pl => pl.id === p.id ? {...pl, name: e.target.value} : pl))}
                        className="w-full font-bold text-bling-blue border-b-2 border-bling-pink outline-none bg-transparent"
                      />
                      <div className="flex items-center justify-between mt-2">
                        <span className="font-display text-bling-blue/40 text-[10px]">
                          {p.currentBling !== null ? formatTime(p.currentBling) : '--:--'}
                        </span>
                        {p.isVerified && <Check className="w-5 h-5 text-green-500" />}
                      </div>
                    </div>
                  </div>
                  {p.currentBling !== null && !p.isVerified && (
                    <div className="flex gap-2 mt-4">
                      <button onClick={() => verifyBling(p.id, true)} className="flex-1 bg-green-500 text-white font-bold py-2 rounded-xl">RIGHT</button>
                      <button onClick={() => verifyBling(p.id, false)} className="flex-1 bg-red-400 text-white font-bold py-2 rounded-xl">WRONG</button>
                    </div>
                  )}
                </div>
              ))}
              <button 
                onClick={() => setPlayers(prev => [...prev, { id: Date.now().toString(), name: `Player ${prev.length + 1}`, baseScore: 0, currentBling: null, isVerified: false }])}
                className="w-full py-4 border-2 border-dashed border-bling-blue/20 rounded-3xl text-bling-blue/40 font-bold hover:bg-bling-blue/5 flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" /> ADD PLAYER
              </button>
            </div>
          </section>
        </div>
      </Sidebar>

      {/* Right: Actions */}
      <Sidebar 
        isOpen={sidebarOpen.right} 
        onToggle={() => toggleSidebar('right')} 
        side="right" 
        icon={<Zap className="w-10 h-10" />}
      >
        <div className="flex flex-col h-full gap-8">
          <h2 className="font-display text-4xl text-bling-blue text-center -rotate-2">ACTIONS</h2>
          
          <div className="bg-bling-blue/5 p-8 rounded-[48px] relative overflow-hidden group border border-bling-blue/5">
            <div className="absolute top-0 right-0 w-24 h-24 bg-bling-pink/20 rounded-full -mr-12 -mt-12 scale-0 group-hover:scale-100 transition-transform duration-700" />
            <h3 className="font-display text-2xl text-bling-blue mb-4 flex items-center gap-3">
              <span className="w-8 h-8 bg-bling-blue text-white rounded-lg flex items-center justify-center text-sm">#1</span> BLOCK
            </h3>
            <p className="text-bling-blue/70 leading-relaxed text-sm font-medium">
              Manually mark a number to be <span className="font-bold text-bling-blue bg-bling-pink/30 px-1 rounded">DISABLED</span>. 
              The player cannot move to or use this number for their upcoming BlingO!
            </p>
          </div>

          <div className="bg-bling-pink p-8 rounded-[48px] shadow-lg relative overflow-hidden group">
            <h3 className="font-display text-2xl text-bling-blue mb-4 flex items-center gap-3">
              <span className="w-8 h-8 bg-white text-bling-blue rounded-lg flex items-center justify-center text-sm">#2</span> UNBLOCK
            </h3>
            <p className="text-bling-blue/70 leading-relaxed text-sm font-medium">
              Choose a blocked number to <span className="font-bold text-bling-blue">RESTORE</span> it. 
              The number becomes active and available for everyone again.
            </p>
          </div>

          <div className="flex-1 flex flex-col justify-end">
            <div className="p-6 border-4 border-bling-pink opacity-30 rounded-[40px] border-dotted text-center">
              <p className="font-display text-bling-blue text-xs uppercase tracking-widest mb-2">Game Info</p>
              <p className="text-xs text-bling-blue/60 font-bold leading-relaxed">
                Blocks are visible to all players. Use them to disrupt opponent strategies!
              </p>
            </div>
          </div>
        </div>
      </Sidebar>

    </div>
  );
}

// --- Helper UI Components ---

function NumberCircle({ num, cell, onClick }: { num: number, cell: GridCell, onClick: () => void }) {
  const { isBlocked, isBlingo } = cell;
  
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`
        w-full aspect-square rounded-full flex items-center justify-center font-display text-xl transition-all duration-300 relative
        ${isBlocked 
          ? 'bg-bling-blue text-white border-2 border-white/50' 
          : 'bg-white text-bling-blue border-2 border-bling-blue/10'
        }
        ${isBlingo 
          ? 'ring-[8px] ring-bling-pink ring-offset-0 scale-105 z-10 shadow-[0_0_20px_#F3C9DD]' 
          : ''
        }
      `}
    >
      {num}
      {isBlingo && !isBlocked && (
        <div className="absolute inset-0 rounded-full border-4 border-bling-pink opacity-50 blur-[2px]" />
      )}
    </motion.button>
  );
}

function Sidebar({ isOpen, onToggle, side, children, icon }: { isOpen: boolean, onToggle: () => void, side: 'left' | 'right', children: React.ReactNode, icon: React.ReactNode }) {
  return (
    <div className={`fixed top-0 bottom-0 z-50 flex items-center transition-all duration-700 ease-[cubic-bezier(0.85, 0, 0.15, 1)] ${side === 'left' ? (isOpen ? 'left-4' : '-left-[400px]') : (isOpen ? 'right-4' : '-right-[400px]')}`}>
      <div className={`relative bg-white w-[385px] h-[95vh] rounded-[56px] shadow-2xl p-8 overflow-hidden flex flex-col border-4 border-bling-pink`}>
        <button 
          onClick={onToggle}
          className={`absolute top-1/2 -translate-y-1/2 w-16 h-32 bg-white border-y-4 border-bling-pink flex items-center justify-center text-bling-blue shadow-xl active:scale-90 transition-all ${side === 'left' ? 'right-[-64px] border-r-4 rounded-r-3xl' : 'left-[-64px] border-l-4 rounded-l-3xl'}`}
        >
          {icon}
        </button>
        {children}
      </div>
    </div>
  );
}
