// Client-side fuzzy search over the curated list. Matches Chinese names and aliases,
// full pinyin, pinyin initials and English names, with a small typo tolerance.

export interface IndexRow {
  s: string; // slug
  z: string; // Chinese name
  e: string; // English name
  d?: string; // display name in the page's locale
  c: string; // category
  l: string; // label
  w?: string; // one-line reason
  a: string[]; // aliases (Chinese or English)
  p: string[]; // full pinyin of Chinese names
  i: string[]; // pinyin initials of Chinese names
  g?: string[]; // category name and keywords
}

export interface Hit {
  row: IndexRow;
  score: number;
}

const FILLER = [
  '能不能带进美国', '能不能带去美国', '能带进美国吗', '能带去美国吗', '可以带进美国吗', '可以带去美国吗',
  '能不能带', '可以带吗', '能带吗', '让带吗', '带进美国', '带去美国', '入境美国', '美国入境', '美国海关', '海关', '入境', '美国', '过海关',
  'what about', 'how about', 'is it ok to bring', 'is it okay to bring', 'am i allowed to bring', 'can i take', 'can i carry',
  'can i bring', 'can you bring', 'into the us', 'into us', 'to the us', 'to us', 'through customs', 'customs', 'allowed',
  'puis-je apporter', 'peut-on apporter', 'puis je apporter', 'aux etats-unis', 'aux etats unis', 'aux usa', 'a la douane', 'douane', 'autorise',
  'puedo llevar', 'se puede llevar', 'a estados unidos', 'a los estados unidos', 'a ee.uu.', 'a eeuu', 'a usa', 'aduana', 'permitido',
];

/** Lowercase and drop accents so 'thé' matches 'the' and 'té' matches 'te'. */
export const fold = (s: string) => s.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// Words that describe how the food was made or who made it. The rule depends on the food, so drop them.
const MODIFIERS = ['给孩子带的', '给孩子吃的', '孩子吃的', '宝宝吃的', '给孩子的', '妈妈做的', '家里做的', '自己做的', '自家做的', '老家的', '自家', '自制', '手工', '家做', '一点', '一些', 'homemade', 'home made'];

// Traditional characters that show up in food names, mapped to simplified.
const TRAD = '餅饼麵面雞鸡鴨鸭魚鱼蝦虾臘腊腸肠醬酱蘿萝蔔卜薑姜蔥葱參参棗枣黃黄蓮莲銀银燒烧鹹咸葉叶豬猪乾干鮮鲜龍龙筍笋條条涼凉麥麦漿浆鹽盐紅红綠绿蘋苹種种魷鱿貝贝蠔蚝窩窝膠胶藥药頭头餃饺湯汤圓圆絲丝優优鳳凤糰团閘闸雜杂糧粮穀谷餡馅鬆松鍋锅餞饯凍冻熱热螄蛳牛牛滷卤糖糖際际國国葯药蟲虫雙双罐罐乳乳脫脱餐餐飯饭茶茶點点鬱郁貢贡橘橘醃腌燻熏蠶蚕蘇苏東东瑪玛';
const TRAD_MAP = new Map<string, string>();
for (let k = 0; k < TRAD.length; k += 2) TRAD_MAP.set(TRAD[k], TRAD[k + 1]);

// Words too generic to match on their own ('food' must not fuzzy-match 'wood').
const STOP = new Set(['food', 'foods', 'the', 'a', 'an', 'some', 'my', 'of', 'and', 'or', 'with', 'from', 'china', 'chinese', 'de', 'du', 'des', 'la', 'le', 'les', 'el', 'los', 'las', 'y', 'et', 'aliment', 'aliments', 'comida', 'alimento', 'alimentos']);

const HAN = /\p{Script=Han}/u;

