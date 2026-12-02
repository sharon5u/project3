import type { TargetId } from './game';
// Public-domain chorus, C major; note order only, no rhythm grading.
// Reference: https://specialneedsinmusic.com/text/lessons/sheets/jinglebells_lesson.pdf
export const SONG_TITLE = 'Jingle Bells';
export const SONG_NOTES: TargetId[] = [
  'E','E','E', 'E','E','E', 'E','G','C','D','E',
  'F','F','F','F','F', 'E','E','E','E','E', 'D','D','E','D','G',
  'E','E','E', 'E','E','E', 'E','G','C','D','E',
  'F','F','F','F','F', 'E','E','E','E', 'G','G','F','D','C',
];
export const SONG_TOLERANCE_CENTS = 85;

// One lyric syllable for each note in SONG_NOTES, including repeated pitches.
export const SONG_LYRICS = [
  'Jin-', 'gle', 'bells', 'Jin-', 'gle', 'bells', 'Jin-', 'gle', 'all', 'the', 'way',
  'Oh', 'what', 'fun', 'it', 'is', 'to', 'ride', 'in', 'a', 'one-', 'horse', 'o-', 'pen', 'sleigh', 'hey!',
  'Jin-', 'gle', 'bells', 'Jin-', 'gle', 'bells', 'Jin-', 'gle', 'all', 'the', 'way',
  'Oh', 'what', 'fun', 'it', 'is', 'to', 'ride', 'in', 'a', 'one-', 'horse', 'o-', 'pen', 'sleigh',
];
