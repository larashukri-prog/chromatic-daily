import { describe, it, expect } from 'vitest';
import { cleanProps, trackOncePersistent, buildShareUrl, parseReferralFromSearch } from '@/lib/analytics';
import { generateShareText, type RoundData } from '@/lib/game';

describe('analytics', () => {
  it('strips undefined props', () => {
    expect(cleanProps({ a: 1, b: undefined, c: null })).toEqual({ a: 1, c: null });
  });

  it('daily completion fires once per challenge', () => {
    localStorage.clear();
    expect(trackOncePersistent('daily_done_2026-10-15', 'x')).toBe(true);
    expect(trackOncePersistent('daily_done_2026-10-15', 'x')).toBe(false);
    expect(trackOncePersistent('daily_done_2026-10-16', 'x')).toBe(true);
  });

  it('builds share URLs with referral parameters per share method', () => {
    expect(buildShareUrl('whatsapp')).toBe('https://chromatic-daily.lovable.app/?ref=share&utm_source=whatsapp');
    expect(buildShareUrl('clipboard')).toBe('https://chromatic-daily.lovable.app/?ref=share&utm_source=clipboard');
    expect(buildShareUrl('practice_card')).toBe('https://chromatic-daily.lovable.app/?ref=share&utm_source=practice_card');
  });

  it('parses share referral query strings and ignores direct traffic', () => {
    expect(parseReferralFromSearch('?ref=share&utm_source=whatsapp')).toEqual({ isShareRef: true, shareMethod: 'whatsapp' });
    expect(parseReferralFromSearch('?ref=share&utm_source=clipboard')).toEqual({ isShareRef: true, shareMethod: 'clipboard' });
    expect(parseReferralFromSearch('?ref=share&utm_source=share&utm_medium=practice_card')).toEqual({ isShareRef: true, shareMethod: 'practice_card' });
    expect(parseReferralFromSearch('')).toEqual({ isShareRef: false, shareMethod: '' });
    expect(parseReferralFromSearch('?utm_source=google')).toEqual({ isShareRef: false, shareMethod: '' });
  });

  it('preserves WhatsApp share message identically except for referral query params on the URL', () => {
    const sampleRounds: RoundData[] = [
      {
        roundIndex: 0,
        solution: ['#EF4444', '#2DD4D4', null, '#FDE047', null, null, null],
        solved: true,
        attempts: [
          {
            grid: ['#EF4444', '#2DD4D4', null, '#FDE047', null, null, null],
            isCorrect: true,
            solution: ['#EF4444', '#2DD4D4', null, '#FDE047', null, null, null],
            recallMs: 3200,
          },
        ],
      },
    ];
    const metrics = {
      consistency: 100,
      reflexAvg: 3.2,
      peak: { tiles: 3, seconds: 3.2 },
      tilesDecoded: 3,
      visualStyles: 'Mixed',
    };

    const baseline = generateShareText(sampleRounds, 1, 8.5, metrics);
    const whatsapp = generateShareText(sampleRounds, 1, 8.5, metrics, 'whatsapp');

    const baselineLines = baseline.split('\n');
    const whatsappLines = whatsapp.split('\n');

    expect(whatsappLines.length).toBe(baselineLines.length);
    expect(whatsappLines.slice(0, -1)).toEqual(baselineLines.slice(0, -1));
    expect(baselineLines[baselineLines.length - 1]).toBe('Play Chromatic: https://chromatic-daily.lovable.app');
    expect(whatsappLines[whatsappLines.length - 1]).toBe(
      'Play Chromatic: https://chromatic-daily.lovable.app/?ref=share&utm_source=whatsapp',
    );
    expect(whatsapp).not.toContain('Visual Style');
    expect(whatsapp).not.toContain('🎨');
    expect(whatsapp).toContain('⭐️ Speed Stars: 1');
    expect(whatsapp).toContain('⏱️ Peak: 3 in 3.2s');
  });
});
