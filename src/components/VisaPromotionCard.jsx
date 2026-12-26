import React from "react";
import { Link } from "react-router-dom";
import {
  formatOffer,
  formatPromotionDate,
  serviceLabel,
} from "../services/visaPromotionService";
import "./visaPromotions.css";

export default function VisaPromotionCard({
  promotion,
  preview = false,
  contactPath = "/contact",
}) {
  const end = formatPromotionDate(promotion.dataFim);
  const search = new URLSearchParams({
    promocao: promotion.id || "",
    servico: promotion.servico || "",
  }).toString();
  // O link usa a rota de contato existente; a página pode utilizar os parâmetros.
  const contact =
    contactPath + (contactPath.includes("?") ? "&" : "?") + search;

  return (
    <article className="aks-promo-card">
      <div className="aks-promo-card-top">
        <span className="aks-promo-eyebrow">
          <span aria-hidden="true" /> Oferta especial
        </span>
        <span className="aks-promo-service">{serviceLabel(promotion)}</span>
      </div>
      <h3>{promotion.titulo || "Título da promoção"}</h3>
      <p className="aks-promo-offer">{formatOffer(promotion)}</p>
      {promotion.descricao && (
        <p className="aks-promo-description">{promotion.descricao}</p>
      )}
      {end && <p className="aks-promo-date">Válida até {end}</p>}
      {!preview && (
        <div className="aks-promo-card-footer">
          <Link to={contact} className="aks-promo-contact">
            Tenho interesse <span aria-hidden="true">→</span>
          </Link>
        </div>
      )}
    </article>
  );
}
