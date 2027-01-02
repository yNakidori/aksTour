import React, { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "../assets/akslogo.png";

const navigation = [
  { label: "Início", to: "/" },
  { label: "Vistos e passaportes", to: "/services" },
  { label: "Sobre nós", to: "/about" },
  { label: "Contato", to: "/contact" },
];

const services = [
  { label: "Visto americano", to: "/services#visto-americano" },
  {
    label: "Renovação de visto americano",
    to: "/services#renovacao-visto-americano",
  },
  { label: "Vistos para outros países", to: "/services#vistos-outros-paises" },
  { label: "Passaporte brasileiro", to: "/services#passaporte-brasileiro" },
  {
    label: "Autorizações eletrônicas",
    to: "/services#autorizacoes-eletronicas",
  },
];

const contacts = {
  instagram: "https://www.instagram.com/_akstur?igsh=MTBrcDR4M2ZvYmtpNg==",
  whatsapp: `https://wa.me/5511925070305?text=${encodeURIComponent("Olá! Gostaria de informações sobre os serviços da AKS Vistos e Viagens.")}`,
  email: "contato@akstur.com.br",
};

// Conteúdo original, preservado. Revisar com o responsável pela política de dados.
const legal = {
  privacy: {
    title: "Política de Privacidade",
    text: "Nós da AKS Vistos e Viagens respeitamos sua privacidade e estamos comprometidos em protegê-la. As informações coletadas são utilizadas para melhorar sua experiência em nossos serviços. Nenhum dado pessoal será compartilhado com terceiros sem seu consentimento, exceto quando exigido por lei. Para mais detalhes, entre em contato conosco.",
  },
  terms: {
    title: "Termos de Uso",
    text: "Ao utilizar nossos serviços, você concorda em cumprir todas as leis e regulamentos aplicáveis. É proibido utilizar a plataforma para qualquer atividade ilegal ou não autorizada. Reservamo-nos o direito de modificar estes termos a qualquer momento, notificando os usuários previamente.",
  },
};

const linkClass =
  "inline-flex items-center gap-2 text-sm leading-relaxed text-[#DFE5E8] transition-colors duration-200 hover:text-[#E0BE82] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4B477]";
const legalLinkClass =
  "text-left text-xs leading-relaxed text-[#C4D0D8] transition-colors hover:text-[#E0BE82] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4B477]";

function Icon({ name, className = "h-4 w-4" }) {
  const paths = {
    instagram: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <path d="M17.5 6.5h.01" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    chat: (
      <>
        <path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 8.7 8.7 0 0 1-4-.9L3 21l1.9-5a8.7 8.7 0 0 1-.9-4 8.5 8.5 0 1 1 16.5-.5Z" />
        <path d="M9 10h6M9 14h4" />
      </>
    ),
    arrow: <path d="M7 17 17 7M7 7h10v10" />,
    up: <path d="M12 19V5m-6 6 6-6 6 6" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
  };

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
      {paths[name]}
    </svg>
  );
}

function FooterHeading({ children }) {
  return (
    <h2 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.19em] text-[#D4B477]">
      {children}
    </h2>
  );
}

