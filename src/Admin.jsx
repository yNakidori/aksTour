import React, { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, getDocs } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

import { auth, db } from "./firebase/firbase";
import Footer from "./assets/footer";
import Navbar from "./assets/navbar";

import CreateCard from "./assets/admin/CreateCard";
import CreateNationalOffer from "./assets/admin/CreateNationalOffer";
import CreateInternationalOffer from "./assets/admin/CreateInternationalOffer";
import CreateEventsForm from "./assets/admin/CreateEventsForm";
import CreateBusForm from "./assets/admin/CreateBusForm";
import CreateAccommodationForm from "./assets/admin/CreateAccommodationForm";

import NationalCard from "./assets/destinys/nationalCard";
import InternationalCard from "./assets/destinys/internationalCard";
import OfferCard from "./assets/admin/OfferCard";
import BusRouteCard from "./assets/bus/BusRouteCard";
import EventTicketCard from "./assets/events/EventTicketCard";
import AccommodationList from "./assets/admin/AccommodationList";
import BannerUpload from "./assets/admin/BannerUpload";
import BannerPreview from "./assets/admin/BannerPreview";
import CreatePostForm from "./assets/admin/CreatePostForm";
import PostList from "./assets/admin/PostList";

import CreateVisaForm from "./assets/admin/CreateVisaPromotionForm";
import VisaList from "./assets/admin/VisaPromotionList";

// Os componentes de cadastro e listagem continuam os mesmos.
// Para adicionar um módulo no futuro, basta registrá-lo aqui.
const modules = [
  {
    id: "packages",
    group: "tourism",
    label: "Pacotes",
    title: "Pacotes de viagem",
    description: "Cadastre e gerencie os pacotes disponíveis no site.",
    formTitle: "Novo pacote",
    formDescription: "Configure uma nova oferta de viagem.",
    listTitle: "Pacotes cadastrados",
    icon: "package",
    Form: CreateCard,
    List: OfferCard,
  },
  {
    id: "national",
    group: "tourism",
    label: "Destinos nacionais",
    title: "Ofertas nacionais",
    description: "Gerencie ofertas e destinos dentro do Brasil.",
    formTitle: "Nova oferta nacional",
    formDescription: "Cadastre as informações do destino.",
    listTitle: "Ofertas cadastradas",
    icon: "flag",
    Form: CreateNationalOffer,
    List: NationalCard,
  },
  {
    id: "international",
    group: "tourism",
    label: "Destinos internacionais",
    title: "Ofertas internacionais",
    description: "Gerencie ofertas e destinos internacionais.",
    formTitle: "Nova oferta internacional",
    formDescription: "Cadastre uma oferta para viagens ao exterior.",
    listTitle: "Ofertas cadastradas",
    icon: "globe",
    Form: CreateInternationalOffer,
    List: InternationalCard,
  },
  {
    id: "accommodation",
    group: "tourism",
    label: "Hospedagem",
    title: "Hospedagem",
    description: "Organize as opções de hotéis e acomodações.",
    formTitle: "Nova hospedagem",
    formDescription: "Cadastre uma opção de acomodação.",
    listTitle: "Hospedagens cadastradas",
    icon: "hotel",
    Form: CreateAccommodationForm,
    List: AccommodationList,
  },
  {
    id: "events",
    group: "tourism",
    label: "Passeios e ingressos",
    title: "Passeios e ingressos",
    description: "Gerencie passeios, shows, festivais e eventos.",
    formTitle: "Novo passeio ou ingresso",
    formDescription: "Adicione uma nova experiência ao catálogo.",
    listTitle: "Passeios e ingressos cadastrados",
    icon: "ticket",
    Form: CreateEventsForm,
    List: EventTicketCard,
  },
  {
    id: "bus",
    group: "tourism",
    label: "Rodoviário",
    title: "Transporte rodoviário",
    description: "Gerencie rotas e horários de ônibus.",
    formTitle: "Nova rota",
    formDescription: "Cadastre uma opção de transporte.",
    listTitle: "Rotas cadastradas",
    icon: "bus",
    Form: CreateBusForm,
    List: BusRouteCard,
  },
  {
    id: "visa",
    group: "tourism",
    label: "Vistos",
    title: "Vistos",
    description: "Gerencie promocões de vistos.",
    formTitle: "Novo visto",
    formDescription: "Cadastre uma nova promoção de visto.",
    listTitle: "Vistos cadastrados",
    icon: "globe",
    Form: CreateVisaForm,
    List: VisaList,
  },
  {
    id: "settings",
    group: "site",
    label: "Configurações",
    title: "Configurações do site",
    description: "Gerencie a imagem do banner principal.",
    formTitle: "Banner principal",
    formDescription: "Envie uma nova imagem para o banner.",
    listTitle: "Prévia do banner",
    icon: "settings",
    Form: BannerUpload,
    List: BannerPreview,
  },
  {
    id: "posts",
    group: "site",
    label: "Publicações",
    title: "Gerenciar publicações",
    description: "Crie e edite publicações para o site.",
    formTitle: "Nova publicação",
    formDescription: "Adicione uma nova publicação ao site.",
    listTitle: "Publicações cadastradas",
    icon: "settings",
    Form: CreatePostForm,
    List: PostList,
  },
];

