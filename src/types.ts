export type GameResult = 'win' | 'loss' | 'draw';

export type PlayerColor = 'white' | 'black';

export interface MistakeCounts {
  blunders: number;
  misses: number;
  tunnelVision: number;
  poorPositionTransformation: number;
  badOpeningDecisions: number;
  timeTrouble: number;
  hangingMaterial: number;
  inaccuracies: number;
}

export interface GameEntry {
  id: string;
  gameNumber: number;
  date: string; // "YYYY-MM-DD"
  gameUrl: string;
  opponentRating: number;
  userRating?: number;
  color: PlayerColor;
  result: GameResult;
  accuracy: number; // e.g. 85
  timeControl?: string; // e.g. "10 min", "3+2 Blitz"
  opening?: string; // e.g. "Caro-Kann Defense"
  mistakeCounts: MistakeCounts;
  whatIDidWell: string;
  biggestMistake: string;
  whyReason: string; // Psychological / mindset explanation
  criticalMoment: string; // Move numbers, missed mates
  lesson: string; // Golden takeaway / CCT rule
  nextGameAction: string; // Immediate commitment for next game
  tags?: string[];
  createdAt: number;
  updatedAt: number;
}
