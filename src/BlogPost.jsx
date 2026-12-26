import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "./assets/navbar";
import Footer from "./assets/footer";
import PostCover from "./components/PostCover";
import {
  fetchPublishedPost,
  sanitizePostHtml,
  formatPostDate,
  postDateTime,
  postReadingMinutes,
} from "./services/postService";
import "./blog.css";

export default function BlogPost() {
  const { slug } = useParams();
  const [result, setResult] = useState({
    slug: null,
    post: null,
    error: "",
    loading: true,
  });
  const [retry, setRetry] = useState(0);
  // Evita mostrar o artigo anterior durante uma mudança de rota.
  const loading = result.slug !== slug || result.loading;
  const post = loading ? null : result.post;
  const error = loading ? "" : result.error;

  useEffect(() => {
    let active = true;
    setResult({ slug, post: null, error: "", loading: true });
    fetchPublishedPost(slug)
      .then((item) => {
        if (active) setResult({ slug, post: item, error: "", loading: false });
      })
      .catch((err) => {
        console.error("Erro ao carregar publicação:", err);
        if (active)
          setResult({
            slug,
            post: null,
            error:
              "Não foi possível carregar esta publicação. Tente novamente.",
            loading: false,
          });
      });
    return () => {
      active = false;
    };
  }, [slug, retry]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = post
      ? `${post.titulo} | AKS Vistos e Viagens`
      : "Publicação | AKS Vistos e Viagens";
    return () => {
      document.title = previousTitle;
    };
  }, [post]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  return (
    <div className="aks-blog-page">
      <Navbar />
      <main className="aks-blog-main">
        <div className="aks-blog-shell aks-blog-article-shell">
          <nav aria-label="Localização" className="aks-blog-article-nav">
            <Link to="/blog">← Voltar ao guia do viajante</Link>
          </nav>

          {loading ? (
            <div role="status" className="aks-blog-feedback">
              <span className="aks-blog-spinner" aria-hidden="true" />{" "}
              Carregando publicação...
            </div>
          ) : error ? (
            <div role="alert" className="aks-blog-feedback aks-blog-error">
              <p>{error}</p>
              <button
                className="aks-blog-button"
                type="button"
                onClick={() => setRetry((value) => value + 1)}
              >
                Tentar novamente
              </button>
            </div>
          ) : !post ? (
            <div className="aks-blog-feedback aks-blog-empty">
              <h1>Publicação indisponível</h1>
              <p>Este artigo não existe ou não está mais disponível.</p>
              <Link className="aks-blog-button" to="/blog">
                Ver outros artigos
              </Link>
            </div>
          ) : (
            <article className="aks-blog-article">
              <header className="aks-blog-article-heading">
                <div className="aks-blog-meta">
                  {formatPostDate(post.dataPublicacao) && (
                    <time dateTime={postDateTime(post.dataPublicacao)}>
                      {formatPostDate(post.dataPublicacao)}
                    </time>
                  )}
                  <span>
                    {postReadingMinutes(post.conteudo)} min de leitura
                  </span>
                </div>
                <h1>{post.titulo}</h1>
                {post.subtitulo && <p>{post.subtitulo}</p>}
              </header>
              <PostCover
                src={post.imagemCapa}
                className="aks-blog-article-cover"
              />
              <div
                className="aks-blog-article-body"
                dangerouslySetInnerHTML={{
                  __html: sanitizePostHtml(post.conteudo),
                }}
              />
              <footer className="aks-blog-article-footer">
                <div>
                  <strong>AKS Vistos e Viagens</strong>
                  {formatPostDate(post.dataAtualizacao) && (
                    <p>Atualizado em {formatPostDate(post.dataAtualizacao)}</p>
                  )}
                </div>
                <Link to="/blog" className="aks-blog-button">
                  Outras publicações
                </Link>
              </footer>
            </article>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
