import DOMPurify from "dompurify";
import {
  collection,
  doc,
  query,
  where,
  limit,
  getDocs,
  getDocFromServer,
  onSnapshot,
  documentId,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/firbase";

const postsCollection = () => collection(db, "posts");

export function sanitizePostHtml(html) {
  return DOMPurify.sanitize(typeof html === "string" ? html : "", {
    ALLOWED_TAGS: [
      "p",
      "h2",
      "h3",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "ul",
      "ol",
      "li",
      "blockquote",
      "a",
      "br",
      "hr",
    ],
    ALLOWED_ATTR: ["href", "title", "start"],
  });
}

export function postPlainText(html) {
  const template = document.createElement("template");
  template.innerHTML = sanitizePostHtml(html);
  // Separa blocos para não juntar palavras no contador.
  template.content
    .querySelectorAll("p,h2,h3,li,blockquote,br")
    .forEach((node) => {
      node.after(document.createTextNode(" "));
    });
  return (template.content.textContent || "").replace(/\s+/g, " ").trim();
}

export function validPostImage(value) {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    return ["https:", "http:"].includes(new URL(value.trim()).protocol);
  } catch {
    return false;
  }
}

function makeSlug(title, id) {
  const base = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${base.slice(0, 110) || "publicacao"}-${id}`;
}

function asDate(value) {
  if (!value) return null;
  const date =
    typeof value.toDate === "function" ? value.toDate() : new Date(value);
  return date instanceof Date && !Number.isNaN(date.getTime()) ? date : null;
}

function timestamp(value) {
  return asDate(value)?.getTime() ?? 0;
}

export function formatPostDate(value) {
  const date = asDate(value);
  return date
    ? new Intl.DateTimeFormat("pt-BR", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "America/Sao_Paulo",
      }).format(date)
    : "";
}

export function postDateTime(value) {
  return asDate(value)?.toISOString() || undefined;
}

export function postReadingMinutes(html) {
  const count = postPlainText(html).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(count / 200));
}

export function postPath(post) {
  return `/blog/${encodeURIComponent(post.slug || post.id)}`;
}

export function normalizeSearch(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function mapSnapshot(snapshot) {
  return snapshot.docs.map((item) => ({ ...item.data(), id: item.id }));
}

// Painel: inclui rascunhos e atualiza automaticamente quando o formulário salva.
export function subscribeAdminPosts(onData, onError) {
  return onSnapshot(
    postsCollection(),
    (snapshot) => {
      const items = mapSnapshot(snapshot);
      items.sort(
        (a, b) =>
          timestamp(b.dataAtualizacao || b.dataCriacao || b.dataPublicacao) -
          timestamp(a.dataAtualizacao || a.dataCriacao || a.dataPublicacao),
      );
      onData(items);
    },
    onError,
  );
}

// Edição: consulte o documento completo e mais recente, pelo ID do Firestore.
export async function fetchAdminPost(id) {
  if (typeof id !== "string" || !id.trim())
    throw new Error("Publicação sem ID válido.");
  const snapshot = await getDocFromServer(doc(db, "posts", id));
  if (!snapshot.exists()) return null;
  return { ...snapshot.data(), id: snapshot.id };
}

// Público: nunca consulta todos os documentos para filtrar no navegador.
export async function fetchPublishedPosts() {
  const snapshot = await getDocs(
    query(postsCollection(), where("publicado", "==", true)),
  );
  return mapSnapshot(snapshot).sort(
    (a, b) => timestamp(b.dataPublicacao) - timestamp(a.dataPublicacao),
  );
}

export async function fetchPublishedPost(slug) {
  if (!slug) return null;
  const snapshot = await getDocs(
    query(
      postsCollection(),
      where("publicado", "==", true),
      where("slug", "==", slug),
      limit(1),
    ),
  );
  if (!snapshot.empty) return mapSnapshot(snapshot)[0];

  // Compatibilidade com documentos antigos que não tenham slug.
  if (
    slug.includes("/") ||
    slug === "." ||
    slug === ".." ||
    /^__.*__$/.test(slug)
  )
    return null;
  const byId = await getDocs(
    query(
      postsCollection(),
      where("publicado", "==", true),
      where(documentId(), "==", slug),
      limit(1),
    ),
  );
  return byId.empty ? null : mapSnapshot(byId)[0];
}

export function validatePost(data, published) {
  if (!String(data.titulo || "").trim()) {
    return "Informe um título para salvar a publicação.";
  }
  if (
    published &&
    (!String(data.subtitulo || "").trim() || !postPlainText(data.conteudo))
  ) {
    return "Preencha o subtítulo e o conteúdo antes de publicar.";
  }
  if (
    String(data.imagemCapa || "").trim() &&
    !validPostImage(data.imagemCapa)
  ) {
    return "Informe uma URL HTTP ou HTTPS válida para a imagem ou deixe o campo em branco.";
  }
  return "";
}

export async function savePost(fields, published, existingPost = null) {
  if (
    existingPost !== null &&
    (typeof existingPost.id !== "string" || !existingPost.id.trim())
  ) {
    throw new Error("Não foi possível identificar a publicação a editar.");
  }
  const data = {
    titulo: String(fields.titulo || "").trim(),
    subtitulo: String(fields.subtitulo || "").trim(),
    conteudo: sanitizePostHtml(fields.conteudo),
    imagemCapa: String(fields.imagemCapa || "").trim() || null,
  };
  const invalid = validatePost(data, published);
  if (invalid) throw new Error(invalid);

  const ref = existingPost?.id
    ? doc(db, "posts", existingPost.id)
    : doc(postsCollection());
  const payload = {
    ...data,
    slug: existingPost?.slug || makeSlug(data.titulo, ref.id),
    publicado: published,
    dataPublicacao: published
      ? existingPost?.publicado === true && existingPost.dataPublicacao
        ? existingPost.dataPublicacao
        : serverTimestamp()
      : null,
    dataAtualizacao: serverTimestamp(),
  };
  if (existingPost?.id) {
    await updateDoc(ref, payload);
  } else {
    await setDoc(ref, { ...payload, dataCriacao: serverTimestamp() });
  }
  return { id: ref.id, slug: payload.slug, publicado: published };
}

// Altera apenas o status; não sobrescreve o conteúdo existente.
export async function setPostPublished(post, published) {
  if (published) {
    const invalid = validatePost(post, true);
    if (invalid) throw new Error(invalid + " Use a opção Editar.");
  }
  await updateDoc(doc(db, "posts", post.id), {
    publicado: published,
    dataPublicacao: published
      ? post.publicado === true && post.dataPublicacao
        ? post.dataPublicacao
        : serverTimestamp()
      : null,
    dataAtualizacao: serverTimestamp(),
    slug: post.slug || makeSlug(String(post.titulo || "Publicação"), post.id),
  });
}

export async function removePost(id) {
  await deleteDoc(doc(db, "posts", id));
}
