import {matchesArticleFilters, type ArticleFilters} from './articles';

type TranslatableArticle = {
  id: string;
  data: {lang: string; published: boolean; translationOf?: string};
};

export const ARTICLE_LANGUAGE_NAMES: Record<string, string> = {en:'English', es:'Español'};

/** Originals keep their existing IDs; translations live at <original>/<language>. */
export function groupTranslations<T extends TranslatableArticle>(articles: T[], includeDrafts = false): T[][] {
  const byId = new Map(articles.map(article => [article.id, article]));
  const groups = new Map<string, T[]>();
  for (const article of articles) {
    if (!article.data.translationOf) groups.set(article.id, [article]);
  }
  for (const article of articles) {
    const reference = article.data.translationOf;
    if (!reference) continue;
    const original = byId.get(reference);
    if (!original || original.data.translationOf) throw new Error(`Invalid translationOf in ${article.id}: ${reference}`);
    const group = groups.get(reference)!;
    if (group.some(item => item.data.lang === article.data.lang)) throw new Error(`Duplicate language in ${reference}: ${article.data.lang}`);
    if (article.id !== `${reference}/${article.data.lang}`) throw new Error(`Translation ${article.id} must live at ${reference}/${article.data.lang}`);
    if (article.data.published && !original.data.published) throw new Error(`Publish ${reference} before its translation ${article.id}`);
    group.push(article);
  }
  return [...groups.values()].map(group => group.filter(article => includeDrafts || article.data.published)).filter(group => group.length > 0);
}

/** Input is ordered original-first within each group. */
export function selectArticleVariants(entries: {id:string; group:string; lang:string; tags:string[]; archived?:boolean}[], filters:ArticleFilters): string[] {
  const seen = new Set<string>();
  return entries.filter(entry => {
    if (seen.has(entry.group) || !matchesArticleFilters(entry, filters)) return false;
    seen.add(entry.group);
    return true;
  }).map(entry => entry.id);
}
