import type { AudioPlayback } from '@tenseigo/ui/learning/AudioButton';
import { rubyPlain } from '@tenseigo/ui/lib/ruby';
import { useEffect, useState } from 'react';

/**
 * 문서 시연용 — 음성 파일이 없는 대사를 브라우저 음성 합성(ja-JP)으로 읽는다. 부품 계약은 src(url) 이고 이것은 데모 전용이다.
 * 음성 합성이 없거나 끝 알림이 오지 않는 환경(헤드리스 등)에서는 길이만큼 기다렸다가 멈춤으로 돌아간다.
 */
export function useSpeech(text: string): [AudioPlayback, (next: AudioPlayback) => void] {
  const [playing, setPlaying] = useState<AudioPlayback>(false);
  useEffect(() => {
    if (!playing) return;
    const slow = playing === 'slow';
    const fallback = setTimeout(() => setPlaying(false), (slow ? 3600 : 2200) + text.length * 60);
    const synth = typeof speechSynthesis === 'undefined' ? null : speechSynthesis;
    try {
      if (synth) {
        synth.cancel();
        const u = new SpeechSynthesisUtterance(rubyPlain(text));
        u.lang = 'ja-JP';
        u.rate = slow ? 0.6 : 0.95;
        u.onend = () => {
          clearTimeout(fallback);
          setPlaying(false);
        };
        synth.speak(u);
      }
    } catch {
      /* 음성 합성이 막힌 환경 — 파형만 보여 준다 */
    }
    return () => {
      clearTimeout(fallback);
      synth?.cancel();
    };
  }, [playing, text]);
  return [playing, setPlaying];
}