const groups = [
  { id: "tourism", label: "Turismo" },
  { id: "site", label: "Site" },
];

const iconPaths = {
  package:
    "M12 3 3 7.5 12 12l9-4.5L12 3ZM3 7.5v9L12 21l9-4.5v-9M12 12v9M7.5 5.25l9 4.5",
  flag: "M5 21V4m0 1c5-4 8 4 13 0v11c-5 4-8-4-13 0",
  globe:
    "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM2 12h20M12 2c3 3 4 6 4 10s-1 7-4 10c-3-3-4-6-4-10s1-7 4-10Z",
  hotel:
    "M3 21h18M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M10 21v-5h4v5M9 7h.01M15 7h.01M9 11h.01M15 11h.01",
  ticket:
    "M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 1 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 1 0 0-4V7ZM15 5v2m0 4v2m0 4v2",
  bus: "M5 17V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v11M5 17h14M5 17v2m14-2v2M5 10h14M8 14h.01M16 14h.01M9 4h6",
  settings: "M4 6h16M4 12h16M4 18h16M8 4v4M16 10v4M10 16v4",
  plus: "M12 5v14M5 12h14",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  image: "M4 16l4-4 4 4 4-6 4 5M4 4h16v16H4V4Zm4 4h.01",
  logout: "M10 17l5-5-5-5m5 5H3m9-9h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6",
  chevron: "m9 6 6 6-6 6",
  alert:
    "M12 8v5m0 3h.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z",
};

function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}

const focusClass =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#926E2F]";

function Spinner({ className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-6 w-6 shrink-0 rounded-full border-2 border-[#B78E46]/25 border-t-[#926E2F] motion-safe:animate-spin ${className}`}
    />
  );
}

function Feedback({ message, error = false, onRetry }) {
  return (
    <div
      role={error ? "alert" : "status"}
      className={`flex flex-wrap items-center gap-3 border px-4 py-3 text-sm leading-relaxed ${error ? "border-[#A33B35]/25 bg-[#FFF7F4] text-[#913C35]" : "border-[#B78E46]/25 bg-[#FAF8F4] text-[#405668]"}`}
    >
      {error ? <Icon name="alert" className="h-5 w-5 shrink-0" /> : <Spinner />}
      <span className="min-w-0 flex-1">{message}</span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className={`shrink-0 font-semibold underline underline-offset-4 ${focusClass}`}
        >
          Tentar novamente
        </button>
      )}
    </div>
  );
}

