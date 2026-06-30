/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserProfile {
  name: string;
  phone: string;
  language: string;
  location: {
    lat: number;
    lng: number;
    address: string;
    isRural: boolean;
  };
  civicCoins: number;
  energyTurns: number;
}

export interface CivicReport {
  id: string;
  title: string;
  description: string;
  category: 'Community Infrastructure' | 'Animal Welfare' | 'Public Safety Hazards';
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  status: 'Reported' | 'In Progress' | '100% Resolved';
  createdAt: string;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  aiVerification?: {
    plagiarismChecked: boolean;
    aiGeneratedProbability: number;
    metadataClean: boolean;
    summary: string;
  };
  resolutionImage?: string;
  resolvedAt?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface EcoCard {
  id: number;
  pairId: number;
  icon: string;
  name: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export interface TranslationDictionary {
  [key: string]: {
    [lang: string]: string;
  };
}