export default function Footer() {
  const [showModal, setShowModal] = useState(null);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const triggerRef = useRef(null);
  const titleId = useId();
  const location = useLocation();
  const currentLegal = showModal ? legal[showModal] : null;

  // React Router does not always scroll to a fragment after a route change.
  useEffect(() => {
    if (location.pathname !== "/services" || !location.hash) return;
    const id = location.hash.slice(1);
    if (!services.some((service) => service.to === `/services#${id}`)) return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (showModal && dialog && !dialog.open) {
      dialog.showModal();
      closeRef.current?.focus();
    }
  }, [showModal]);

  function openLegal(type, event) {
    triggerRef.current = event.currentTarget;
    setShowModal(type);
  }

  function closeLegal() {
    if (dialogRef.current?.open) dialogRef.current.close();
  }

  function handleDialogClose() {
    setShowModal(null);
    triggerRef.current?.focus();
    triggerRef.current = null;
  }

  function handleServiceClick(to, event) {
    if (
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    if (`${location.pathname}${location.hash}` === to) {
      event.preventDefault();
      document
        .getElementById(to.split("#")[1])
        ?.scrollIntoView({ block: "start" });
    }
  }

  function scrollToTop() {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? "instant" : "smooth" });
  }

  return (
    <footer className="relative border-t-2 border-[#B78E46] bg-[#0E2C45] text-[#FAF8F4]">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Identidade, navegação, serviços e atendimento */}
        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.25fr_0.75fr_1.1fr_1fr] lg:gap-9 lg:py-16">
          <div>
            <Link
              to="/"
              aria-label="Vistos e Viagens — página inicial"
              className="inline-flex items-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4B477]"
            >
              <img
                src={logo}
                alt=""
                className="h-14 w-14 shrink-0 rounded-full object-contain"
              />
              <div>
                <span className="block font-serif text-[23px] leading-none tracking-tight">
                  <span className="text-[#D4B477]">Vistos e Viagens</span>
                </span>
                {/* <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.22em] text-[#D4B477]">&amp; Viagens</span> */}
              </div>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-[1.85] text-[#C4D0D8]">
              Assessoria para vistos, passaportes e documentação de viagem, com
              orientação clara e atendimento personalizado.
            </p>
            <div className="mt-6 h-px w-10 bg-[#B78E46]" aria-hidden="true" />
            <p className="mt-4 max-w-xs font-serif text-base italic leading-relaxed text-[#E0C99D]">
              Uma grande viagem começa muito antes do embarque.
            </p>
          </div>

          <nav aria-label="Institucional">
            <FooterHeading>Institucional</FooterHeading>
            <ul className="m-0 list-none space-y-3 p-0">
              {navigation.map((item) => (
                <li key={item.to}>
                  <Link className={linkClass} to={item.to}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Serviços de documentação">
            <FooterHeading>Nossos serviços</FooterHeading>
            <ul className="m-0 list-none space-y-3 p-0">
              {services.map((item) => (
                <li key={item.to}>
                  <Link
                    className={linkClass}
                    to={item.to}
                    onClick={(event) => handleServiceClick(item.to, event)}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <FooterHeading>Fale com a AKS</FooterHeading>
            <address className="not-italic">
              <ul className="m-0 list-none space-y-4 p-0">
                <li>
                  <a
                    href={contacts.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${linkClass} group`}
                  >
                    <Icon
                      name="chat"
                      className="h-[18px] w-[18px] shrink-0 text-[#D4B477]"
                    />{" "}
                    WhatsApp{" "}
                    <Icon
                      name="arrow"
                      className="h-3 w-3 shrink-0 text-[#D4B477] transition-transform group-hover:translate-x-0.5"
                    />
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${contacts.email}`}
                    className={`${linkClass} break-all`}
                  >
                    <Icon
                      name="mail"
                      className="h-[18px] w-[18px] shrink-0 text-[#D4B477]"
                    />{" "}
                    <span>{contacts.email}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={contacts.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${linkClass} group`}
                  >
                    <Icon
                      name="instagram"
                      className="h-[18px] w-[18px] shrink-0 text-[#D4B477]"
                    />{" "}
                    @_akstur{" "}
                    <Icon
                      name="arrow"
                      className="h-3 w-3 shrink-0 text-[#D4B477] transition-transform group-hover:translate-x-0.5"
                    />
                  </a>
                </li>
              </ul>
            </address>
          </div>
        </div>

        {/* Direitos autorais, legal e retorno ao topo */}
        <div className="flex flex-col gap-5 border-t border-[#FAF8F4]/15 py-6 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-xs leading-relaxed text-[#C4D0D8]">
            © {new Date().getFullYear()} AKS Vistos e Viagens. Todos os direitos
            reservados.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <button
              type="button"
              onClick={(event) => openLegal("privacy", event)}
              className={legalLinkClass}
            >
              Política de Privacidade
            </button>
            <button
              type="button"
              onClick={(event) => openLegal("terms", event)}
              className={legalLinkClass}
            >
              Termos de Uso
            </button>
            <button
              type="button"
              onClick={scrollToTop}
              className={`${legalLinkClass} group inline-flex items-center gap-2`}
            >
              <span>Voltar ao topo</span>
              <Icon
                name="up"
                className="h-4 w-4 text-[#D4B477] transition-transform group-hover:-translate-y-0.5 motion-reduce:transition-none"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Modal nativo: camada superior, Escape e contenção de foco */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={handleDialogClose}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeLegal();
        }}
        className="fixed inset-0 m-auto max-h-[85vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto border border-[#B78E46]/35 bg-[#FAF8F4] p-0 text-[#0E2C45] shadow-2xl backdrop:bg-[#071B2B]/70"
        style={{ width: "calc(100% - 2rem)" }}
      >
        {currentLegal && (
          <div className="border-t-2 border-[#B78E46] p-6 sm:p-10">
            <div className="mb-6 flex items-start justify-between gap-5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#926E2F]">
                  AKS Vistos e Viagens · Legal
                </p>
                <h2
                  id={titleId}
                  className="mt-3 font-serif text-2xl font-normal leading-tight sm:text-3xl"
                >
                  {currentLegal.title}
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={closeLegal}
                aria-label="Fechar janela"
                className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#B78E46]/40 transition-colors hover:bg-[#F2EEE7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#926E2F]"
              >
                <Icon name="close" className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm leading-[1.9] text-[#405668] sm:text-base">
              {currentLegal.text}
            </p>
            <div className="mt-8 flex justify-end border-t border-[#B78E46]/25 pt-5">
              <button
                type="button"
                onClick={closeLegal}
                className="bg-[#0E2C45] px-6 py-3 text-sm font-semibold text-[#FAF8F4] transition-colors hover:bg-[#173E5D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#926E2F]"
              >
                Fechar
              </button>
            </div>
          </div>
        )}
      </dialog>
    </footer>
  );
}