function AuthScreen({ error, onRetry }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF8F4] px-6 text-[#0E2C45]">
      <div className="w-full max-w-sm border border-[#B78E46]/30 bg-white p-8 text-center sm:p-10">
        <div className="mx-auto mb-6 h-px w-12 bg-[#B78E46]" />
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#926E2F]">
          AKS Vistos e Viagens
        </p>
        <h1 className="mt-3 font-serif text-3xl font-normal">
          Painel administrativo
        </h1>
        <div className="mt-6">
          {error ? (
            <Feedback error message={error} onRetry={onRetry} />
          ) : (
            <div
              role="status"
              className="flex items-center justify-center gap-3 text-sm text-[#526473]"
            >
              <Spinner />
              Verificando credenciais...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Sidebar({ activeId, onSelect }) {
  return (
    <aside className="min-w-0 lg:sticky lg:top-[108px] lg:self-start">
      {/* Em telas menores, o seletor mantém espaço para o conteúdo. */}
      <div className="border border-[#B78E46]/25 bg-[#F2EEE7] p-4 lg:hidden">
        <label
          htmlFor="admin-module-select"
          className="mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#926E2F]"
        >
          Módulo administrativo
        </label>
        <select
          id="admin-module-select"
          value={activeId}
          onChange={(event) => onSelect(event.target.value)}
          className={`min-h-11 w-full border border-[#B78E46]/40 bg-[#FAF8F4] px-3 py-2.5 text-sm font-semibold text-[#0E2C45] ${focusClass}`}
        >
          {groups.map((group) => (
            <optgroup key={group.id} label={group.label}>
              {modules
                .filter((module) => module.group === group.id)
                .map((module) => (
                  <option key={module.id} value={module.id}>
                    {module.label}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </div>

      <nav
        aria-label="Módulos administrativos"
        className="hidden border border-[#B78E46]/25 bg-[#F2EEE7] p-3 lg:block"
      >
        {groups.map((group, index) => (
          <div
            key={group.id}
            className={index ? "mt-4 border-t border-[#B78E46]/25 pt-4" : ""}
          >
            <h2 className="px-2 pb-3 pt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#926E2F]">
              {group.label}
            </h2>
            <ul className="m-0 grid list-none grid-cols-1 gap-1 p-0">
              {modules
                .filter((module) => module.group === group.id)
                .map((module) => {
                  const selected = activeId === module.id;
                  return (
                    <li key={module.id} className="min-w-0">
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onSelect(module.id)}
                        className={`flex min-h-12 w-full items-center gap-3 border-l-[3px] px-3 py-3 text-left text-[13px] leading-snug transition-colors ${focusClass} ${selected ? "border-[#B78E46] bg-[#0E2C45] font-semibold text-[#FAF8F4]" : "border-transparent font-medium text-[#405668] hover:bg-[#FAF8F4] hover:text-[#0E2C45]"}`}
                      >
                        <Icon
                          name={module.icon}
                          className={`h-[18px] w-[18px] shrink-0 ${selected ? "text-[#D4B477]" : "text-[#926E2F]"}`}
                        />
                        <span className="min-w-0 flex-1">{module.label}</span>
                        {selected && (
                          <Icon
                            name="chevron"
                            className="h-3.5 w-3.5 shrink-0 text-[#D4B477]"
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}

function PanelHeading({ title, description, icon, dark = false }) {
  return (
    <div
      className={`mb-5 flex items-start gap-3 border-b pb-5 ${dark ? "border-white/15" : "border-[#B78E46]/25"}`}
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center border ${dark ? "border-[#D4B477]/40 text-[#D4B477]" : "border-[#B78E46]/35 bg-[#FAF8F4] text-[#926E2F]"}`}
      >
        <Icon name={icon} />
      </span>
      <div className="min-w-0">
        <h3
          className={`text-base font-semibold leading-snug ${dark ? "text-[#FAF8F4]" : "text-[#0E2C45]"}`}
        >
          {title}
        </h3>
        {description && (
          <p
            className={`mt-1 text-xs leading-relaxed ${dark ? "text-[#C4D0D8]" : "text-[#526473]"}`}
          >
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

export default function Admin() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authError, setAuthError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  const [activeId, setActiveId] = useState("packages");
  const [cards, setCards] = useState([]);
  const [selectedCards, setSelectedCards] = useState([]);
  const [loadingCards, setLoadingCards] = useState(true);
  const [cardsError, setCardsError] = useState("");
  const [reloadCards, setReloadCards] = useState(0);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setAuthError("");
        if (!currentUser) {
          setCheckingAuth(true);
          navigate("/login", { replace: true });
          return;
        }
        setCheckingAuth(false);
      },
      (error) => {
        console.error("Erro ao verificar autenticação:", error);
        setUser(null);
        setCheckingAuth(false);
        setAuthError("Não foi possível verificar o acesso ao painel.");
      },
    );
    return () => unsubscribe();
  }, [navigate]);

  const uid = user?.uid;

  useEffect(() => {
    if (!uid) return;
    let cancelled = false;
    setLoadingCards(true);
    setCardsError("");
    setCards([]);
    setSelectedCards([]);

    async function fetchCards() {
      try {
        const snapshot = await getDocs(collection(db, "pricingCards"));
        if (cancelled) return;
        const fetchedCards = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setCards(fetchedCards);
        setSelectedCards(
          fetchedCards.filter((card) => card.active).map((card) => card.id),
        );
      } catch (error) {
        if (cancelled) return;
        console.error("Erro ao carregar pacotes:", error);
        setCardsError("Não foi possível carregar os pacotes cadastrados.");
      } finally {
        if (!cancelled) setLoadingCards(false);
      }
    }

    fetchCards();
    return () => {
      cancelled = true;
    };
  }, [uid, reloadCards]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Painel administrativo | AKS Vistos e Viagens";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    setSignOutError("");
    try {
      await signOut(auth);
      // O listener de autenticação redireciona para /login.
    } catch (error) {
      console.error("Erro ao encerrar a sessão:", error);
      setSignOutError("Não foi possível sair. Tente novamente.");
      setSigningOut(false);
    }
  }

  if (checkingAuth || !user) {
    return (
      <AuthScreen
        error={authError}
        onRetry={authError ? () => window.location.reload() : undefined}
      />
    );
  }

  const active = modules.find((module) => module.id === activeId) || modules[0];
  const Form = active.Form;
  const List = active.List;
  const isPackages = active.id === "packages";
  const isSettings = active.id === "settings";

  // Mantém o contrato de props original de todos os componentes.
  const listProps = isPackages
    ? { cards, selectedCards, setCards, setSelectedCards }
    : isSettings
      ? {}
      : { isAdmin: true };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F4] text-[#0E2C45]">
      <Navbar />

      <main className="flex-1 pt-[75px] min-[900px]:pt-[87px]">
        <header className="border-b border-[#B78E46]/25">
          <div className="mx-auto flex max-w-[1600px] flex-col gap-5 px-5 py-7 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10 lg:py-8">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#B78E46]" aria-hidden="true" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#926E2F]">
                  AKS Vistos e Viagens
                </span>
              </div>
              <h1 className="mt-3 font-serif text-3xl font-normal leading-tight tracking-tight sm:text-4xl">
                Painel administrativo
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#526473]">
                Gerencie os conteúdos e serviços publicados no site.
              </p>
            </div>

            <div className="flex min-w-0 flex-wrap items-center gap-4">
              {user.email && (
                <div className="min-w-0 max-w-[260px]">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#926E2F]">
                    Sessão iniciada
                  </p>
                  <p className="mt-1 break-all text-xs font-medium text-[#405668]">
                    {user.email}
                  </p>
                </div>
              )}
              <button
                type="button"
                disabled={signingOut}
                onClick={handleSignOut}
                className={`inline-flex min-h-11 items-center gap-2 border border-[#0E2C45]/20 bg-transparent px-4 py-2 text-xs font-semibold transition-colors hover:border-[#0E2C45] hover:bg-[#F2EEE7] disabled:cursor-wait disabled:opacity-60 ${focusClass}`}
              >
                <Icon name="logout" className="h-4 w-4" />
                {signingOut ? "Saindo..." : "Sair"}
              </button>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1600px] px-5 pb-14 pt-6 sm:px-8 lg:px-10 lg:pb-20 lg:pt-8">
          {signOutError && (
            <div className="mb-5">
              <Feedback error message={signOutError} />
            </div>
          )}

          <div className="grid items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[230px_minmax(0,1fr)] xl:gap-8">
            <Sidebar activeId={activeId} onSelect={setActiveId} />

            <div className="min-w-0">
              <section aria-labelledby="admin-module-title">
                <div className="mb-6 flex items-start gap-4 border-b border-[#B78E46]/25 pb-5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#B78E46]/35 bg-[#F2EEE7] text-[#926E2F]">
                    <Icon name={active.icon} className="h-6 w-6" />
                  </span>
                  <div className="min-w-0">
                    <h2
                      id="admin-module-title"
                      className="font-serif text-2xl font-normal leading-tight text-[#0E2C45] sm:text-3xl"
                    >
                      {active.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#526473]">
                      {active.description}
                    </p>
                  </div>
                </div>

                <div
                  key={active.id}
                  className={`grid items-start gap-5 xl:gap-6 ${isSettings ? "xl:grid-cols-2" : "xl:grid-cols-[minmax(280px,0.85fr)_minmax(0,1.55fr)]"}`}
                >
                  {/* Os formulários legados foram mantidos em uma superfície
                      azul-marinho sólida, pois antes eram usados sobre fundo escuro. */}
                  <section className="min-w-0 border-t-2 border-[#B78E46] bg-[#0E2C45] p-5 text-[#FAF8F4] sm:p-6">
                    <PanelHeading
                      title={active.formTitle}
                      description={active.formDescription}
                      icon={isSettings ? "image" : "plus"}
                      dark
                    />
                    <Form />
                  </section>

                  <section className="min-w-0 border border-[#B78E46]/25 bg-white p-5 text-[#0E2C45] sm:p-6">
                    <PanelHeading
                      title={active.listTitle}
                      icon={isSettings ? "image" : "list"}
                    />

                    {isPackages && loadingCards ? (
                      <Feedback message="Carregando pacotes..." />
                    ) : isPackages && cardsError ? (
                      <Feedback
                        error
                        message={cardsError}
                        onRetry={() =>
                          setReloadCards((previous) => previous + 1)
                        }
                      />
                    ) : (
                      <List {...listProps} />
                    )}
                  </section>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