// Leading articles ('du thé', 'the mooncake', 'de la sauce'). Stripped as a second try, since 'la' is also pinyin.
const ARTICLES = /^(the|a|an|some|du|de la|de l|des|de|le|la|les|l|un|une|el|los|las|unos|unas|lo)\s+(?=\S)/;
function stripArticles(q: string): string {
  let s = q;
  while (ARTICLES.test(s)) s = s.replace(ARTICLES, '');
  return s;
}

const GENERIC = new Set(['dried', 'dry', 'fresh', 'frozen', 'raw', 'cooked', 'roasted', 'canned', 'packaged', 'sealed', 'instant', 'homemade', 'sec', 'seche', 'seches', 'sechee', 'frais', 'fraiche', 'surgele', 'cru', 'crue', 'cuit', 'seco', 'seca', 'secos', 'secas', 'fresco', 'fresca', 'frescos', 'congelado', 'crudo', 'cocido']);

export function normalize(q: string): string {
  let s = [...fold(q.normalize('NFKC')).normalize('NFC').trim()].map((ch) => TRAD_MAP.get(ch) ?? ch).join('');
  for (const f of FILLER) s = s.split(f).join(' ');
  for (const m of MODIFIERS) s = s.split(m).join(' ');
  s = s.trim()
    .replace(/^(我|请问)?(能不能|可不可以|能|可以|想|要)?带(点|些|一点|一些)?(?=\p{Script=Han}{2})/u, '')
    .replace(/(吗|嘛|呢|吧|么)+[?？]*$/u, '');
  s = s.replace(/[?？!！。，,.、'"“”‘’()（）\[\]【】:：;；/\\-]/g, ' ').replace(/\s+/g, ' ').trim();
  return s;
}

export function levenshtein(a: string, b: string, max = 3): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      cur.push(v);
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

function scoreHan(q: string, names: string[]): number {
  let best = 0;
  for (const n of names) {
    if (!HAN.test(n)) continue;
    if (n === q) best = Math.max(best, 100);
    else if (n.startsWith(q)) best = Math.max(best, 85 - Math.min(10, n.length - q.length));
    else if (n.includes(q)) best = Math.max(best, 70 - Math.min(10, n.length - q.length));
    else if (q.includes(n) && n.length >= 2) best = Math.max(best, 60 + n.length);
    else if (q.length >= 2) {
      const chars = [...q];
      const hit = chars.filter((ch) => n.includes(ch)).length;
      const ratio = hit / chars.length;
      if (ratio >= 0.66) best = Math.max(best, Math.round(35 * ratio));
    }
  }
  return best;
}

function scoreLatin(q: string, row: IndexRow): number {
  const compact = q.replace(/\s+/g, '');
  let best = 0;
  for (const p of row.p) {
    if (p === compact) best = Math.max(best, 95);
    else if (p.startsWith(compact) && compact.length >= 2) best = Math.max(best, 60 + Math.min(15, compact.length * 3));
    else if (compact.length >= 3 && p.includes(compact)) best = Math.max(best, 55);
    else if (compact.length >= 4 && levenshtein(compact, p, 2) <= (compact.length >= 7 ? 2 : 1)) best = Math.max(best, 40);
  }
  if (compact.length >= 2) {
    for (const i of row.i) {
      if (i === compact) best = Math.max(best, 70);
      else if (i.startsWith(compact) && compact.length >= 2) best = Math.max(best, 45);
    }
  }
  const enNames = [row.e, ...row.a.filter((a) => !HAN.test(a))].map(fold);
  for (const name of enNames) {
    if (name === q) best = Math.max(best, 100);
    else if (name.startsWith(q)) best = Math.max(best, 80);
    else if (` ${name} `.includes(` ${q} `)) best = Math.max(best, 75);
    else if (q.length >= 3 && name.includes(q)) best = Math.max(best, 65);
    else {
      const words = name.split(/[^a-z']+/).filter(Boolean);
      const qWords = q.split(' ').filter((w) => w && !STOP.has(w));
      // Words like 'dried' or 'fresh' describe many foods, so they count for little on their own.
      let matched = 0;
      let total = 0;
      for (const qw of qWords) {
        const weight = GENERIC.has(qw) ? 0.25 : 1;
        total += weight;
        if (words.some((w) => w === qw || (qw.length >= 3 && w.startsWith(qw)) || (qw.length >= 4 && levenshtein(qw, w, 2) <= (qw.length >= 7 ? 2 : 1)))) matched += weight;
      }
      if (matched && total) best = Math.max(best, Math.round(55 * (matched / total)));
    }
  }
  return best;
}

export function search(index: IndexRow[], query: string, limit = 20): Hit[] {
  const q = normalize(query);
  if (!q) return [];
  const hasHan = HAN.test(q);
  const bare = stripArticles(q);
  const hits: Hit[] = [];
  for (const row of index) {
    let score = 0;
    if (hasHan) {
      // Mixed input such as "康师傅 noodles": score each part and keep the best.
      const hanPart = [...q].filter((ch) => HAN.test(ch)).join('');
      const latinPart = q.replace(/\p{Script=Han}/gu, ' ').replace(/\s+/g, ' ').trim();
      score = scoreHan(hanPart, [row.z, ...row.a]);
      // A category word such as 中药 or 海鲜 lists that category, below any direct name match.
      if (score < 30 && row.g?.some((g) => g === hanPart)) score = 30;
      if (latinPart) score = Math.max(score, scoreLatin(latinPart, row) - 10);
    } else {
      score = scoreLatin(q, row);
      if (bare !== q) score = Math.max(score, scoreLatin(bare, row));
    }
    if (score >= 25) hits.push({ row, score });
  }
  hits.sort((a, b) => b.score - a.score || a.row.z.length - b.row.z.length);
  return hits.slice(0, limit);
}

/** Things people search for that are not human food. The site does not rule on them. */
export type Scope = 'tobacco' | 'pet' | 'medicine';
const SCOPE: Record<Scope, { han: string[]; hanExact: string[]; latin: string[] }> = {
  tobacco: { han: ['香烟', '烟草', '雪茄', '电子烟', '烟丝', '卷烟'], hanExact: ['烟', '一条烟', '两条烟'], latin: ['cigarette', 'cigarettes', 'cigar', 'cigars', 'tobacco', 'vape', 'vapes', 'e cigarette', 'tabac', 'cigarrillo', 'cigarrillos', 'tabaco', 'puro', 'puros'] },
  pet: { han: ['狗粮', '猫粮', '宠物', '狗零食', '猫零食', '猫条', '狗咬胶'], hanExact: [], latin: ['pet food', 'dog food', 'cat food', 'dog treats', 'cat treats', 'pet treats', 'croquettes', 'nourriture pour chien', 'nourriture pour chat', 'comida para perro', 'comida para gato', 'comida para perros', 'comida para gatos', 'pienso'] },
  medicine: { han: ['西药', '处方药', '维生素', '保健品', '鱼油', '褪黑素', '感冒药', '退烧药', '布洛芬', '钙片'], hanExact: ['药', '药品', '药物'], latin: ['vitamin', 'vitamins', 'medicine', 'medicines', 'medication', 'medications', 'supplement', 'supplements', 'melatonin', 'fish oil', 'ibuprofen', 'medicament', 'medicaments', 'vitamine', 'vitamines', 'complement alimentaire', 'medicamento', 'medicamentos', 'vitamina', 'vitaminas', 'suplemento', 'suplementos'] },
};

export function scopeOf(query: string): Scope | null {
  const q = normalize(query);
  if (!q) return null;
  const padded = ` ${q} `;
  for (const [k, v] of Object.entries(SCOPE) as [Scope, (typeof SCOPE)[Scope]][]) {
    if (v.hanExact.includes(q) || v.han.some((w) => q.includes(w)) || v.latin.some((w) => padded.includes(` ${w} `))) return k;
  }
  return null;
}
