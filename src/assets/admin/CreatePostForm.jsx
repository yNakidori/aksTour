import React, { useEffect, useId, useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder } from "@tiptap/extensions";
import { sanitizePostHtml as safeHtml, validPostImage as validUrl, postPlainText, savePost, validatePost } from "../../services/postService";
import "./createPostForm.css";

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
  numbered: "M10 6h11M10 12h11M10 18h11M3 5l2-1v4M3 8h4M3 11c3-2 5 1 0 4h4M3 17h4l-2 2c3 0 3 3-2 2",
  quote: "M4 10h6v7H4v-7c0-4 2-5 5-6M14 10h6v7h-6v-7c0-4 2-5 5-6",
  undo: "m9 5-5 5 5 5M4 10h10a5 5 0 0 1 0 10h-2",
  redo: "m15 5 5 5-5 5M20 10H10a5 5 0 0 0 0 10h2",
  link: "M10 13a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-2 2M14 11a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l2-2",
};
function Icon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.65" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  );
}

function Tool({ label, active, disabled, onClick, children }) {
  return (
    <button type="button" className="aks-post-tool" title={label}
      aria-label={label} aria-pressed={active === undefined ? undefined : active}
      disabled={disabled} onMouseDown={(event) => event.preventDefault()} onClick={onClick}>
      {children}
    </button>
  );
}

function Toolbar({ editor, disabled }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => e ? ({
      bold: e.isActive("bold"), italic: e.isActive("italic"),
      underline: e.isActive("underline"), h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }), bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"), quote: e.isActive("blockquote"),
      link: e.isActive("link"), undo: e.can().undo(), redo: e.can().redo(),
    }) : null,
  });

  if (!editor || !state) return null;
  const command = (fn) => () => fn(editor.chain().focus()).run();
  const link = () => {
    const previous = editor.getAttributes("link").href || "";
    const url = window.prompt("Endereço do link (https://...). Deixe vazio para remover.", previous);
    if (url === null) return;
    if (!url.trim()) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    if (!validUrl(url.trim())) {
      window.alert("Informe um endereço HTTP ou HTTPS válido.");
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  };
  return (
    <div className="aks-post-toolbar" role="group" aria-label="Formatação do texto">
      <div className="aks-post-tools">
        <Tool label="Parágrafo" active={!(state.h2 || state.h3)} disabled={disabled} onClick={command(c => c.setParagraph())}>¶</Tool>
        <Tool label="Título de seção" active={state.h2} disabled={disabled} onClick={command(c => c.toggleHeading({ level: 2 }))}>H2</Tool>
        <Tool label="Subtítulo de seção" active={state.h3} disabled={disabled} onClick={command(c => c.toggleHeading({ level: 3 }))}>H3</Tool>
      </div>
      <div className="aks-post-tools">
        <Tool label="Negrito" active={state.bold} disabled={disabled} onClick={command(c => c.toggleBold())}><b>B</b></Tool>
        <Tool label="Itálico" active={state.italic} disabled={disabled} onClick={command(c => c.toggleItalic())}><i>I</i></Tool>
        <Tool label="Sublinhado" active={state.underline} disabled={disabled} onClick={command(c => c.toggleUnderline())}><u>U</u></Tool>
      </div>
      <div className="aks-post-tools">
        <Tool label="Lista com marcadores" active={state.bullet} disabled={disabled} onClick={command(c => c.toggleBulletList())}><Icon name="bullet" /></Tool>
        <Tool label="Lista numerada" active={state.ordered} disabled={disabled} onClick={command(c => c.toggleOrderedList())}><Icon name="numbered" /></Tool>
        <Tool label="Citação" active={state.quote} disabled={disabled} onClick={command(c => c.toggleBlockquote())}><Icon name="quote" /></Tool>
        <Tool label="Inserir ou remover link" active={state.link} disabled={disabled} onClick={link}><Icon name="link" /></Tool>
      </div>
      <div className="aks-post-tools aks-post-history">
        <Tool label="Desfazer" disabled={disabled || !state.undo} onClick={command(c => c.undo())}><Icon name="undo" /></Tool>
        <Tool label="Refazer" disabled={disabled || !state.redo} onClick={command(c => c.redo())}><Icon name="redo" /></Tool>
      </div>
    </div>
  );
}

function fieldsFromPost(post) {
  return {
    titulo: String(post?.titulo ?? ""),
    subtitulo: String(post?.subtitulo ?? ""),
    imagemCapa: String(post?.imagemCapa ?? ""),
  };
}

