import React, { useState } from "react";
import { validPostImage } from "../services/postService";

// Sem imagem ou com imagem indisponível: não reserva um espaço vazio.
export default function PostCover({ src, className = "", lazy = false }) {
  const [failed, setFailed] = useState(null);
  if (!validPostImage(src) || failed === src) return null;
  return (
    <img
      src={src}
      alt=""
      className={className}
      loading={lazy ? "lazy" : "eager"}
      onError={() => setFailed(src)}
    />
  );
}
