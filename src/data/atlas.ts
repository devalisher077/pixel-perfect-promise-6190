import rawFestivals from './festivals.json';
import rawTranslations from './translations.json';
import rawQuestions from './questions.json';
import months from './months.json';
export type Lang = 'kk' | 'ru' | 'en';
export type Text = Record<Lang, string>;
export const festivals = rawFestivals;
export const questions = rawQuestions;
export const translations: Record<string, Text> = rawTranslations;
export { months };
export const regions = ['central-asia','south-asia','east-asia','southeast-asia','eastern-europe','americas'];
export type Festival = (typeof festivals)[number];
export const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
export function filterFestivals(region?: string, month?: string) { return festivals.filter(f => (!region || region === 'all' || f.region === region) && (!month || month === 'all' || f.months.includes(Number(month)))); }
export function scoreQuiz(answers: Record<string,string>) { return questions.reduce((score,q) => score + Number(answers[q.id] === q.correctId),0); }
export function text(key: string, lang: Lang) { return translations[key]?.[lang] ?? key; }
export const headMeta = (title: string, description: string) => ({ meta: [{title: `${title} · AlemFest`},{name:'description',content:description},{property:'og:title',content:`${title} · AlemFest`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}] });
