import React, { useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder } from "@tiptap/extensions";
import DOMPurify from "dompurify";
import { collection, doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase/firbase";
import "./createPostForm.css";

const COLLECTION = "posts";
const emptyFields = { titulo: "", subtitulo: "", imagemCapa: "" };
const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    codeBlock: false,
    code: false,
    link: { openOnClick: false },
  }),
  Placeholder.configure({
    placeholder: "Comece a escrever sua publicação aqui...",
  }),
];

const icons = {
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  edit: "m15 5 4 4M4 20l5-1L20 8a2.8 2.8 0 0 0-4-4L5 15l-1 5Z",
  image: "M4 4h16v16H4zM4 16l5-5 5 5 3-3 3 3M8 8h.01",
  check: "m5 12 4 4L19 6",
  send: "m21 3-6 18-4-8-8-4 18-6ZM11 13 21 3",
  bullet: "M9 6h12M9 12h12M9 18h12M3 6h.01M3 12h.01M3 18h.01",
  numbered:
    "M10 6h11M10 12h11M10 18h11M3 5l2-1v4M3 8h4M3 11c3-2 5 1 0 4h4M3 17h4l-2 2c3 0 3 3-2 2",
  quote: "M4 10h6v7H4v-7c0-4 2-5 5-6M14 10h6v7h-6v-7c0-4 2-5 5-6",
  undo: "m9 5-5 5 5 5M4 10h10a5 5 0 0 1 0 10h-2",
  redo: "m15 5 5 5-5 5M20 10H10a5 5 0 0 0 0 10h2",
  link: "M10 13a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-2 2M14 11a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l2-2",
};
function Icon({ name, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icons[name]} />
    </svg>
  );
}

