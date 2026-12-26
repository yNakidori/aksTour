import React, { useEffect, useId, useMemo, useState } from "react";
import VisaPromotionCard from "./VisaPromotionCard";
import {
  subscribePublicVisaPromotions,
  filterVisiblePromotions,
  todayInBrazil,
} from "./services/visaPromotionService";
import "./visaPromotions.css";

// Na homepage: <VisaPromotions featuredOnly max={3} />
// Na página de um serviço: <VisaPromotions servico="visto-americano" />
export default function VisaPromotions({
  servico,
  featuredOnly = false,
  max,
  contactPath = "/contact",
  heading = "Ofertas em serviços de vistos",
  compact = false,
}) {
  const titleId = useId();
  const [promotions, setPromotions] = useState([]);
  const [today, setToday] = useState(() => todayInBrazil());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    return subscribePublicVisaPromotions(
      (items) => {
        setPromotions(items);
        setReady(true);
      },
      (error) => {
        console.error("Erro ao carregar as promoções públicas:", error);
        setPromotions([]);
        setReady(true);
      },
    );
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setToday(todayInBrazil()), 60000);
    return () => clearInterval(timer);
  }, []);

  const visible = useMemo(
    () =>
      filterVisiblePromotions(promotions, {
        today,
        servico,
        featuredOnly,
        max,
      }),
    [promotions, today, servico, featuredOnly, max],
  );

  // Não exibe uma seção vazia quando não existem promoções vigentes.
  if (!ready || !visible.length) return null;

  return (
    <section
      className={`aks-promo-public ${compact ? "is-compact" : ""}`}
      aria-labelledby={titleId}
    >
      <div className="aks-promo-public-inner">
        <div className="aks-promo-public-heading">
          <h2 id={titleId}>{heading}</h2>
        </div>
        <div className="aks-promo-public-grid">
          {visible.map((promotion) => (
            <VisaPromotionCard
              key={promotion.id}
              promotion={promotion}
              contactPath={contactPath}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
