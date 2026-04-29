import type { Article } from "@/models/types";

interface ArticleListProps {
  articles: Article[];
}

export default function ArticleList({ articles }: ArticleListProps) {
  if (articles.length === 0) {
    return (
      <section className="panel-card">
        <h2>Saved articles</h2>
        <p>No article outlines yet. Generate one to start your first draft.</p>
      </section>
    );
  }

  return (
    <section className="panel-card">
      <h2>Saved articles</h2>
      <div className="article-list">
        {articles.map((article) => (
          <article key={article.id} className="cluster-card">
            <h3>{article.title}</h3>
            <p className="cluster-meta">Keyword: {article.keyword}</p>
            <p className="cluster-meta">Status: {article.status.replace("_", " ")}</p>
            <p>{article.meta_description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
