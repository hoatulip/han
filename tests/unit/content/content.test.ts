import { describe, expect, it } from 'vitest';
import { glyphs, joinNote, sentences, sentenceText, soundClue, speakerName, storyOf, tokenGlyphs } from '@/content';
import { verdict } from '../../../tools/content/l10n';
import { spokenOf } from '../../../tools/content/spoken';
import { markIsPlacedRight, readSyllable, validateContent } from '../../../tools/content/validate';

describe('content data', () => {
  const report = validateContent();
  it('passes the strict validator', () => expect(report.errors).toEqual([]));
  it('has the full beta course', () => expect(report.counts).toMatchObject({ characters: 73, levels: 48 }));
});

describe('helpers', () => {
  it('strips commas from tiles and prints them in sentences', () => {
    expect(tokenGlyphs('大，')).toEqual(['大']);
    expect(sentenceText(sentences[0]!)).toBe('山大，人小。');
  });
  it('tells the truth about parts', () => {
    expect(joinNote('明')?.en).toBe('Two meanings together.');
    expect(joinNote('妈')?.en).toContain('马 (mǎ) gives the sound');
    expect(joinNote('国')?.en).toContain('today\'s shape');
    expect(joinNote('山')).toBeUndefined();
    expect(soundClue('的')).toBe('lost');
    for (const g of glyphs) if (g.parts.length) expect(g.partRoles?.length, g.id).toBe(g.parts.length);
  });
});

describe('pinyin tools', () => {
  it('reads and places marks', () => {
    expect(readSyllable('nǚ')).toMatchObject({ base: 'nü', tone: 3 });
    for (const s of ['shuǐ', 'yuè', 'guó', 'kǒu', 'huì', 'xuě', 'men']) expect(markIsPlacedRight(s), s).toBe(true);
    for (const s of ['shǔi', 'yùe', 'koǔ']) expect(markIsPlacedRight(s), s).toBe(false);
  });
  it('applies tone change as people speak', () => {
    const cases: [string, string, string][] = [
      ['你好', 'nǐ hǎo', 'ní hǎo'], ['不是', 'bù shì', 'bú shì'], ['不好', 'bù hǎo', 'bù hǎo'],
      ['一个', 'yī gè', 'yí gè'], ['一只', 'yī zhī', 'yì zhī'], ['一年', 'yī nián', 'yì nián'], ['一日', 'yī rì', 'yī rì'],
      ['我很好', 'Wǒ hěn hǎo.', 'Wǒ hén hǎo.'], ['大不大', 'dà bù dà?', 'dà bu dà?'], ['一，二，三', 'Yī, èr, sān!', 'Yī, èr, sān!'],
      ['我小，你大', 'Wǒ xiǎo, nǐ dà.', 'Wó xiǎo, nǐ dà.'],
    ];
    for (const [han, dictionary, said] of cases) expect(spokenOf(han, dictionary), han).toBe(said);
  });
});

describe('Vietnamese audit trail', () => {
  it('scores every string, is up to date and passes its gate', () => {
    const v = verdict();
    expect(v.problems, 'see docs/LOCALIZATION.md: sync, score, compose, judge').toEqual([]);
  });
});

describe('story', () => {
  it('names every speaker and finds the beat a sentence belongs to', () => {
    expect(speakerName('guardian', 'w1').en).toBe('Grandpa Moss');
    expect(speakerName('guardian-w3', 'w6').vi).toBe('Thuyền trưởng Muôi');
    expect(speakerName('dot', 'w2').vi).toBe('Chấm');
    expect(storyOf('w2-s10')?.id).toBe('w2-boss-outro');
  });
});