// Força uma instância nova quando se alterna entre cadastro e edição
// ou quando se seleciona um post diferente.
export default function CreatePostForm({ post = null, editMode = false, onSaved, onCancel }) {
  if (editMode && (!post || typeof post.id !== "string" || !post.id.trim())) {
    return (
      <div className="aks-post-form">
        <div role="alert" className="aks-post-feedback is-error">
          Não foi possível carregar os dados da publicação para editar.
        </div>
        {onCancel && <div className="aks-post-actions">
          <button type="button" className="aks-post-draft" onClick={onCancel}>Cancelar edição</button>
        </div>}
      </div>
    );
  }
  return <PostForm key={post?.id || "__create__"} post={post} onSaved={onSaved} onCancel={onCancel} />;
}

function PostForm({ post, onSaved, onCancel }) {
  const isEditing = Boolean(post?.id);
  const formId = useId();
  const [fields, setFields] = useState(() => fieldsFromPost(post));
  const [mode, setMode] = useState("write");
  const [words, setWords] = useState(() => postPlainText(post?.conteudo).split(/\s+/).filter(Boolean).length);
  const [saving, setSaving] = useState(null);
  const busy = useRef(false);
  const [feedback, setFeedback] = useState(null);
  const [previewImageError, setPreviewImageError] = useState(false);
  const [readyEditor, setReadyEditor] = useState(null);
  const [loadError, setLoadError] = useState("");
  const hydrated = useRef(null);
  const editor = useEditor({
    extensions,
    content: "",
    immediatelyRender: false,
    editorProps: {
      attributes: { class: "aks-post-richtext", role: "textbox", "aria-multiline": "true", "aria-label": "Conteúdo da publicação" },
    },
    onUpdate: ({ editor: e }) => {
      setWords(e.getText().trim().split(/\s+/).filter(Boolean).length);
    },
  });

  // O TipTap não é um input controlado. Importa o HTML do documento explicitamente
  // assim que a instância estiver pronta, uma única vez por editor e ID.
  useEffect(() => {
    if (!editor || !isEditing) return;
    if (hydrated.current?.editor === editor && hydrated.current?.id === post.id) return;

    setLoadError("");
    try {
      if (typeof post.titulo !== "string" ||
          (post.conteudo != null && typeof post.conteudo !== "string")) {
        throw new Error("Documento incompatível com o formato de publicação esperado.");
      }
      const html = safeHtml(post.conteudo || "");
      const ok = editor.commands.setContent(html, { emitUpdate: false });
      if (!ok) throw new Error("Não foi possível preencher o editor.");

      setFields(fieldsFromPost(post));
      setWords(editor.getText().trim().split(/\s+/).filter(Boolean).length);
      setMode("write");
      setPreviewImageError(false);
      setFeedback(null);
      hydrated.current = { editor, id: post.id };
      setReadyEditor(editor);
    } catch (error) {
      console.error("Erro ao carregar conteúdo do post:", error);
      setLoadError("Não foi possível carregar o conteúdo da publicação. Cancele e tente novamente.");
    }
  }, [editor, isEditing, post]);

  const ready = Boolean(editor) && (!isEditing || readyEditor === editor);

  const change = (key) => (event) => {
    setFields(previous => ({ ...previous, [key]: event.target.value }));
    setFeedback(null);
    if (key === "imagemCapa") setPreviewImageError(false);
  };

  async function save(published) {
    if (busy.current || !editor || !ready) return;
    const invalid = validatePost({ ...fields, conteudo: editor.getHTML() }, published);
    if (invalid) {
      setMode("write");
      setFeedback({ error: true, message: invalid });
      return;
    }

    busy.current = true;
    setSaving(published ? "publish" : "draft");
    setFeedback(null);
    editor.setEditable(false);
    let saved;
    try {
      saved = await savePost({ ...fields, conteudo: editor.getHTML() }, published, post);
      if (!isEditing) {
        setFields(emptyFields);
        editor.commands.clearContent();
        setWords(0);
        setMode("write");
        setPreviewImageError(false);
      }
      setFeedback({ error: false, message: published ? "Publicação salva e marcada como publicada." : "Rascunho salvo com sucesso." });
    } catch (error) {
      console.error("Erro ao salvar publicação:", error);
      setFeedback({ error: true, message: "Não foi possível salvar a publicação. Verifique a conexão e as permissões e tente novamente." });
    } finally {
      editor.setEditable(true);
      busy.current = false;
      setSaving(null);
    }
    if (saved) onSaved?.(saved);
  }

  // Não apresenta campos vazios em modo de edição enquanto o documento carrega.
  // O cancelamento continua disponível se houver falha de carregamento.
  const waiting = isEditing && !ready;
  const preview = mode === "preview";
  const cover = fields.imagemCapa.trim();
  return (
    <>
      {waiting && (
        <div className="aks-post-form">
          <div className={`aks-post-feedback ${loadError ? "is-error" : ""}`} role={loadError ? "alert" : "status"}>
            {loadError || "Carregando os dados da publicação..."}
          </div>
          {onCancel && <div className="aks-post-actions">
            <button type="button" className="aks-post-draft" onClick={onCancel}>Cancelar edição</button>
          </div>}
        </div>
      )}
      {/* O EditorContent permanece montado para o TipTap inicializar normalmente. */}
      <form className="aks-post-form" style={waiting ? { display: "none" } : undefined}
        onSubmit={event => { event.preventDefault(); save(true); }} noValidate>
      <div className="aks-post-top">
        <div className="aks-post-tabs" role="group" aria-label="Modo de visualização">
          <button type="button" aria-pressed={!preview} disabled={!!saving} onClick={() => setMode("write")}><Icon name="edit" /> Escrever</button>
          <button type="button" aria-pressed={preview} disabled={!!saving} onClick={() => setMode("preview")}><Icon name="eye" /> Prévia</button>
        </div>
        <span className="aks-post-word-count">{words} {words === 1 ? "palavra" : "palavras"}</span>
      </div>

      <div hidden={preview}>
        <div className="aks-post-paper">
          <label className="aks-post-label" htmlFor={`${formId}-title`}>Título <span>*</span></label>
          <textarea className="aks-post-title-input" id={`${formId}-title`} rows={2}
            placeholder="Dê um título à sua publicação" maxLength={140} required
            value={fields.titulo} onChange={change("titulo")} disabled={!!saving} />
          <label className="aks-post-label" htmlFor={`${formId}-subtitle`}>Subtítulo <span>*</span></label>
          <textarea className="aks-post-subtitle-input" id={`${formId}-subtitle`}
            placeholder="Uma breve introdução ao assunto..." maxLength={300} required rows={2}
            value={fields.subtitulo} onChange={change("subtitulo")} disabled={!!saving} />
        </div>
        <div className="aks-post-content-head">
          <span className="aks-post-label">Conteúdo <span>*</span></span>
        </div>
        <div className="aks-post-editor">
          <Toolbar editor={editor} disabled={!!saving} />
          <EditorContent editor={editor} />
        </div>

        <details className="aks-post-cover" open={isEditing && fields.imagemCapa ? true : undefined}>
          <summary>
            <span className="aks-post-cover-icon"><Icon name="image" size={22} /></span>
            <span className="aks-post-cover-copy"><strong>Imagem de capa</strong><small>Opcional · a publicação pode ser apenas texto</small></span>
            <span className="aks-post-cover-chevron" aria-hidden="true">+</span>
          </summary>
          <div className="aks-post-cover-fields">
            <label className="aks-post-label" htmlFor={`${formId}-image`}>URL da imagem</label>
            <input id={`${formId}-image`} className="aks-post-image-input" type="url"
              placeholder="https://..." value={fields.imagemCapa}
              onChange={change("imagemCapa")} disabled={!!saving} />
          </div>
        </details>
      </div>

      {preview && (
        <article className="aks-post-preview">
          {cover && validUrl(cover) && !previewImageError && (
            <img className="aks-post-preview-cover" src={cover} alt="" onError={() => setPreviewImageError(true)} />
          )}
          {cover && (!validUrl(cover) || previewImageError) && <p className="aks-post-preview-warning">Não foi possível visualizar a imagem de capa.</p>}
          <header className="aks-post-preview-header">
            <h1>{fields.titulo || "Título da publicação"}</h1>
            <p>{fields.subtitulo || "Seu subtítulo aparecerá aqui."}</p>
          </header>
          {words > 0
            ? <div className="aks-post-richtext aks-post-preview-body" dangerouslySetInnerHTML={{ __html: safeHtml(editor?.getHTML() || "") }} />
            : <p className="aks-post-preview-empty">O conteúdo da publicação aparecerá aqui.</p>}
        </article>
      )}

      {feedback && <div role={feedback.error ? "alert" : "status"}
        className={`aks-post-feedback ${feedback.error ? "is-error" : "is-success"}`}>
        {!feedback.error && <Icon name="check" />} {feedback.message}
      </div>}

      <div className="aks-post-actions">
        {onCancel && <button type="button" className="aks-post-draft" disabled={!!saving} onClick={onCancel}>Cancelar edição</button>}
        <button type="button" className="aks-post-draft" disabled={!!saving || !editor}
          onClick={() => save(false)}>{saving === "draft" ? "Salvando..." : post?.publicado ? "Salvar como rascunho" : "Salvar rascunho"}</button>
        <button type="submit" className="aks-post-publish" disabled={!!saving || !editor}>
          <Icon name="send" /> {saving === "publish" ? "Salvando..." : post?.publicado ? "Salvar alterações" : "Publicar"}
        </button>
      </div>
      </form>
    </>
  );
}