function safeHtml(html) {
  return DOMPurify.sanitize(html, {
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
function validUrl(value) {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}
function makeSlug(title, id) {
  const slug = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${slug.slice(0, 110) || "publicacao"}-${id}`;
}

function Tool({ label, active, disabled, onClick, children }) {
  return (
    <button
      type="button"
      className="aks-post-tool"
      title={label}
      aria-label={label}
      aria-pressed={active === undefined ? undefined : active}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function Toolbar({ editor, disabled }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e
        ? {
            bold: e.isActive("bold"),
            italic: e.isActive("italic"),
            underline: e.isActive("underline"),
            h2: e.isActive("heading", { level: 2 }),
            h3: e.isActive("heading", { level: 3 }),
            bullet: e.isActive("bulletList"),
            ordered: e.isActive("orderedList"),
            quote: e.isActive("blockquote"),
            link: e.isActive("link"),
            undo: e.can().undo(),
            redo: e.can().redo(),
          }
        : null,
  });

  if (!editor || !state) return null;
  const command = (fn) => () => fn(editor.chain().focus()).run();
  const link = () => {
    const previous = editor.getAttributes("link").href || "";
    const url = window.prompt(
      "Endereço do link (https://...). Deixe vazio para remover.",
      previous,
    );
    if (url === null) return;
    if (!url.trim()) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    if (!validUrl(url.trim())) {
      window.alert("Informe um endereço HTTP ou HTTPS válido.");
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  };
  return (
    <div
      className="aks-post-toolbar"
      role="group"
      aria-label="Formatação do texto"
    >
      <div className="aks-post-tools">
        <Tool
          label="Parágrafo"
          active={!(state.h2 || state.h3)}
          disabled={disabled}
          onClick={command((c) => c.setParagraph())}
        >
          ¶
        </Tool>
        <Tool
          label="Título de seção"
          active={state.h2}
          disabled={disabled}
          onClick={command((c) => c.toggleHeading({ level: 2 }))}
        >
          H2
        </Tool>
        <Tool
          label="Subtítulo de seção"
          active={state.h3}
          disabled={disabled}
          onClick={command((c) => c.toggleHeading({ level: 3 }))}
        >
          H3
        </Tool>
      </div>
      <div className="aks-post-tools">
        <Tool
          label="Negrito"
          active={state.bold}
          disabled={disabled}
          onClick={command((c) => c.toggleBold())}
        >
          <b>B</b>
        </Tool>
        <Tool
          label="Itálico"
          active={state.italic}
          disabled={disabled}
          onClick={command((c) => c.toggleItalic())}
        >
          <i>I</i>
        </Tool>
        <Tool
          label="Sublinhado"
          active={state.underline}
          disabled={disabled}
          onClick={command((c) => c.toggleUnderline())}
        >
          <u>U</u>
        </Tool>
      </div>
      <div className="aks-post-tools">
        <Tool
          label="Lista com marcadores"
          active={state.bullet}
          disabled={disabled}
          onClick={command((c) => c.toggleBulletList())}
        >
          <Icon name="bullet" />
        </Tool>
        <Tool
          label="Lista numerada"
          active={state.ordered}
          disabled={disabled}
          onClick={command((c) => c.toggleOrderedList())}
        >
          <Icon name="numbered" />
        </Tool>
        <Tool
          label="Citação"
          active={state.quote}
          disabled={disabled}
          onClick={command((c) => c.toggleBlockquote())}
        >
          <Icon name="quote" />
        </Tool>
        <Tool
          label="Inserir ou remover link"
          active={state.link}
          disabled={disabled}
          onClick={link}
        >
          <Icon name="link" />
        </Tool>
      </div>
      <div className="aks-post-tools aks-post-history">
        <Tool
          label="Desfazer"
          disabled={disabled || !state.undo}
          onClick={command((c) => c.undo())}
        >
          <Icon name="undo" />
        </Tool>
        <Tool
          label="Refazer"
          disabled={disabled || !state.redo}
          onClick={command((c) => c.redo())}
        >
          <Icon name="redo" />
        </Tool>
      </div>
    </div>
  );
}

// Cadastro independente, compatível com o <Form /> do painel atual.
export default function CreatePostForm({ onSaved }) {
  const [fields, setFields] = useState(emptyFields);
  const [mode, setMode] = useState("write");
  const [words, setWords] = useState(0);
  const [saving, setSaving] = useState(null);
  const busy = useRef(false);
  const [feedback, setFeedback] = useState(null);
  const [previewImageError, setPreviewImageError] = useState(false);
  const editor = useEditor({
    extensions,
    content: "",
    editorProps: {
      attributes: {
        class: "aks-post-richtext",
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": "Conteúdo da publicação",
      },
    },
    onUpdate: ({ editor: e }) => {
      setWords(e.getText().trim().split(/\s+/).filter(Boolean).length);
    },
  });

  const change = (key) => (event) => {
    setFields((previous) => ({ ...previous, [key]: event.target.value }));
    setFeedback(null);
    if (key === "imagemCapa") setPreviewImageError(false);
  };

  async function save(published) {
    if (busy.current || !editor) return;
    const titulo = fields.titulo.trim();
    const subtitulo = fields.subtitulo.trim();
    const imagemCapa = fields.imagemCapa.trim();
    if (!titulo || (published && (!subtitulo || !editor.getText().trim()))) {
      setMode("write");
      setFeedback({
        error: true,
        message: published
          ? "Preencha o título, o subtítulo e o conteúdo antes de publicar."
          : "Informe um título para salvar o rascunho.",
      });
      return;
    }
    if (imagemCapa && !validUrl(imagemCapa)) {
      setMode("write");
      setFeedback({
        error: true,
        message:
          "Informe um endereço HTTP ou HTTPS válido para a imagem ou deixe-o em branco.",
      });
      return;
    }

    busy.current = true;
    setSaving(published ? "publish" : "draft");
    setFeedback(null);
    editor.setEditable(false);
    let saved;
    try {
      const ref = doc(collection(db, COLLECTION));
      const payload = {
        titulo,
        subtitulo,
        conteudo: safeHtml(editor.getHTML()),
        imagemCapa: imagemCapa || null,
        slug: makeSlug(titulo, ref.id),
        publicado: published,
        dataPublicacao: published ? serverTimestamp() : null,
        dataCriacao: serverTimestamp(),
        dataAtualizacao: serverTimestamp(),
      };
      await setDoc(ref, payload);
      saved = { id: ref.id, publicado: published };
      setFields(emptyFields);
      editor.commands.clearContent();
      setWords(0);
      setMode("write");
      setPreviewImageError(false);
      setFeedback({
        error: false,
        message: published
          ? "Publicação salva e marcada como publicada."
          : "Rascunho salvo com sucesso.",
      });
    } catch (error) {
      console.error("Erro ao salvar publicação:", error);
      setFeedback({
        error: true,
        message:
          "Não foi possível salvar a publicação. Verifique a conexão e as permissões e tente novamente.",
      });
    } finally {
      editor.setEditable(true);
      busy.current = false;
      setSaving(null);
    }
    if (saved) onSaved?.(saved);
  }

  const preview = mode === "preview";
  const cover = fields.imagemCapa.trim();
  return (
    <form
      className="aks-post-form"
      onSubmit={(event) => {
        event.preventDefault();
        save(true);
      }}
      noValidate
    >
      <div className="aks-post-top">
        <div
          className="aks-post-tabs"
          role="group"
          aria-label="Modo de visualização"
        >
          <button
            type="button"
            aria-pressed={!preview}
            disabled={!!saving}
            onClick={() => setMode("write")}
          >
            <Icon name="edit" /> Escrever
          </button>
          <button
            type="button"
            aria-pressed={preview}
            disabled={!!saving}
            onClick={() => setMode("preview")}
          >
            <Icon name="eye" /> Prévia
          </button>
        </div>
        <span className="aks-post-word-count">
          {words} {words === 1 ? "palavra" : "palavras"}
        </span>
      </div>

      <div hidden={preview}>
        <div className="aks-post-paper">
          <label className="aks-post-label" htmlFor="aks-post-title">
            Título <span>*</span>
          </label>
          <textarea
            className="aks-post-title-input"
            id="aks-post-title"
            rows={2}
            placeholder="Dê um título à sua publicação"
            maxLength={140}
            required
            value={fields.titulo}
            onChange={change("titulo")}
            disabled={!!saving}
          />
          <label className="aks-post-label" htmlFor="aks-post-subtitle">
            Subtítulo <span>*</span>
          </label>
          <textarea
            className="aks-post-subtitle-input"
            id="aks-post-subtitle"
            placeholder="Uma breve introdução ao assunto..."
            maxLength={300}
            required
            rows={2}
            value={fields.subtitulo}
            onChange={change("subtitulo")}
            disabled={!!saving}
          />
        </div>
        <div className="aks-post-content-head">
          <span className="aks-post-label">
            Conteúdo <span>*</span>
          </span>
        </div>
        <div className="aks-post-editor">
          <Toolbar editor={editor} disabled={!!saving} />
          <EditorContent editor={editor} />
        </div>

        <details className="aks-post-cover">
          <summary>
            <span className="aks-post-cover-icon">
              <Icon name="image" size={22} />
            </span>
            <span className="aks-post-cover-copy">
              <strong>Imagem de capa</strong>
              <small>Opcional · a publicação pode ser apenas texto</small>
            </span>
            <span className="aks-post-cover-chevron" aria-hidden="true">
              +
            </span>
          </summary>
          <div className="aks-post-cover-fields">
            <label className="aks-post-label" htmlFor="aks-post-image">
              URL da imagem
            </label>
            <input
              id="aks-post-image"
              className="aks-post-image-input"
              type="url"
              placeholder="https://..."
              value={fields.imagemCapa}
              onChange={change("imagemCapa")}
              disabled={!!saving}
            />
          </div>
        </details>
      </div>

      {preview && (
        <article className="aks-post-preview">
          {cover && validUrl(cover) && !previewImageError && (
            <img
              className="aks-post-preview-cover"
              src={cover}
              alt=""
              onError={() => setPreviewImageError(true)}
            />
          )}
          {cover && (!validUrl(cover) || previewImageError) && (
            <p className="aks-post-preview-warning">
              Não foi possível visualizar a imagem de capa.
            </p>
          )}
          <header className="aks-post-preview-header">
            <h1>{fields.titulo || "Título da publicação"}</h1>
            <p>{fields.subtitulo || "Seu subtítulo aparecerá aqui."}</p>
          </header>
          {words > 0 ? (
            <div
              className="aks-post-richtext aks-post-preview-body"
              dangerouslySetInnerHTML={{
                __html: safeHtml(editor?.getHTML() || ""),
              }}
            />
          ) : (
            <p className="aks-post-preview-empty">
              O conteúdo da publicação aparecerá aqui.
            </p>
          )}
        </article>
      )}

      {feedback && (
        <div
          role={feedback.error ? "alert" : "status"}
          className={`aks-post-feedback ${feedback.error ? "is-error" : "is-success"}`}
        >
          {!feedback.error && <Icon name="check" />} {feedback.message}
        </div>
      )}

      <div className="aks-post-actions">
        <button
          type="button"
          className="aks-post-draft"
          disabled={!!saving || !editor}
          onClick={() => save(false)}
        >
          {saving === "draft" ? "Salvando..." : "Salvar rascunho"}
        </button>
        <button
          type="submit"
          className="aks-post-publish"
          disabled={!!saving || !editor}
        >
          <Icon name="send" />{" "}
          {saving === "publish" ? "Publicando..." : "Publicar"}
        </button>
      </div>
    </form>
  );
}
