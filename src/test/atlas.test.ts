import { describe, it, expect } from 'vitest';
import { filterFestivals, questions, scoreQuiz, festivals, translations } from '@/data/atlas';
describe('AlemFest requirements',()=>{
 it('filters the same six festivals by region and month',()=>{
  expect(filterFestivals()).toHaveLength(6);
  expect(filterFestivals('southeast-asia','4').map(f=>f.id)).toEqual(['songkran']);
  expect(filterFestivals('east-asia','3').map(f=>f.id)).toEqual(['hanami']);
 });
 it('returns an empty result for a region and month without festivals',()=>expect(filterFestivals('central-asia','8')).toEqual([]));
 it('reset returns all festivals',()=>expect(filterFestivals('all','all')).toHaveLength(6));
 it('scores the five questions independently of language',()=>{
  const correct=Object.fromEntries(questions.map(q=>[q.id,q.correctId]));
  expect(scoreQuiz({})).toBe(0);expect(scoreQuiz(correct)).toBe(5);
  expect(scoreQuiz({...correct,'q-hanami':'b','q-tet':'c'})).toBe(3);
 });
 it('keeps stable question and answer identifiers across all three translations',()=>{
  expect(new Set(questions.map(q=>q.id)).size).toBe(5);
  for(const q of questions){expect(q.options.some(o=>o.id===q.correctId)).toBe(true);for(const lang of ['kk','ru','en'] as const){expect(q.title[lang]).not.toBe('');expect(q.explanation[lang]).not.toBe('');for(const o of q.options)expect(o.text[lang]).not.toBe('');}}
 });
 it('has translated content, two traditions and licensed WebP photos for all six festivals',()=>{
  expect(new Set(festivals.map(f=>f.id)).size).toBe(6);
  for(const f of festivals){expect(f.traditions).toHaveLength(2);expect(f.image.path).toMatch(/^images\/festivals\/.+\.webp$/);expect(f.image.source).toMatch(/^https:\/\//);expect(f.image.license).not.toBe('');for(const lang of ['kk','ru','en'] as const){expect(f.name[lang]).not.toBe('');expect(f.image.alt[lang]).not.toBe('');expect(f.description[lang]).not.toBe('');}}
  for(const value of Object.values(translations))for(const lang of ['kk','ru','en'] as const)expect(value[lang]).not.toBe('');
 });
});
