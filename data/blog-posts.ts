/** Add only human-reviewed, published articles with verified authors and dates. */
export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  author: string;
  datePublished: string;
  dateModified: string;
  image: string;
  paragraphs: string[];
};

export const blogPosts: BlogPost[] = [];
