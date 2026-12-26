import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "./assets/navbar";
import Footer from "./assets/footer";
import PostCover from "./components/PostCover";
import {
  fetchPublishedPosts,
  formatPostDate,
  postDateTime,
  postReadingMinutes,
  normalizeSearch,
  postPath,
  validPostImage,
} from "./services/postService";
import "./blog.css";

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 12h15m-6-6 6 6-6 6" />
    </svg>
  );
}

function Meta({ post }) {
  const date = formatPostDate(post.dataPublicacao);
  return (
    <div className="aks-blog-meta">
      {date && <time dateTime={postDateTime(post.dataPublicacao)}>{date}</time>}
      <span>{postReadingMinutes(post.conteudo)} min de leitura</span>
    </div>
  );
}

function PostCard({ post, featured = false }) {
  const cover = validPostImage(post.imagemCapa);
  return (
    <article className={`aks-blog-card ${featured ? "aks-blog-featured" : ""}`}>
      <Link
        to={postPath(post)}
        className={`aks-blog-card-link ${featured && cover ? "aks-blog-featured-cover" : ""}`}
      >
        <PostCover
          src={post.imagemCapa}
          className="aks-blog-card-image"
          lazy={!featured}
        />
        <div className="aks-blog-card-copy">
          <Meta post={post} />
          <h2>{post.titulo}</h2>
          {post.subtitulo && <p>{post.subtitulo}</p>}
          <span className="aks-blog-read">
            Ler publicação <Arrow />
          </span>
        </div>
      </Link>
    </article>
  );
}

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(9);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Guia do viajante | AKS Vistos e Viagens";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    fetchPublishedPosts()
      .then((items) => {
        if (active) setPosts(items);
      })
      .catch((err) => {
        console.error("Erro ao carregar o blog:", err);
        if (active)
          setError(
            "Não foi possível carregar as publicações. Por favor, tente novamente.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [retry]);

  const filtered = useMemo(() => {
    const term = normalizeSearch(search);
    return term
      ? posts.filter((post) =>
          normalizeSearch(
            `${post.titulo || ""} ${post.subtitulo || ""}`,
          ).includes(term),
        )
      : posts;
  }, [posts, search]);
  const featured = !search.trim() ? filtered[0] : null;
  const remaining = featured ? filtered.slice(1) : filtered;

  return (
    <div className="aks-blog-page">
      <Navbar />
      <main className="aks-blog-main">
        <header className="aks-blog-hero">
          <div className="aks-blog-shell aks-blog-hero-inner">
            <div className="aks-blog-hero-copy">
              <div className="aks-blog-brand">
                <span aria-hidden="true" /> AKS Vistos e Viagens
              </div>
              <h1>Guia do viajante</h1>
              <p>
                Informações sobre vistos, documentação e viagens internacionais
                para planejar sua próxima jornada.
              </p>
            </div>
            <div className="aks-blog-search">
              <label htmlFor="aks-blog-search">Encontre uma publicação</label>
              <div className="aks-blog-search-field">
                <svg
                  aria-hidden="true"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                >
                  <circle cx="10.5" cy="10.5" r="6.5" />
                  <path d="m16 16 5 5" />
                </svg>
                <input
                  id="aks-blog-search"
                  type="search"
                  placeholder="Buscar por assunto..."
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setVisibleCount(9);
                  }}
                />
              </div>
            </div>
          </div>
        </header>

        <section
          className="aks-blog-shell aks-blog-listing"
          aria-label="Publicações"
        >
          {loading ? (
            <div role="status" className="aks-blog-feedback">
              <span className="aks-blog-spinner" aria-hidden="true" />{" "}
              Carregando publicações...
            </div>
          ) : error ? (
            <div role="alert" className="aks-blog-feedback aks-blog-error">
              <p>{error}</p>
              <button
                type="button"
                className="aks-blog-button"
                onClick={() => setRetry((value) => value + 1)}
              >
                Tentar novamente
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="aks-blog-feedback aks-blog-empty">
              <h2>
                {posts.length
                  ? "Nenhum artigo encontrado"
                  : "Nenhuma publicação disponível"}
              </h2>
              <p>
                {posts.length
                  ? "Tente buscar por outro assunto."
                  : "Novos artigos aparecerão aqui assim que forem publicados."}
              </p>
              {posts.length > 0 && (
                <button
                  type="button"
                  className="aks-blog-button"
                  onClick={() => {
                    setSearch("");
                    setVisibleCount(9);
                  }}
                >
                  Limpar busca
                </button>
              )}
            </div>
          ) : (
            <>
              {featured && (
                <section
                  aria-label="Publicação mais recente"
                  className="aks-blog-featured-section"
                >
                  <PostCard post={featured} featured />
                </section>
              )}
              {remaining.length > 0 && (
                <>
                  <div className="aks-blog-section-heading">
                    <h2>
                      {search.trim()
                        ? "Resultados da busca"
                        : "Mais publicações"}
                    </h2>
                    <span>
                      {remaining.length}{" "}
                      {remaining.length === 1 ? "artigo" : "artigos"}
                    </span>
                  </div>
                  <div className="aks-blog-grid">
                    {remaining.slice(0, visibleCount).map((post) => (
                      <PostCard key={post.id} post={post} />
                    ))}
                  </div>
                  {visibleCount < remaining.length && (
                    <div className="aks-blog-more">
                      <button
                        type="button"
                        className="aks-blog-button"
                        onClick={() => setVisibleCount((value) => value + 9)}
                      >
                        Ver mais publicações
                      </button>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
