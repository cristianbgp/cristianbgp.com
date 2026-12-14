import type { CollectionEntry } from "astro:content";

type Post = CollectionEntry<"articles">;

export function relatedArticles(current: Post, groups: Post[][]) {
  const tags = new Set(current.data.tags);
  return groups
    .filter(group => !group[0].data.archived && !group.some(post => post.id === current.id))
    .flatMap(group => {
      const visible = group.filter(({ data }) => data.published && !data.archived);
      const post = visible.find(({ data }) => data.lang === current.data.lang) ?? visible[0];
      if (!post) return [];
      const overlap = post.data.tags.filter(tag => tags.has(tag)).length;
      return overlap ? [{ post, overlap }] : [];
    })
    .sort((a, b) =>
      Number(b.post.data.lang === current.data.lang) - Number(a.post.data.lang === current.data.lang) ||
      b.overlap - a.overlap ||
      b.post.data.date.valueOf() - a.post.data.date.valueOf()
    )
    .slice(0, 2)
    .map(({ post }) => ({
      href: `/articles/${post.id}/`,
      title: post.data.title,
      lang: post.data.lang,
    }));
}
