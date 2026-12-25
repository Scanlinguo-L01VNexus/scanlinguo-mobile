// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import * as Speech from 'expo-speech';
import { track } from './analytics';

export function speak(word: string) {
  Speech.stop();
  Speech.speak(word, { language: 'en-US', rate: 0.9 });
  void track('pronunciation_played', { word: word.toLowerCase() });
}
