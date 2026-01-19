
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameStatus, GameMode, Difficulty, Rankings, RankingEntry, Problem, TournamentState, Participant, Match, TournamentRound, TournamentWinner } from './types';
import { generateProblem } from './gameEngine';
import { getCroupierComment } from './geminiService';
import MatrixBackground from './MatrixBackground';

// --- Subcomponentes de UI ---

const TournamentHallOfFame: React.FC<{
  history: TournamentWinner[];
  onBack: () => void;
}> = ({ history, onBack }) => {
  return (
    <div className="flex flex-col items-center justify-center w-full max-w-4xl px-4 animate-fadeIn z-10">
      <h2 className="text-4xl md:text-5xl font-bold neon-text mb-8 tracking-[0.2em] uppercase text-center">ARCHIVO DE GLORIA</h2>
      <p className="text-[10px] opacity-40 mb-6 uppercase tracking-[0.5em]">REGISTRO HISTÓRICO DE CAMPEONES</p>
      
      <div className="w-full bg-black/80 backdrop-blur-sm border-2 border-[#00ff41] p-4 max-h-[60vh] overflow-y-auto custom-scroll">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#00ff41]/30 text-[10px] uppercase tracking-widest opacity-60">
              <th className="py-3 px-2">CAMPEÓN</th>
              <th className="py-3 px-2">FORMATO</th>
              <th className="py-3 px-2">SCORE FINAL</th>
              <th className="py-3 px-2 text-right">FECHA</th>
            </tr>
          </thead>
          <tbody>
            {history.length > 0 ? history.map((w, i) => (
              <tr key={i} className="border-b border-zinc-900 text-xs hover:bg-[#00ff41]/5 transition-colors">
                <td className="py-4 px-2 font-bold text-white uppercase tracking-wider">
                  <span className="text-[#00ff41] mr-2">✦</span>{w.name}
                </td>
                <td className="py-4 px-2 opacity-60 uppercase">{w.size === 2 ? 'DUELO' : `${w.size} PILOTOS`}</td>
                <td className="py-4 px-2 font-mono text-[#00ff41]">{w.finalScore}</td>
                <td className="py-4 px-2 text-right opacity-40 text-[10px]">{w.date}</td>
              </tr>
            )) : (
              <tr>
                <td colSpan={4} className="py-12 text-center text-[10px] opacity-30 uppercase tracking-[0.4em]">NO HAY REGISTROS EN EL ARCHIVO CENTRAL</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <button 
        onClick={onBack}
        className="mt-12 px-12 py-3 border-2 border-[#00ff41] text-[#00ff41] hover:bg-[#00ff41] hover:text-black transition-all uppercase font-bold text-[10px] tracking-widest"
      >
        [ VOLVER AL SISTEMA ]
      </button>
    </div>
  );
};

const TournamentSetup: React.FC<{
  onStart: (size: 2 | 4 | 8, players: Participant[]) => void;
  onBack: () => void;
}> = ({ onStart, onBack }) => {
  const [size, setSize] = useState<2 | 4 | 8>(2);
  const [playerNames, setPlayerNames] = useState<string[]>(Array(2).fill(''));

  useEffect(() => {
    setPlayerNames(prev => {
      const next = Array(size).fill('');
      prev.forEach((name, i) => { if (i < size) next[i] = name; });
      return next;
    });
  }, [size]);

  const handleFillBots = () => {
    setPlayerNames(prev => prev.map((name, i) => name || `BOT-X${Math.floor(Math.random() * 999)}`));
  };

  const handleStart = () => {
    const participants: Participant[] = playerNames.map((name, i) => ({
      id: `p-${i}`,
      name: name || `JUGADOR ${i + 1}`,
      isBot: (name || '').toUpperCase().startsWith('BOT-')
    }));
    onStart(size, participants);
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-6 animate-fadeIn w-full max-w-2xl px-4 z-10">
      <div className="text-center">
        <h2 className="text-4xl font-bold neon-text uppercase tracking-widest">CONFIGURACIÓN TORNEO</h2>
        <p className="text-[10px] text-red-500 uppercase mt-2 tracking-widest font-bold">PROTOCOLO HÍBRIDO ACTIVADO: DIFICULTAD MÁXIMA + ALTERNANCIA</p>
      </div>
      <div className="w-full bg-black/80 backdrop-blur-sm border-2 border-[#00ff41] p-6 space-y-6 shadow-[0_0_20px_rgba(0,255,65,0.2)]">
        <div className="flex justify-between gap-4">
          {[2, 4, 8].map(s => (
            <button
              key={s}
              onClick={() => setSize(s as any)}
              className={`flex-1 py-3 text-xs font-bold border ${size === s ? 'bg-[#00ff41] text-black' : 'border-[#00ff41] opacity-60'}`}
            >
              {s === 2 ? 'DUELO DIRECTO' : `${s} PILOTOS`}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-2 custom-scroll">
          {playerNames.map((name, i) => (
            <div key={i} className="flex flex-col space-y-1">
              <span className="text-[8px] opacity-40 uppercase">SLOT {i + 1}</span>
              <input
                type="text"
                value={name}
                onChange={e => {
                  const newNames = [...playerNames];
                  newNames[i] = e.target.value;
                  setPlayerNames(newNames);
                }}
                placeholder="NOMBRE O BOT..."
                className="bg-zinc-900 border-b border-[#00ff41] p-2 text-xs outline-none uppercase text-[#00ff41]"
              />
            </div>
          ))}
        </div>

        <div className="flex gap-4">
          <button onClick={handleFillBots} className="flex-1 py-2 border border-[#00ff41] text-[10px] hover:bg-[#00ff41] hover:text-black transition-all uppercase">RELLENAR CON BOTS</button>
          <button onClick={handleStart} className="flex-1 py-2 bg-[#00ff41] text-black text-[10px] font-bold hover:bg-white transition-all uppercase tracking-widest">COMPILAR CUADRANTE</button>
        </div>
      </div>
      <button onClick={onBack} className="opacity-40 hover:opacity-100 text-[10px] uppercase tracking-widest">[ VOLVER AL MENÚ ]</button>
    </div>
  );
};

const TournamentBracketView: React.FC<{
  tournament: TournamentState;
  onNextMatch: () => void;
  onReset: () => void;
}> = ({ tournament, onNextMatch, onReset }) => {
  const currentRound = tournament.rounds[tournament.currentRoundIndex];

  return (
    <div className="flex flex-col items-center space-y-8 animate-fadeIn w-full max-w-6xl px-4 overflow-x-auto pb-10 z-10">
      <div className="text-center">
        <h2 className="text-3xl font-bold neon-text uppercase tracking-tighter">ESTADO DEL CUADRANTE</h2>
        <p className="text-[10px] opacity-60 uppercase tracking-[0.3em]">{currentRound?.name || "FINALIZADO"} - {tournament.winner ? "SISTEMA CERRADO" : "PROTOCOLO ACTIVO"}</p>
      </div>

      <div className="flex justify-center items-start gap-12 min-w-max py-4">
        {tournament.rounds.map((round, rIndex) => (
          <div key={rIndex} className="flex flex-col justify-around gap-8 min-h-[300px]">
            <h3 className="text-[9px] text-[#00ff41] border-b border-[#00ff41] pb-1 text-center uppercase font-bold opacity-80">{round.name}</h3>
            <div className="flex flex-col justify-around h-full gap-4">
              {round.matches.map((match, mIndex) => {
                const isNext = rIndex === tournament.currentRoundIndex && mIndex === tournament.currentMatchIndex && !tournament.winner;
                return (
                  <div key={match.id} className={`flex flex-col border p-3 w-52 transition-all duration-500 bg-black/40 backdrop-blur-sm ${isNext ? 'border-[#00ff41] bg-[#00ff41]/10 shadow-[0_0_20px_rgba(0,255,65,0.4)] scale-105' : 'border-zinc-800 opacity-60'}`}>
                    <div className={`flex justify-between items-center text-[10px] p-1 ${match.winnerId === match.p1?.id && match.winnerId ? 'text-[#00ff41] font-bold' : 'text-zinc-400'}`}>
                      <span className="truncate max-w-[120px] uppercase">{match.p1?.name || '---'}</span>
                      <span className="font-mono">{match.p1Score !== undefined ? match.p1Score : '--'}</span>
                    </div>
                    <div className="h-[1px] bg-zinc-800 my-2"></div>
                    <div className={`flex justify-between items-center text-[10px] p-1 ${match.winnerId === match.p2?.id && match.winnerId ? 'text-[#00ff41] font-bold' : 'text-zinc-400'}`}>
                      <span className="truncate max-w-[120px] uppercase">{match.p2?.name || '---'}</span>
                      <span className="font-mono">{match.p2Score !== undefined ? match.p2Score : '--'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        {tournament.winner && (
          <div className="flex flex-col justify-center items-center gap-4 min-h-[300px] animate-bounce">
            <h3 className="text-[9px] text-white border-b border-white pb-1 text-center uppercase font-bold">CAMPEÓN SUPREMO</h3>
            <div className="border-2 border-white p-6 bg-white/10 backdrop-blur-md shadow-[0_0_40px_rgba(255,255,255,0.3)] text-center w-52">
               <p className="text-sm font-bold uppercase tracking-widest text-white">{tournament.winner.name}</p>
            </div>
          </div>
        )}
      </div>

      {!tournament.winner ? (
        <button 
          onClick={onNextMatch}
          className="px-12 py-4 bg-[#00ff41] text-black font-bold uppercase tracking-widest hover:bg-white transition-all shadow-[0_0_20px_rgba(0,255,65,0.4)]"
        >
          INICIAR SIGUIENTE DUELO
        </button>
      ) : (
        <button 
          onClick={onReset}
          className="px-12 py-4 border-2 border-white text-white font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-all"
        >
          FINALIZAR TORNEO Y VOLVER
        </button>
      )}
    </div>
  );
};

// --- Componente Principal App ---

const App: React.FC = () => {
  const [status, setStatus] = useState<GameStatus>('menu');
  const [playerName, setPlayerName] = useState('');
  const [mode, setMode] = useState<GameMode>('arithmetic');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [currentProblem, setCurrentProblem] = useState<Problem | null>(null);
  const [userInput, setUserInput] = useState('');
  const [rankings, setRankings] = useState<Rankings>({ arithmetic: [], equations: [] });
  const [tournamentHistory, setTournamentHistory] = useState<TournamentWinner[]>([]);
  const [croupierText, setCroupierText] = useState('');
  const [isLoadingComment, setIsLoadingComment] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'wrong', text: string } | null>(null);

  // Estados del Torneo
  const [tournament, setTournament] = useState<TournamentState | null>(null);
  const [tournamentMatchPlayer, setTournamentMatchPlayer] = useState<1 | 2>(1);
  const [tournamentCurrentMode, setTournamentCurrentMode] = useState<GameMode>('arithmetic');

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const savedRankings = localStorage.getItem('maestro_calculo_rankings');
    if (savedRankings) setRankings(JSON.parse(savedRankings));
    
    const savedTournament = localStorage.getItem('maestro_calculo_tournament_hall');
    if (savedTournament) setTournamentHistory(JSON.parse(savedTournament));
  }, []);

  const saveRanking = (finalScore: number, overridenName?: string) => {
    const nameToSave = overridenName || playerName || 'OPERATOR_X';
    const newEntry: RankingEntry = {
      name: nameToSave,
      score: finalScore,
      difficulty: tournament ? 'hard' : difficulty,
      date: new Date().toLocaleDateString()
    };
    
    const updatedRankings = { ...rankings };
    const currentList = mode === 'arithmetic' ? updatedRankings.arithmetic : updatedRankings.equations;
    
    currentList.push(newEntry);
    currentList.sort((a, b) => b.score - a.score);
    const limitedList = currentList.slice(0, 10);

    if (mode === 'arithmetic') updatedRankings.arithmetic = limitedList;
    else updatedRankings.equations = limitedList;

    setRankings(updatedRankings);
    localStorage.setItem('maestro_calculo_rankings', JSON.stringify(updatedRankings));
  };

  const saveTournamentWinner = (winner: Participant, finalScore: number, size: number) => {
    const newEntry: TournamentWinner = {
      name: winner.name,
      size,
      date: new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
      finalScore
    };
    
    const updatedHistory = [newEntry, ...tournamentHistory].slice(0, 50);
    setTournamentHistory(updatedHistory);
    localStorage.setItem('maestro_calculo_tournament_hall', JSON.stringify(updatedHistory));
  };

  const handleStartTournament = (size: 2 | 4 | 8, players: Participant[]) => {
    const shuffled = [...players].sort(() => Math.random() - 0.5);
    const rounds: TournamentRound[] = [];
    let currentRoundSize = size;
    const roundNames = size === 8 ? ["CUARTOS", "SEMIFINAL", "FINAL"] : 
                       size === 4 ? ["SEMIFINAL", "FINAL"] : ["FINAL"];

    while (currentRoundSize >= 2) {
      const matchCount = currentRoundSize / 2;
      const matches: Match[] = [];
      for (let i = 0; i < matchCount; i++) {
        matches.push({
          id: `m-${currentRoundSize}-${i}`,
          p1: rounds.length === 0 ? shuffled[i * 2] : null,
          p2: rounds.length === 0 ? shuffled[i * 2 + 1] : null,
          winnerId: null
        });
      }
      rounds.push({ name: roundNames[rounds.length] || `RONDA ${rounds.length + 1}`, matches });
      currentRoundSize /= 2;
    }

    setTournament({
      size,
      rounds,
      currentRoundIndex: 0,
      currentMatchIndex: 0,
      winner: null
    });
    setDifficulty('hard');
    setStatus('tournament_bracket');
  };

  const processTournamentMatch = () => {
    if (!tournament) return;
    const round = tournament.rounds[tournament.currentRoundIndex];
    const match = round.matches[tournament.currentMatchIndex];
    const p1 = match.p1!;
    const p2 = match.p2!;

    if (p1.isBot && p2.isBot) {
      const s1 = Math.floor(Math.random() * 61) + 140;
      const s2 = Math.floor(Math.random() * 61) + 140;
      finishMatch(s1, s2);
      return;
    }

    setTournamentMatchPlayer(1);
    startMatchTurn(p1);
  };

  const startMatchTurn = (player: Participant) => {
    if (player.isBot) {
      const botScore = Math.floor(Math.random() * 61) + 140;
      handleFinishTurn(botScore);
    } else {
      setPlayerName(player.name);
      setScore(0);
      setTimeLeft(30); 
      setStatus('playing');
      setTournamentCurrentMode('arithmetic'); 
      setCurrentProblem(generateProblem('arithmetic', 'hard'));
      setUserInput('');
    }
  };

  const handleFinishTurn = (finalScore: number) => {
    if (!tournament) return;
    const match = tournament.rounds[tournament.currentRoundIndex].matches[tournament.currentMatchIndex];
    
    if (tournamentMatchPlayer === 1) {
      match.p1Score = finalScore;
      setTournamentMatchPlayer(2);
      startMatchTurn(match.p2!);
    } else {
      match.p2Score = finalScore;
      finishMatch(match.p1Score!, finalScore);
    }
  };

  const finishMatch = (s1: number, s2: number) => {
    if (!tournament) return;
    const currentRounds = [...tournament.rounds];
    const currentRound = currentRounds[tournament.currentRoundIndex];
    const match = currentRound.matches[tournament.currentMatchIndex];
    
    match.p1Score = s1;
    match.p2Score = s2;
    const winner = s1 >= s2 ? match.p1! : match.p2!;
    match.winnerId = winner.id;

    const nextRoundIndex = tournament.currentRoundIndex + 1;
    if (nextRoundIndex < currentRounds.length) {
      const nextMatchIndex = Math.floor(tournament.currentMatchIndex / 2);
      const nextMatch = currentRounds[nextRoundIndex].matches[nextMatchIndex];
      if (tournament.currentMatchIndex % 2 === 0) nextMatch.p1 = winner;
      else nextMatch.p2 = winner;
    }

    let nextMatchIdx = tournament.currentMatchIndex + 1;
    let nextRoundIdx = tournament.currentRoundIndex;
    let tourWinner = null;

    if (nextMatchIdx >= currentRound.matches.length) {
      nextMatchIdx = 0;
      nextRoundIdx++;
      if (nextRoundIdx >= currentRounds.length) {
        tourWinner = winner;
        saveTournamentWinner(winner, winner.id === match.p1?.id ? s1 : s2, tournament.size);
      }
    }

    setTournament({
      ...tournament,
      rounds: currentRounds,
      currentMatchIndex: nextMatchIdx,
      currentRoundIndex: nextRoundIdx,
      winner: tourWinner
    });
    setStatus('tournament_bracket');
  };

  const startGame = () => {
    if (!playerName.trim()) {
      alert("IDENTIFICACIÓN REQUERIDA: Ingrese ID de operador.");
      return;
    }
    setScore(0);
    setTimeLeft(60);
    setStatus('playing');
    setCurrentProblem(generateProblem(mode, difficulty));
    setUserInput('');
    setFeedback(null);
  };

  const endGame = useCallback(async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    if (tournament) {
      handleFinishTurn(score);
    } else {
      setStatus('gameover');
      saveRanking(score);
      setIsLoadingComment(true);
      const comment = await getCroupierComment(score, playerName);
      setCroupierText(comment);
      setIsLoadingComment(false);
    }
  }, [score, mode, difficulty, playerName, rankings, tournament, tournamentMatchPlayer, tournamentHistory]);

  useEffect(() => {
    if (status === 'playing') {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            endGame();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status, endGame]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProblem) return;

    const val = parseFloat(userInput);
    if (Math.abs(val - currentProblem.answer) < 0.01) {
      setScore(prev => prev + 20);
      setTimeLeft(prev => prev + (tournament ? 1 : 3));
      setFeedback({ type: 'correct', text: 'VALID' });
    } else {
      setTimeLeft(prev => Math.max(0, prev - (tournament ? 5 : 3)));
      setFeedback({ type: 'wrong', text: 'INVALID' });
    }

    if (tournament) {
      const nextMode = tournamentCurrentMode === 'arithmetic' ? 'equations' : 'arithmetic';
      setTournamentCurrentMode(nextMode);
      setCurrentProblem(generateProblem(nextMode, 'hard'));
    } else {
      setCurrentProblem(generateProblem(mode, difficulty));
    }
    
    setUserInput('');
    setTimeout(() => setFeedback(null), 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black py-10 font-sans selection:bg-[#00ff41] selection:text-black relative overflow-hidden">
      <MatrixBackground />
      
      <div className="fixed top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#00ff41] to-transparent opacity-30 z-50"></div>
      
      {status === 'menu' && (
        <div className="flex flex-col items-center justify-center space-y-8 animate-fadeIn relative z-10">
          <div className="text-center space-y-2">
            <h1 className="text-5xl md:text-7xl font-bold neon-text leading-tight tracking-widest uppercase text-center">
              MAESTRO <br/> DEL CÁLCULO
            </h1>
            <p className="text-xs opacity-60 tracking-[0.5em] uppercase">Advanced Mastery Interface v3.0</p>
          </div>
          
          <div className="w-full max-w-md p-6 bg-black/80 backdrop-blur-sm border-2 border-[#00ff41] shadow-[0_0_20px_rgba(0,255,65,0.3)] space-y-6">
            <div>
              <label className="block text-[10px] mb-2 opacity-80 uppercase tracking-widest">Identificación de Operador:</label>
              <input 
                type="text" 
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="ID DEL SUJETO..."
                className="w-full bg-black/50 border-b border-[#00ff41] p-2 outline-none focus:border-white transition-colors uppercase text-sm text-[#00ff41]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => setMode('arithmetic')} className={`p-3 text-[10px] uppercase tracking-widest neon-button ${mode === 'arithmetic' ? 'bg-[#00ff41] text-black shadow-[0_0_15px_#00ff41]' : ''}`}>SÍNTESIS ARITMÉTICA</button>
              <button onClick={() => setMode('equations')} className={`p-3 text-[10px] uppercase tracking-widest neon-button ${mode === 'equations' ? 'bg-[#00ff41] text-black shadow-[0_0_15px_#00ff41]' : ''}`}>ANÁLISIS ALGEBRAICO</button>
            </div>

            <div className="flex justify-between gap-2">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`flex-1 p-2 text-[10px] uppercase border border-[#00ff41] transition-all ${difficulty === d ? 'bg-[#00ff41] text-black shadow-[0_0_10px_#00ff41]' : 'opacity-60 hover:opacity-100'}`}
                >
                  {d === 'easy' ? 'GRADO 1' : d === 'medium' ? 'GRADO 2' : 'GRADO 3'}
                </button>
              ))}
            </div>

            <button onClick={startGame} className="w-full py-4 text-sm font-bold bg-[#00ff41] text-black hover:bg-white hover:text-black transition-all shadow-[0_0_15px_rgba(0,255,65,0.5)] uppercase tracking-[0.2em]">INICIAR EVALUACIÓN</button>
            <button onClick={() => setStatus('tournament_setup')} className="w-full py-2 border-2 border-red-600 text-red-600 text-xs font-bold hover:bg-red-600 hover:text-black transition-all uppercase tracking-[0.2em]">MODO TORNEO [DIF. MÁX / HÍBRIDO]</button>
          </div>
          <div className="flex flex-col gap-4 items-center">
            <button onClick={() => setStatus('ranking')} className="opacity-60 hover:opacity-100 transition-opacity uppercase text-[10px] tracking-[0.4em]">[ REGISTRO DE ALTO RENDIMIENTO ]</button>
            <button onClick={() => setStatus('tournament_hall_of_fame')} className="opacity-40 hover:opacity-100 transition-opacity uppercase text-[10px] tracking-[0.4em] text-white underline underline-offset-8">[ SALÓN DE LA FAMA TORNEOS ]</button>
          </div>
        </div>
      )}

      {status === 'tournament_setup' && <TournamentSetup onBack={() => setStatus('menu')} onStart={handleStartTournament} />}
      {status === 'tournament_bracket' && tournament && <TournamentBracketView tournament={tournament} onNextMatch={processTournamentMatch} onReset={() => {setTournament(null); setStatus('menu');}} />}
      {status === 'tournament_hall_of_fame' && <TournamentHallOfFame history={tournamentHistory} onBack={() => setStatus('menu')} />}
      
      {status === 'playing' && (
        <div className="flex flex-col items-center justify-center w-full max-w-2xl px-4 animate-fadeIn z-10">
          {tournament && (
            <div className="mb-4 text-xs font-bold text-red-500 uppercase tracking-[0.3em] animate-pulse">
              PROTOCOLO TORNEO: TURNO DE {playerName} | MODO: {tournamentCurrentMode === 'arithmetic' ? 'SÍNTESIS' : 'ANÁLISIS'}
            </div>
          )}
          <div className="w-full flex justify-between items-center mb-12 border-b border-[#00ff41] pb-4">
            <div className="text-left">
              <p className="text-[10px] opacity-50 uppercase tracking-widest">OPERADOR:</p>
              <p className="text-lg font-bold truncate max-w-[150px] uppercase text-white">{playerName}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] opacity-50 uppercase tracking-widest">VENTANA OPERATIVA:</p>
              <p className={`text-4xl font-mono ${timeLeft < 10 ? 'text-red-500 animate-pulse' : 'neon-text'}`}>{timeLeft}S</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] opacity-50 uppercase tracking-widest">EFICIENCIA:</p>
              <p className="text-3xl font-bold text-white">{score}</p>
            </div>
          </div>

          <div className="relative w-full aspect-video flex flex-col items-center justify-center bg-zinc-950/80 backdrop-blur-md border-4 border-[#00ff41] shadow-[0_0_30px_rgba(0,255,65,0.2)] p-8">
            {feedback && <div className={`absolute top-4 font-bold text-xs uppercase tracking-widest animate-pulse ${feedback.type === 'correct' ? 'text-green-400' : 'text-red-500'}`}>{feedback.text}</div>}
            <p className="text-[10px] opacity-40 mb-4 uppercase tracking-[0.4em]">
               {tournament ? `PROTOCOLO HÍBRIDO [DIF. MÁX]:` : `PROCESAR SECUENCIA [${difficulty.toUpperCase()}]:`}
            </p>
            <h2 className="text-4xl md:text-6xl font-mono mb-12 text-center break-words w-full tracking-tighter text-white">{currentProblem?.question}</h2>
            <form onSubmit={handleSubmit} className="w-full max-w-xs relative">
              <input autoFocus type="number" step="any" value={userInput} onChange={e => setUserInput(e.target.value)} className="w-full bg-transparent border-b-2 border-[#00ff41] text-4xl text-center py-2 outline-none font-mono text-[#00ff41]" placeholder="VALOR" />
            </form>
          </div>
          <button onClick={() => endGame()} className="mt-8 text-[10px] opacity-30 hover:opacity-100 hover:text-red-500 transition-all uppercase tracking-[0.3em]">[ ABORTAR SESIÓN ]</button>
        </div>
      )}
      
      {status === 'gameover' && (
        <div className="flex flex-col items-center justify-center max-w-3xl w-full px-6 animate-fadeIn z-10">
          <h2 className="text-5xl font-bold neon-text mb-4 uppercase tracking-[0.2em] text-center">SESIÓN FINALIZADA</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full mt-8">
            <div className="p-6 border-2 border-[#00ff41] bg-black/80 backdrop-blur-sm">
              <p className="text-[10px] opacity-50 uppercase mb-2 tracking-widest">Informe de Rendimiento:</p>
              <div className="flex items-baseline gap-2">
                <span className="text-6xl font-bold text-white">{score}</span>
                <span className="text-xs uppercase opacity-80 tracking-widest">Pts Maestría</span>
              </div>
              <button onClick={() => setStatus('menu')} className="mt-8 w-full py-3 bg-[#00ff41] text-black font-bold uppercase hover:bg-white transition-all text-xs tracking-[0.3em]">REINICIAR SISTEMA</button>
            </div>
            <div className="p-6 border-2 border-[#00ff41] bg-zinc-950/80 backdrop-blur-sm flex flex-col items-center justify-center min-h-[200px]">
              <p className="text-[10px] opacity-50 uppercase self-start mb-4 tracking-widest">INFORME DE LA IA:</p>
              {isLoadingComment ? <div className="w-8 h-8 border-2 border-[#00ff41] border-t-transparent rounded-full animate-spin"></div> : <div className="text-center text-sm uppercase tracking-wider font-medium text-[#00ff41]">"{croupierText}"</div>}
            </div>
          </div>
        </div>
      )}
      
      {status === 'ranking' && (
        <div className="flex flex-col items-center justify-center w-full max-w-4xl px-4 animate-fadeIn z-10">
          <h2 className="text-4xl md:text-5xl font-bold neon-text mb-8 tracking-[0.2em] uppercase">REGISTRO DE MAESTRÍA</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
            {['arithmetic', 'equations'].map(m => (
              <div key={m} className="space-y-4">
                <h3 className="text-sm text-center border-b border-[#00ff41] pb-2 uppercase tracking-[0.3em] text-[#00ff41]">{m.toUpperCase()}</h3>
                <div className="space-y-2">
                  {(rankings as any)[m].length > 0 ? (rankings as any)[m].map((r: RankingEntry, i: number) => (
                    <div key={i} className="flex justify-between items-center p-2 text-[10px] border border-transparent border-b-zinc-800 bg-black/40 backdrop-blur-sm">
                      <div className="flex flex-col">
                        <span className="font-bold text-white uppercase tracking-wider">#{i+1} {r.name}</span>
                        <span className="text-[8px] opacity-40 uppercase">{r.difficulty === 'hard' ? 'MÉTODO MAESTRO' : 'OPERATIVO'}</span>
                      </div>
                      <span className="font-bold text-lg text-white">{r.score}</span>
                    </div>
                  )) : <p className="text-center py-4 text-[10px] opacity-30 uppercase tracking-widest text-[#00ff41]">REGISTROS VACÍOS</p>}
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => setStatus('menu')} className="mt-12 px-10 py-3 border-2 border-[#00ff41] text-[#00ff41] hover:bg-[#00ff41] hover:text-black transition-all uppercase font-bold text-[10px] tracking-widest">[ VOLVER ]</button>
        </div>
      )}

      <div className="pointer-events-none fixed inset-0 opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-50 bg-[length:100%_2px,3px_100%]"></div>
      
      <div className="fixed bottom-4 left-4 text-[10px] opacity-30 uppercase tracking-[0.2em] font-mono pointer-events-none z-50">Creado por Carlos Cortez</div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out forwards; }
        .custom-scroll::-webkit-scrollbar { width: 4px; }
        .custom-scroll::-webkit-scrollbar-track { background: #000; }
        .custom-scroll::-webkit-scrollbar-thumb { background: #00ff41; }
      `}</style>
    </div>
  );
};

export default App;
