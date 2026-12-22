import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import { filterFestivals, questions, scoreQuiz, festivals, translations } from '@/data/atlas';
describe('AlemFest requirements',()=>{
 it('filters festivals by region and month',()=>{
  expect(filterFestivals()).toHaveLength(11);
  expect(filterFestivals('southeast-asia','4').map(f=>f.id)).toEqual(['songkran']);
  expect(filterFestivals('east-asia','2').map(f=>f.id)).toEqual(['lantern-festival']);
  expect(filterFestivals('east-asia','3').map(f=>f.id)).toEqual(['hanami', 'lantern-festival']);
 });
 it('returns an empty result for a region and month without festivals',()=>expect(filterFestivals('central-asia','8')).toEqual([]));
 it('reset returns all festivals',()=>expect(filterFestivals('all','all')).toEqual(festivals));
 it('scores all questions independently of language',()=>{
  const correct=Object.fromEntries(questions.map(q=>[q.id,q.correctId]));
  expect(scoreQuiz({})).toBe(0);expect(scoreQuiz(correct)).toBe(questions.length);
  expect(scoreQuiz({...correct,'q-hanami':'b','q-tet':'c'})).toBe(questions.length - 2);
 });
 it('keeps stable question and answer identifiers across all three translations',()=>{
  expect(new Set(questions.map(q=>q.id)).size).toBe(questions.length);
  expect(questions.map(q=>q.festivalId).sort()).toEqual(festivals.map(f=>f.id).sort());
  for(const q of questions){expect(q.options.some(o=>o.id===q.correctId)).toBe(true);for(const lang of ['kk','ru','en'] as const){expect(q.title[lang]).not.toBe('');expect(q.explanation[lang]).not.toBe('');for(const o of q.options)expect(o.text[lang]).not.toBe('');}}
 });
 it('has translated content, two traditions and locally stored WebP photos for all festivals',()=>{
  expect(new Set(festivals.map(f=>f.id)).size).toBe(11);
  for(const f of festivals){expect(f.traditions).toHaveLength(2);expect(f.image.path).toMatch(/^images\/festivals\/.+\.webp$/);expect(existsSync(resolve('public', f.image.path))).toBe(true);if (f.image.source) {expect(f.image.source).toMatch(/^https:\/\//);expect(f.image.license).toBeTruthy();}for(const lang of ['kk','ru','en'] as const){expect(f.name[lang]).not.toBe('');expect(f.image.alt[lang]).not.toBe('');expect(f.description[lang]).not.toBe('');}}
  for(const value of Object.values(translations))for(const lang of ['kk','ru','en'] as const)expect(value[lang]).not.toBe('');
 });
 it('shows Chuseok in the autumn filters and keeps all six photos available in each language', () => {
  const chuseok = festivals.find(festival => festival.id === 'chuseok');
  expect(filterFestivals('east-asia', '9').map(festival => festival.id)).toEqual(['chuseok']);
  expect(filterFestivals('east-asia', '10').map(festival => festival.id)).toEqual(['chuseok']);
  expect(chuseok?.gallery).toHaveLength(5);
  if (!chuseok?.gallery) throw new Error('Chuseok photos are missing');
  for (const photo of [chuseok.image, ...chuseok.gallery]) {
   expect(existsSync(resolve('public', photo.path))).toBe(true);
   for (const lang of ['kk', 'ru', 'en'] as const) expect(photo.alt[lang]).toBeTruthy();
  }
 });
 it('includes Ivan Kupala in June and July and serves all eight local images', () => {
  const [kupala] = filterFestivals('eastern-europe', '6');
  expect(kupala?.id).toBe('ivan-kupala');
  expect(filterFestivals('eastern-europe', '7')).toEqual([kupala]);
  expect(filterFestivals('eastern-europe', '8')).toEqual([]);
  expect(kupala?.gallery).toHaveLength(7);
  if (!kupala?.gallery) throw new Error('Ivan Kupala images are missing');
  for (const image of [kupala.image, ...kupala.gallery]) {
   expect(existsSync(resolve('public', image.path))).toBe(true);
   for (const lang of ['kk', 'ru', 'en'] as const) expect(image.alt[lang]).toBeTruthy();
  }
 });
 it('filters Holi separately from Diwali and includes all eight submitted photos', () => {
  const firstMonth = filterFestivals('south-asia', '2');
  expect(firstMonth.map(festival => festival.id)).toEqual(['holi', 'goa-carnival']);
  expect(filterFestivals('south-asia', '3')).toEqual(firstMonth);
  const holi = firstMonth.find(festival => festival.id === 'holi');
  expect(filterFestivals('south-asia', '11').map(festival => festival.id)).toEqual(['diwali']);
  expect(holi?.gallery).toHaveLength(7);
  if (!holi?.gallery) throw new Error('Holi photos are missing');
  for (const photo of [holi.image, ...holi.gallery]) {
   expect(existsSync(resolve('public', photo.path))).toBe(true);
   for (const lang of ['kk', 'ru', 'en'] as const) expect(photo.alt[lang]).toBeTruthy();
  }
 });
 it('ships a binary glTF model and localized model text for every festival', () => {
  const models = festivals.map(festival => festival.model);
  expect(new Set(models.map(model => model.path)).size).toBe(festivals.length);
  for (const model of models) {
   const bytes = readFileSync(resolve('public', model.path));
   expect(bytes.toString('ascii', 0, 4)).toBe('glTF');
   expect(bytes.readUInt32LE(4)).toBe(2);
   expect(bytes.readUInt32LE(8)).toBe(bytes.length);
   for (const lang of ['kk', 'ru', 'en'] as const) {
    expect(model.name[lang]).toBeTruthy();
    expect(model.description[lang]).toBeTruthy();
   }
  }
 });
});
