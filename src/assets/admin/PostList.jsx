import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  subscribeAdminPosts, fetchAdminPost, setPostPublished, removePost, formatPostDate,
  normalizeSearch, postPath,
} from "../../services/postService";
import CreatePostForm from "./CreatePostForm";

const fieldClass = "min-h-[44px] w-full border border-[#DCD4C8] bg-[#FAF8F4] px-3 py-2.5 text-sm text-[#0E2C45] outline-none focus:border-[#926E2F] focus:ring-2 focus:ring-[#B78E46]/20";
const buttonClass = "inline-flex min-h-9 items-center justify-center gap-2 border border-[#B78E46]/35 px-3 py-2 text-xs font-semibold text-[#0E2C45] transition-colors hover:bg-[#F2EEE7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#926E2F] disabled:cursor-wait disabled:opacity-50";
const primaryButton = "inline-flex min-h-9 items-center justify-center gap-2 border border-[#0E2C45] bg-[#0E2C45] px-3 py-2 text-xs font-semibold text-white hover:bg-[#224760] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#926E2F] disabled:cursor-wait disabled:opacity-50";

function Status({ published }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold ${published ? "border-[#BCD6C5] bg-[#F1F8F3] text-[#306047]" : "border-[#DBCEB5] bg-[#F6F1E8] text-[#76591F]"}`}>
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${published ? "bg-[#4B815E]" : "bg-[#B78E46]"}`} />
      {published ? "Publicado" : "Rascunho"}
    </span>
  );
}

