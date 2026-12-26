import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "./assets/navbar";
import Footer from "./assets/footer";
import VisaPromotionCard from "./components/VisaPromotionCard";
import {
  subscribePublicVisaPromotions,
  filterVisiblePromotions,
  todayInBrazil,
  serviceLabel,
  formatOffer,
} from "./services/visaPromotionService";
import "./promotions.css";

const normalizeSearch = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const serviceKey = (promotion) =>
  promotion.servico === "outro"
    ? `outro:${normalizeSearch(serviceLabel(promotion))}`
    : promotion.servico ||
      `servico:${normalizeSearch(serviceLabel(promotion))}`;

function SearchIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </svg>
  );
}

export default function Promotions() {
  const [promotions, setPromotions] = useState([]);
  const [today, setToday] = useState(() => todayInBrazil());
  const [query, setQuery] = useState("");
  const [service, setService] = useState("all");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Promoções em vistos | AKS Vistos e Viagens";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    const unsubscribe = subscribePublicVisaPromotions(
      (items) => {
        if (!active) return;
        setPromotions(items);
        setError("");
        setLoading(false);
      },
      (err) => {
        console.error("Erro ao carregar promoções:", err);
        if (!active) return;
        setPromotions([]);
        setError(
          "Não foi possível carregar as ofertas. Tente novamente em alguns instantes.",
        );
        setLoading(false);
      },
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [retry]);

  useEffect(() => {
    const update = () => setToday(todayInBrazil());
    const timer = setInterval(update, 60000);
    window.addEventListener("focus", update);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", update);
    };
  }, []);

  // Mesmo critério de vigência e fuso horário das promoções na homepage.
  const currentPromotions = useMemo(
    () => filterVisiblePromotions(promotions, { today }),
    [promotions, today],
  );

  const services = useMemo(() => {
    const options = new Map();
    currentPromotions.forEach((promotion) => {
      options.set(serviceKey(promotion), serviceLabel(promotion));
    });
    return [...options.entries()].sort((a, b) =>
      a[1].localeCompare(b[1], "pt-BR"),
    );
  }, [currentPromotions]);

  // Se uma oferta expirar e seu serviço deixar de existir no filtro, volta para Todos.
  const selectedService =
    service === "all" || services.some(([key]) => key === service)
      ? service
      : "all";

  useEffect(() => {
    if (
      !loading &&
      !error &&
      service !== "all" &&
      !services.some(([key]) => key === service)
    ) {
      setService("all");
    }
  }, [loading, error, service, services]);

  const visiblePromotions = useMemo(() => {
    const term = normalizeSearch(query);
    return currentPromotions.filter((promotion) => {
      if (
        selectedService !== "all" &&
        serviceKey(promotion) !== selectedService
      )
        return false;
      if (featuredOnly && promotion.destaque !== true) return false;
      if (!term) return true;
      return normalizeSearch(
        [
          promotion.titulo,
          promotion.descricao,
          serviceLabel(promotion),
          formatOffer(promotion),
        ].join(" "),
      ).includes(term);
    });
  }, [currentPromotions, selectedService, query, featuredOnly]);

  const hasFilters = Boolean(
    query.trim() || selectedService !== "all" || featuredOnly,
  );
  const clearFilters = () => {
    setQuery("");
    setService("all");
    setFeaturedOnly(false);
  };

  return (
    <div className="aks-offers-page">
      <Navbar />

      <main className="aks-offers-main">
        <header className="aks-offers-hero">
          <div className="aks-offers-shell aks-offers-hero-inner">
            <div className="aks-offers-hero-copy">
              <span className="aks-offers-brand">
                <span aria-hidden="true" /> AKS Vistos e Viagens
              </span>
              <h1>Ofertas em serviços de vistos.</h1>
              <p>
                Encontre condições especiais para sua consultoria de vistos e
                aproveite as ofertas disponíveis.
              </p>
            </div>

            <div className="aks-offers-hero-contact">
              <span className="aks-offers-hero-line" aria-hidden="true" />
              <h2>Não encontrou seu destino?</h2>
              <p>Converse com nossa equipe sobre o serviço que você precisa.</p>
              <Link to="/contact">
                Entrar em contato <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </header>

        <section
          className="aks-offers-shell aks-offers-listing"
          aria-labelledby="aks-offers-list-title"
        >
          <div className="aks-offers-section-heading">
            <h2 id="aks-offers-list-title">Promoções disponíveis</h2>
            {!loading && !error && (
              <span role="status">
                {visiblePromotions.length}{" "}
                {visiblePromotions.length === 1 ? "oferta" : "ofertas"}
              </span>
            )}
          </div>

          {!loading && !error && currentPromotions.length > 0 && (
            <div className="aks-offers-filters">
              <div className="aks-offers-field">
                <label htmlFor="aks-offers-search">Buscar oferta</label>
                <div className="aks-offers-search">
                  <SearchIcon />
                  <input
                    id="aks-offers-search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Ex.: visto americano, desconto..."
                  />
                </div>
              </div>
              <div className="aks-offers-field">
                <label htmlFor="aks-offers-service">Serviço</label>
                <select
                  id="aks-offers-service"
                  value={selectedService}
                  onChange={(event) => setService(event.target.value)}
                >
                  <option value="all">Todos os serviços</option>
                  {services.map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="aks-offers-filter-end">
                <label className="aks-offers-check">
                  <input
                    type="checkbox"
                    checked={featuredOnly}
                    onChange={(event) => setFeaturedOnly(event.target.checked)}
                  />
                  Apenas destaques
                </label>
                {hasFilters && (
                  <button
                    type="button"
                    className="aks-offers-reset"
                    onClick={clearFilters}
                  >
                    Limpar filtros
                  </button>
                )}
              </div>
            </div>
          )}

          {loading ? (
            <div className="aks-offers-state" role="status">
              <span className="aks-offers-spinner" aria-hidden="true" />
              <p>Carregando ofertas...</p>
            </div>
          ) : error ? (
            <div className="aks-offers-state aks-offers-error" role="alert">
              <h3>Ofertas indisponíveis</h3>
              <p>{error}</p>
              <button
                type="button"
                className="aks-offers-button"
                onClick={() => setRetry((previous) => previous + 1)}
              >
                Tentar novamente
              </button>
            </div>
          ) : currentPromotions.length === 0 ? (
            <div className="aks-offers-state">
              <h3>Não há promoções vigentes no momento.</h3>
              <p>
                Conheça nossas soluções em vistos ou entre em contato para
                conversar sobre seu planejamento.
              </p>
              <div className="aks-offers-state-actions">
                <Link to="/services" className="aks-offers-button">
                  Conhecer serviços
                </Link>
                <Link to="/contact" className="aks-offers-button is-primary">
                  Falar com a equipe
                </Link>
              </div>
            </div>
          ) : visiblePromotions.length === 0 ? (
            <div className="aks-offers-state">
              <h3>Nenhuma oferta encontrada.</h3>
              <p>Experimente outro serviço ou altere os filtros.</p>
              <button
                type="button"
                className="aks-offers-button"
                onClick={clearFilters}
              >
                Ver todas as ofertas
              </button>
            </div>
          ) : (
            <>
              <div className="aks-offers-grid">
                {visiblePromotions.map((promotion) => (
                  <VisaPromotionCard key={promotion.id} promotion={promotion} />
                ))}
              </div>
              <p className="aks-offers-note">
                Ofertas sujeitas às condições e aos prazos informados em cada
                promoção.
              </p>
            </>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
