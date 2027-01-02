// Oracle bone and small seal forms of world 1, as our own lines in a 100 by 100 box. Generated from docs/research/old-forms.json.
// Every form was checked by the linguist (docs/research/OLD-FORMS.md). They are not traced, and no reference font is shipped.
// Do not add a character here before its form is checked there.
export type Old = { oracle: string[]; seal: string[]; /** lines that continue from one form to the next, in the same order */ flows?: boolean };
export const old: Record<string, Old | undefined> = {
  日: { oracle: ['M20 30 Q20 22 30 22 L70 22 Q80 22 80 30 L80 70 Q80 78 70 78 L30 78 Q20 78 20 70 Z', 'M38 50 L62 50'], seal: ['M50 10 Q76 10 76 34 L76 66 Q76 90 50 90 Q24 90 24 66 L24 34 Q24 10 50 10 Z', 'M24 48 L76 48'], flows: true },
  月: { oracle: ['M34 8 Q78 30 74 52 Q70 74 34 94', 'M45 14 L45 87'], seal: ['M20 62 Q18 36 34 20 Q54 4 70 12 Q84 24 76 42 Q68 52 50 56 Q34 72 54 96', 'M22 38 Q42 38 50 56', 'M48 22 Q60 28 60 42'] },
  山: { oracle: ['M12 80 L88 80', 'M32 80 L50 18 L68 80', 'M12 80 L26 34 L39 56', 'M88 80 L74 34 L61 56'], seal: ['M50 10 L50 60', 'M20 42 L20 70 Q20 90 50 90 Q80 90 80 70 L80 42', 'M22 76 L50 60 L78 76'] },
  水: { oracle: ['M58 8 Q38 32 47 48 Q62 64 54 76 Q48 86 40 94', 'M30 20 L25 34', 'M74 20 L69 34', 'M29 66 L23 80', 'M76 66 L70 80'], seal: ['M42 8 Q58 24 54 50 Q50 76 62 94', 'M24 22 Q40 36 26 52', 'M68 14 Q82 32 68 48', 'M32 60 Q22 76 32 90', 'M72 56 Q70 74 82 82'], flows: true },
  人: { oracle: ['M34 8 L50 28 Q62 44 54 58 Q46 72 50 94', 'M46 23 L28 52'], seal: ['M30 8 L30 14 Q30 20 38 20 L60 20 Q76 20 70 36 Q58 62 76 94', 'M42 20 L32 94'] },
  口: { oracle: ['M22 18 L23 70 Q24 80 36 80 L66 80 Q77 80 77 70 L78 18', 'M22 42 L78 42'], seal: ['M24 14 L24 58 Q24 86 50 86 Q76 86 76 58 L76 14', 'M24 38 L76 38'], flows: true },
  大: { oracle: ['M50 8 L50 56', 'M24 46 L50 24 L76 46', 'M34 94 Q36 68 50 56 Q64 68 66 94'], seal: ['M50 8 L50 46', 'M18 36 Q38 32 50 22 Q62 32 82 36', 'M24 92 Q46 72 50 46 Q54 72 76 92'], flows: true },
  小: { oracle: ['M50 18 L50 40', 'M26 56 L25 78', 'M74 56 L75 78'], seal: ['M50 8 L50 94', 'M32 26 Q36 56 22 82', 'M68 26 Q64 56 78 82'] },
  火: { oracle: ['M24 24 Q14 64 50 88 Q86 64 76 24', 'M24 24 L41 48', 'M76 24 L59 48', 'M38 60 L50 14 L62 60'], seal: ['M50 8 L50 48 Q46 76 26 94', 'M50 48 Q56 76 76 94', 'M34 20 Q38 44 26 62', 'M66 20 Q62 44 74 62'] },
  木: { oracle: ['M50 8 L50 94', 'M28 18 L50 40 L72 18', 'M32 84 L50 62 L68 84'], seal: ['M50 8 L50 94', 'M26 18 Q26 42 50 42 Q74 42 74 18', 'M24 86 Q24 54 50 50 Q76 54 76 86'], flows: true },
  林: { oracle: ['M28 10 L28 92', 'M12 20 L28 40 L44 20', 'M15 82 L28 62 L41 82', 'M72 10 L72 92', 'M56 20 L72 40 L88 20', 'M59 82 L72 62 L85 82'], seal: ['M28 10 L28 92', 'M11 20 Q11 42 28 42 Q45 42 45 20', 'M10 84 Q10 54 28 50 Q46 54 46 84', 'M72 10 L72 92', 'M55 20 Q55 42 72 42 Q89 42 89 20', 'M54 84 Q54 54 72 50 Q90 54 90 84'], flows: true },
  明: { oracle: ['M8 36 L42 36 L42 66 L8 66 Z', 'M18 51 L32 51', 'M52 8 Q92 32 88 52 Q84 72 50 94', 'M61 14 L61 87', 'M72 42 L72 60'], seal: ['M26 20 Q40 20 40 34 L40 50 Q40 64 26 64 Q12 64 12 50 L12 34 Q12 20 26 20 Z', 'M12 41 L40 41', 'M54 10 L80 10 Q92 12 92 30 L92 52 Q90 66 70 72 Q52 80 52 96', 'M67 10 L67 73', 'M79 24 L79 54'] },
};