export default function PostList() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [pending, setPending] = useState(null);
  const [message, setMessage] = useState(null);
  const [editing, setEditing] = useState(null);
  const dialogRef = useRef(null);
  const locked = useRef(false);

  useEffect(() => {
    setLoading(true);
    setLoadError("");
    return subscribeAdminPosts((items) => {
      setPosts(items);
      setLoading(false);
      setLoadError("");
    }, (error) => {
      console.error("Erro ao carregar publicações:", error);
      setLoadError("Não foi possível carregar as publicações. Verifique a conexão e as permissões do Firestore.");
      setLoading(false);
    });
  }, [retry]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (editing && !dialog.open) dialog.showModal();
    if (!editing && dialog.open) dialog.close();
  }, [editing]);

  const publishedCount = posts.filter(post => post.publicado === true).length;
  const visiblePosts = useMemo(() => {
    const term = normalizeSearch(search);
    return posts.filter(post => {
      const published = post.publicado === true;
      if (filter === "published" && !published) return false;
      if (filter === "draft" && published) return false;
      return !term || normalizeSearch(`${post.titulo || ""} ${post.subtitulo || ""}`).includes(term);
    });
  }, [posts, search, filter]);

  // Aguarda o documento completo antes de montar o editor; se a consulta falhar,
  // não abre um formulário vazio que possa sobrescrever a publicação.
  async function openEdit(post) {
    if (locked.current) return;
    locked.current = true;
    setPending(post.id);
    setMessage(null);
    try {
      const document = await fetchAdminPost(post.id);
      if (!document) {
        setMessage({ error: true, text: "Esta publicação não existe mais. Atualize a listagem." });
        return;
      }
      setEditing(document);
    } catch (error) {
      console.error("Erro ao abrir publicação:", error);
      setMessage({ error: true, text: "Não foi possível abrir a publicação para edição. Verifique a conexão e as permissões." });
    } finally {
      locked.current = false;
      setPending(null);
    }
  }

  async function changeStatus(post) {
    if (locked.current) return;
    const published = post.publicado !== true;
    locked.current = true;
    setPending(post.id);
    setMessage(null);
    try {
      await setPostPublished(post, published);
      setMessage({ error: false, text: published ? "Publicação liberada no site." : "Publicação movida para os rascunhos." });
    } catch (error) {
      console.error(error);
      setMessage({ error: true, text: error?.code ? "Não foi possível alterar o status. Verifique a conexão e as permissões." : error.message || "Não foi possível alterar o status." });
    } finally {
      locked.current = false;
      setPending(null);
    }
  }

  async function handleDelete(post) {
    if (locked.current) return;
    if (!window.confirm(`Excluir permanentemente “${post.titulo || "Sem título"}”? Esta ação não pode ser desfeita.`)) return;
    locked.current = true;
    setPending(post.id);
    setMessage(null);
    try {
      await removePost(post.id);
      setMessage({ error: false, text: "Publicação excluída." });
    } catch (error) {
      console.error(error);
      setMessage({ error: true, text: "Não foi possível excluir a publicação. Tente novamente." });
    } finally {
      locked.current = false;
      setPending(null);
    }
  }

  return (
    <div className="min-w-0 text-[#0E2C45]">
      <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[#B78E46]/25 pb-4 text-sm text-[#526473]">
        <span><strong className="text-[#0E2C45]">{posts.length}</strong> publicações</span>
        <span><strong className="text-[#306047]">{publishedCount}</strong> publicadas</span>
        <span><strong className="text-[#926E2F]">{posts.length - publishedCount}</strong> rascunhos</span>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_160px]">
        <label className="sr-only" htmlFor="aks-post-search">Buscar publicação</label>
        <input id="aks-post-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar por título..." className={fieldClass} />
        <label className="sr-only" htmlFor="aks-post-filter">Filtrar por status</label>
        <select id="aks-post-filter" value={filter} onChange={(event) => setFilter(event.target.value)} className={fieldClass}>
          <option value="all">Todas</option>
          <option value="published">Publicadas</option>
          <option value="draft">Rascunhos</option>
        </select>
      </div>

      {message && (
        <div role={message.error ? "alert" : "status"} className={`mb-4 border px-4 py-3 text-sm leading-relaxed ${message.error ? "border-[#A33B35]/25 bg-[#FFF7F4] text-[#913C35]" : "border-[#BCD6C5] bg-[#F1F8F3] text-[#306047]"}`}>
          {message.text}
        </div>
      )}

      {loading ? (
        <div role="status" className="flex min-h-[130px] items-center justify-center gap-3 text-sm text-[#526473]">
          <span className="h-5 w-5 rounded-full border-2 border-[#B78E46]/25 border-t-[#926E2F] motion-safe:animate-spin" aria-hidden="true" />
          Carregando publicações...
        </div>
      ) : loadError ? (
        <div role="alert" className="border border-[#A33B35]/25 bg-[#FFF7F4] p-4 text-sm leading-relaxed text-[#913C35]">
          <p>{loadError}</p>
          <button className={`${buttonClass} mt-3 bg-white`} type="button" onClick={() => setRetry(previous => previous + 1)}>Tentar novamente</button>
        </div>
      ) : visiblePosts.length === 0 ? (
        <div className="border border-dashed border-[#B78E46]/40 bg-[#FAF8F4] px-5 py-10 text-center">
          <h3 className="font-serif text-xl">{posts.length ? "Nenhuma publicação encontrada" : "Nenhuma publicação cadastrada"}</h3>
          <p className="mt-2 text-sm text-[#526473]">{posts.length ? "Experimente alterar a busca ou o filtro." : "As novas publicações aparecerão aqui automaticamente."}</p>
        </div>
      ) : (
        <ul className="m-0 grid list-none gap-3 p-0">
          {visiblePosts.map(post => {
            const published = post.publicado === true;
            const date = formatPostDate(post.dataAtualizacao || post.dataPublicacao || post.dataCriacao);
            return (
              <li key={post.id} className="min-w-0 border border-[#B78E46]/25 bg-white p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="break-words font-serif text-xl leading-tight text-[#0E2C45]">{post.titulo || "Sem título"}</h3>
                    {post.subtitulo && <p className="mt-2 break-words text-sm leading-relaxed text-[#526473]">{post.subtitulo}</p>}
                    {date && <p className="mt-3 text-xs text-[#526473]">Atualizado em {date}</p>}
                  </div>
                  <Status published={published} />
                </div>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-[#B78E46]/20 pt-4">
                  <button type="button" className={buttonClass} disabled={!!pending} onClick={() => openEdit(post)}>Editar</button>
                  {published && <Link className={buttonClass} to={postPath(post)} target="_blank" rel="noopener noreferrer">Ver no site ↗</Link>}
                  <button type="button" className={published ? buttonClass : primaryButton} disabled={!!pending}
                    onClick={() => changeStatus(post)}>
                    {pending === post.id ? "Aguarde..." : published ? "Despublicar" : "Publicar"}
                  </button>
                  <button type="button" className="inline-flex min-h-9 items-center justify-center border border-[#A33B35]/20 px-3 py-2 text-xs font-semibold text-[#913C35] hover:bg-[#FFF7F4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#913C35] disabled:opacity-50"
                    disabled={!!pending} onClick={() => handleDelete(post)}>Excluir</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <dialog ref={dialogRef} aria-labelledby="aks-edit-post-title"
        onCancel={(event) => event.preventDefault()}
        onClose={() => setEditing(null)}
        className="fixed inset-0 m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-[900px] overflow-y-auto rounded-none border border-[#B78E46]/40 bg-[#FAF8F4] p-0 text-[#0E2C45] shadow-2xl backdrop:bg-[#0E2C45]/65 backdrop:backdrop-blur-sm">
        {editing && (
          <div className="p-4 sm:p-7">
            <h2 id="aks-edit-post-title" className="mb-4 font-serif text-2xl sm:text-3xl">Editar publicação</h2>
            <CreatePostForm key={editing.id} post={editing} editMode onCancel={() => setEditing(null)}
              onSaved={(saved) => {
                setEditing(null);
                setMessage({ error: false, text: saved.publicado ? "Publicação atualizada." : "Rascunho atualizado." });
              }} />
          </div>
        )}
      </dialog>
    </div>
  );
}
