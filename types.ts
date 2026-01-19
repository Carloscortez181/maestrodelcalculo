
export type Difficulty = 'easy' | 'medium' | 'hard';
export type GameMode = 'arithmetic' | 'equations';
export type GameStatus = 'menu' | 'playing' | 'gameover' | 'ranking' | 'tournament_setup' | 'tournament_bracket' | 'tournament_match_transition' | 'tournament_hall_of_fame';

export interface RankingEntry {
  name: string;
  score: number;
  difficulty: Difficulty;
  date: string;
}

export interface Rankings {
  arithmetic: RankingEntry[];
  equations: RankingEntry[];
}

export interface TournamentWinner {
  name: string;
  size: number;
  date: string;
  finalScore: number;
}

export interface Problem {
  question: string;
  answer: number;
}

export interface Participant {
  id: string;
  name: string;
  isBot: boolean;
  score?: number;
}

export interface Match {
  id: string;
  p1: Participant | null;
  p2: Participant | null;
  winnerId: string | null;
  p1Score?: number;
  p2Score?: number;
}

export interface TournamentRound {
  name: string;
  matches: Match[];
}

export interface TournamentState {
  size: 2 | 4 | 8;
  rounds: TournamentRound[];
  currentRoundIndex: number;
  currentMatchIndex: number;
  winner: Participant | null;
}
