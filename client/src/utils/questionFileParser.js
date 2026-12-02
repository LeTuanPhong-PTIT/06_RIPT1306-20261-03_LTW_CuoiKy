import * as XLSX from 'xlsx';

const LETTERS = ['A', 'B', 'C', 'D'];

export const parseQuestionFile = async (file) => {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });

  return rows
    .filter((row) => String(row.content || '').trim() && String(row.optionA || '').trim() && String(row.optionB || '').trim())
    .map((row, idx) => {
      const options = [row.optionA, row.optionB, row.optionC, row.optionD]
        .map((v) => String(v || '').trim())
        .filter(Boolean);

      const correctTokens = String(row.correct || 'A')
        .toUpperCase()
        .split(/[,|;\s]+/)
        .map((token) => LETTERS.indexOf(token.trim()))
        .filter((i) => i >= 0 && i < options.length);

      const uniqueCorrect = [...new Set(correctTokens)].sort((a, b) => a - b);
      const rawDiff = String(row.difficulty || 'medium').trim().toLowerCase();

      return {
        id: `q-file-${Date.now()}-${idx}`,
        content: String(row.content).trim(),
        type: uniqueCorrect.length > 1 ? 'multiple' : 'single',
        options,
        correctAnswers: uniqueCorrect.length > 0 ? uniqueCorrect : [0],
        difficulty: ['easy', 'medium', 'hard'].includes(rawDiff) ? rawDiff : 'medium',
      };
    });
};
