import {expect, test} from 'bun:test';
import {groupTranslations, selectArticleVariants} from './article-translations';

const original = {id:'crew', data:{lang:'en', published:true}};
const spanish = {id:'crew/es', data:{lang:'es', published:true, translationOf:'crew'}};

test('groups translations after their original regardless of input order', () => {
  expect(groupTranslations([spanish, original])).toEqual([[original, spanish]]);
});
test('hides drafts in production but includes them in preview', () => {
  const draft = {...spanish, data:{...spanish.data, published:false}};
  expect(groupTranslations([original, draft])).toEqual([[original]]);
  expect(groupTranslations([original, draft], true)).toEqual([[original, draft]]);
});
test('rejects missing originals, chains, repeated languages and unexpected routes', () => {
  expect(()=>groupTranslations([spanish])).toThrow();
  expect(()=>groupTranslations([original, spanish, {id:'other',data:{lang:'en',published:true,translationOf:'crew/es'}}])).toThrow();
  expect(()=>groupTranslations([original,{...spanish,data:{...spanish.data,lang:'en'}}])).toThrow();
  expect(()=>groupTranslations([original,{...spanish,id:'wrong'}])).toThrow();
});
test('does not expose a draft original through a published translation', () => {
  expect(()=>groupTranslations([{...original,data:{...original.data,published:false}},spanish])).toThrow();
});
test('chooses one matching version per group, preferring the original', () => {
  const entries = [
    {id:'crew',group:'crew',lang:'en',tags:['cli']},
    {id:'crew/es',group:'crew',lang:'es',tags:['cli']},
    {id:'other',group:'other',lang:'en',tags:['react'],archived:true},
  ];
  const filters = {languages:[],tags:[],statuses:[]};
  expect(selectArticleVariants(entries,filters)).toEqual(['crew','other']);
  expect(selectArticleVariants(entries,{...filters,languages:['es']})).toEqual(['crew/es']);
  expect(selectArticleVariants(entries,{...filters,languages:['es','en']})).toEqual(['crew','other']);
  expect(selectArticleVariants(entries,{...filters,tags:['react'],statuses:['current']})).toEqual([]);
});
