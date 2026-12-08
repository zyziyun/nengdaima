import { describe, it, expect } from 'vitest';
import { scopeOf } from '../../src/core/search';

describe('out-of-scope notices', () => {
  it.each([
    ['香烟', 'tobacco'], ['能带烟吗', 'tobacco'], ['cigarettes', 'tobacco'], ['tabaco', 'tobacco'],
    ['狗粮', 'pet'], ['dog food', 'pet'], ['comida para gato', 'pet'], ['croquettes', 'pet'],
    ['维生素', 'medicine'], ['vitamins', 'medicine'], ['布洛芬', 'medicine'], ['médicament', 'medicine'], ['药', 'medicine'],
  ])('%s is %s', (q, s) => expect(scopeOf(q)).toBe(s));

  it.each(['中药', '烟熏肉', '月饼', '中成药', 'tea', 'beef jerky', '药材', '腊肉'])('%s is in scope', (q) => expect(scopeOf(q)).toBeNull());
});
