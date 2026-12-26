import "./App.css";
import { useRef } from "react";
import Navbar from "./assets/navbar";
import VisaHero from "./assets/images/visa-hero.jpg";
import CardsBar from "./assets/homepage/cardsBar";
import Footer from "./assets/footer";
import WhatsAppAssistant from "./assets/generic/WhatsAppAssistant";
import CookieConsentBanner from "./assets/generic/CookieConsentBanner";
import TravelDocsExplorer from "./assets/generic/TraveldocExplorer";
import ServicesSection from "./assets/generic/ServicesSection";

const palette = {
  navy: "#0E2C45",
  gold: "#B78E46",
  pale: "#FAF8F4",
  subtle: "#F2EEE7",
};

function App() {
  const assistantRef = useRef(null);

  const openChat = () => {
    assistantRef.current?.openChat();
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: palette.pale }}
    >
      <Navbar />

      {/* Banner principal */}
      <section
        className="w-full overflow-hidden pt-[75px] min-[900px]:pt-[87px]"
        style={{ backgroundColor: palette.pale }}
      >
        <div className="relative isolate w-full overflow-hidden">
          {/* Fotografia */}
          <div className="absolute inset-0" aria-hidden="true">
            <img
              src={VisaHero}
              alt=""
              fetchPriority="high"
              className="absolute right-0 top-0 h-full w-full object-cover object-center md:w-[78%]"
            />

            {/* Integração da fotografia com o fundo */}
            <div
              className="absolute inset-0 hidden md:block"
              style={{
                background: `linear-gradient(
                  90deg,
                  #FAF8F4 0%,
                  #FAF8F4 24%,
                  rgba(250, 248, 244, 0.97) 32%,
                  rgba(250, 248, 244, 0.80) 40%,
                  rgba(250, 248, 244, 0.35) 53%,
                  rgba(250, 248, 244, 0) 72%
                )`,
              }}
            />

            {/* Degradê para dispositivos móveis */}
            <div
              className="absolute inset-0 md:hidden"
              style={{
                background: `linear-gradient(
                  0deg,
                  #FAF8F4 0%,
                  rgba(250, 248, 244, 0.98) 25%,
                  rgba(250, 248, 244, 0.85) 45%,
                  rgba(250, 248, 244, 0.10) 80%
                )`,
              }}
            />
          </div>

          {/* Conteúdo institucional */}
          <div className="relative mx-auto flex min-h-[480px] max-w-7xl items-end px-6 pb-10 pt-48 md:min-h-[440px] md:items-center md:py-16 lg:min-h-[480px] xl:min-h-[540px]">
            <div className="w-full max-w-[620px]">
              {/* Identificação */}
              <div className="flex items-center gap-3">
                <span className="h-px w-10 bg-[#B78E46]" aria-hidden="true" />

                <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#926E2F]">
                  Seu próximo destino
                </span>
              </div>

              {/* Título */}
              <h1 className="mt-6 font-serif text-[clamp(2.8rem,5vw,5.5rem)] font-normal leading-[0.98] tracking-[-0.045em] text-[#0E2C45]">
                <span className="block whitespace-nowrap">
                  AKS <span className="text-[#B78E46]">Vistos</span>
                </span>

                <span className="block whitespace-nowrap">
                  <span className="text-[#B78E46]">&</span> Viagens
                </span>
              </h1>

              {/* Texto institucional */}
              <div className="mt-7 max-w-[420px] border-l border-[#B78E46] pl-5">
                <p className="text-base leading-[1.8] text-[#0E2C45] md:text-lg">
                  Seu próximo destino começa com um planejamento certo.
                </p>

                <p className="mt-3 text-sm leading-[1.8] text-[#0E2C45]/70">
                  Assessoria especializada para vistos, passaportes e
                  autorizações eletrônicas.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hero — Vistos e Passaportes */}
      <section
        className="relative overflow-hidden"
        style={{ backgroundColor: palette.pale }}
      >
        <div
          className="pointer-events-none absolute left-0 top-0 h-full w-1 bg-[#B78E46]/75"
          aria-hidden="true"
        />

        <div className="mx-auto grid max-w-7xl items-start gap-12 px-6 pb-14 pt-16 md:gap-16 md:pb-20 md:pt-24 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-20">
          <div className="lg:sticky lg:top-24">
            <div className="flex items-center gap-3">
              <span className="h-px w-9 bg-[#B78E46]" aria-hidden="true" />
              <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#926E2F]">
                AKS Vistos e viagens · Assessoria documental
              </span>
            </div>

            <h1 className="mt-7 max-w-xl font-serif text-[clamp(2.7rem,5vw,4.85rem)] font-normal leading-[1.04] tracking-[-0.035em] text-[#0E2C45]">
              Sua próxima viagem começa com{" "}
              <em className="font-normal text-[#B78E46]">tranquilidade.</em>
            </h1>

            <div className="mt-7 max-w-md border-l border-[#B78E46]/65 pl-5">
              <p className="text-base leading-[1.85] text-[#0E2C45]/70">
                Assessoria para vistos, passaportes e autorizações eletrônicas.
                Orientação clara e acompanhamento em cada etapa da sua
                solicitação.
              </p>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-5">
              <button
                type="button"
                onClick={openChat}
                className="group inline-flex min-h-12 items-center gap-5 bg-[#0E2C45] px-6 py-3.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#173E5D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B78E46]"
              >
                Falar com um especialista
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 text-[#B78E46] transition-transform group-hover:translate-x-1"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                >
                  <path d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </button>
              <a
                href="#visa-passports"
                className="border-b border-[#B78E46] pb-1 text-sm font-semibold text-[#0E2C45] transition-colors hover:text-[#926E2F]"
              >
                Conhecer os serviços
              </a>
            </div>

            <div className="mt-12 grid max-w-md grid-cols-3 gap-3 border-t border-[#0E2C45]/15 pt-6">
              {[
                ["01", "Orientação individual"],
                ["02", "Documentos organizados"],
                ["03", "Apoio no processo"],
              ].map(([number, label]) => (
                <div key={number}>
                  <span className="font-serif text-xl text-[#B78E46]">
                    {number}
                  </span>
                  <p className="mt-2 text-[11px] leading-relaxed text-[#0E2C45]/65">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <TravelDocsExplorer />
        </div>

        {/* Processo de solicitação do visto americano */}
        <section
          className="relative overflow-hidden border-y border-[#B78E46]/20 py-14 md:py-20"
          style={{ backgroundColor: palette.pale }}
        >
          <div className="mx-auto max-w-7xl px-6">
            {/* Cabeçalho */}
            <div className="mb-12 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
              <div>
                <div className="flex items-center gap-3">
                  <span className="h-px w-9 bg-[#B78E46]" aria-hidden="true" />

                  <span className="text-[16px] font-bold uppercase tracking-[0.24em] text-[#926E2F]">
                    Entenda o processo
                  </span>
                </div>

                <h2 className="mt-4 font-serif text-3xl font-normal leading-tight text-[#0E2C45] md:text-5xl">
                  Visto americano,{" "}
                  <em className="font-normal text-[#B78E46]">passo a passo.</em>
                </h2>
              </div>

              <p className="max-w-sm text-sm leading-[1.8] text-[#526473]">
                Da preparação dos documentos à entrevista consular, orientamos
                você em cada etapa.
              </p>
            </div>

            {/* Etapas do processo */}
            <ol className="grid list-none grid-cols-1 gap-8 p-0 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
              {[
                {
                  number: "01",
                  title: "Coleta de informações",
                  description:
                    "Identificação do perfil e organização dos documentos necessários.",
                  icon: (
                    <>
                      <rect x="5" y="4" width="14" height="17" rx="2" />
                      <rect x="9" y="2" width="6" height="4" rx="1" />
                      <path d="M9 11h6M9 15h6M9 18h4" />
                    </>
                  ),
                },
                {
                  number: "02",
                  title: "Formulário DS-160",
                  description:
                    "Auxílio no preenchimento e na revisão das informações.",
                  icon: (
                    <>
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12" />
                      <path d="M14 2v6h6M14 2l6 6" />
                      <path d="M8 12h5M8 16h3" />
                      <path d="m13 18 6-6 3 3-6 6-4 1z" />
                    </>
                  ),
                },
                {
                  number: "03",
                  title: "Taxa consular",
                  description:
                    "Orientação sobre os valores e procedimentos de pagamento.",
                  icon: (
                    <>
                      <rect x="2" y="5" width="20" height="14" rx="2" />
                      <path d="M2 10h20M6 15h4M14 15h3" />
                    </>
                  ),
                },
                {
                  number: "04",
                  title: "Agendamentos",
                  description:
                    "Auxílio nos agendamentos e preparação para a entrevista, quando necessária.",
                  icon: (
                    <>
                      <rect x="3" y="5" width="18" height="16" rx="2" />
                      <path d="M8 3v4M16 3v4M3 10h18" />
                      <path d="m8 15 3 3 5-5" />
                    </>
                  ),
                },
              ].map((step) => (
                <li key={step.number} className="group relative">
                  {/* Ícone e linha de progressão */}
                  <div className="mb-6 flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#B78E46]/50 text-[#926E2F] transition-colors duration-300 group-hover:border-[#B78E46] group-hover:bg-[#F2EEE7]">
                      <svg
                        width="25"
                        height="25"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        {step.icon}
                      </svg>
                    </div>

                    <span className="font-serif text-3xl text-[#B78E46]">
                      {step.number}
                    </span>

                    {/* Linha decorativa */}
                    <div
                      className="relative h-px flex-1 bg-[#B78E46]/25"
                      aria-hidden="true"
                    >
                      <div className="absolute inset-y-0 left-0 w-0 bg-[#B78E46] transition-all duration-500 group-hover:w-full motion-reduce:transition-none" />
                    </div>
                  </div>

                  {/* Conteúdo */}
                  <h3 className="text-[23px] font-bold leading-tight text-[#0E2C45]">
                    {step.title}
                  </h3>

                  <p className="mt-3 max-w-xs text-sm leading-[1.85] font-normal">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>

            {/* Observação */}
            <div className="mt-10 flex items-start gap-3 border-t border-[#B78E46]/20 pt-5 md:mt-12">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#926E2F"
                strokeWidth="1.5"
                className="mt-0.5 shrink-0"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 11v5M12 7.5v.5" />
              </svg>

              <p className="text-xs leading-relaxed text-[#526473]">
                Cada solicitação possui suas particularidades. A decisão final é
                de responsabilidade da autoridade consular.
              </p>
            </div>
          </div>
        </section>
      </section>

      {/* Serviços de vistos e passaportes */}
      {/* <ServicesSection onContact={openChat} /> */}

      <section className="py-20 px-6" style={{ backgroundColor: palette.pale }}>
        <div className="max-w-7xl mx-auto">
          <CardsBar />
        </div>
      </section>

      {/* <section
        className="py-20 px-6"
        style={{ backgroundColor: palette.subtle }}
      >
        <div className="max-w-7xl mx-auto">
          <Savan />
        </div>
      </section>

      <section className="py-20 px-6" style={{ backgroundColor: palette.pale }}>
        <div className="max-w-7xl mx-auto">
          <EuroTuor />
        </div>
      </section>

      <section
        className="py-20 px-6"
        style={{ backgroundColor: palette.subtle }}
      >
        <div className="max-w-7xl mx-auto">
          <Featured />
        </div>
      </section>

      <section className="py-20 px-6" style={{ backgroundColor: palette.pale }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <span
              className="text-sm font-semibold uppercase tracking-widest"
              style={{ color: palette.gold }}
            >
              Opções selecionadas
            </span>
            <h2
              className="text-4xl font-bold mt-3"
              style={{ color: palette.navy }}
            >
              Hospedagem Premium
            </h2>
            <p className="mt-3" style={{ color: `${palette.navy}aa` }}>
              Conheça nossas opções de acomodação em destinos incríveis.
            </p>
          </div>
          <div
            className="rounded-3xl p-3 md:p-8 border"
            style={{
              backgroundColor: "white",
              borderColor: `${palette.navy}15`,
              boxShadow: "0 12px 35px rgba(14,44,69,0.08)",
            }}
          >
            <AccommodationList isAdmin={false} />
          </div>
        </div>
      </section>

      <section
        className="py-20 px-6"
        style={{ backgroundColor: palette.subtle }}
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <span
              className="text-sm font-semibold uppercase tracking-widest"
              style={{ color: palette.gold }}
            >
              Sobre nós
            </span>
            <h2
              className="text-4xl font-bold mt-3 mb-6"
              style={{ color: palette.navy }}
            >
              Quem Somos
            </h2>
          </div>
          <div
            className="rounded-3xl p-8 md:p-12 border"
            style={{
              backgroundColor: "white",
              borderColor: `${palette.navy}15`,
              boxShadow: "0 12px 35px rgba(14,44,69,0.08)",
            }}
          >
            <p
              className="text-lg leading-relaxed"
              style={{ color: `${palette.navy}bb` }}
            >
              Somos uma agência especializada em criar experiências
              inesquecíveis. Seja uma viagem de férias, intercâmbio ou
              hospedagens exclusivas, nosso compromisso é com a sua satisfação e
              segurança. Conheça nossos destinos e venha viajar com
              tranquilidade!
            </p>
          </div>
        </div>
      </section>

      <section className="py-20 px-6" style={{ backgroundColor: palette.pale }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <span
              className="text-sm font-semibold uppercase tracking-widest"
              style={{ color: palette.gold }}
            >
              Destaque
            </span>
            <h2
              className="text-4xl font-bold mt-3"
              style={{ color: palette.navy }}
            >
              Por Que Escolher a AKS
            </h2>
            <p className="mt-3" style={{ color: `${palette.navy}aa` }}>
              Três razões para viajar com segurança e confiança.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "Promoções Relâmpago",
                description:
                  "Aproveite ofertas especiais em destinos selecionados por tempo limitado.",
              },
              {
                title: "Destinos Exóticos",
                description:
                  "Descubra lugares fora do comum com pacotes exclusivos e personalizados.",
              },
              {
                title: "Suporte 24/7",
                description:
                  "Nossa equipe está sempre disponível para te ajudar, antes, durante e depois da viagem.",
              },
            ].map((item, index) => (
              <div
                key={index}
                className="rounded-2xl p-8 transition-all duration-300 border"
                style={{
                  backgroundColor: "white",
                  borderColor: `${palette.navy}15`,
                  boxShadow: "0 4px 20px rgba(14,44,69,0.06)",
                }}
              >
                <h3
                  className="text-xl font-semibold mb-3"
                  style={{ color: palette.navy }}
                >
                  {item.title}
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: `${palette.navy}99` }}
                >
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        className="py-20 px-6"
        style={{ backgroundColor: palette.subtle }}
      >
        <div className="max-w-7xl mx-auto">
          <Companys />
        </div>
      </section>

      <section className="py-20 px-6" style={{ backgroundColor: palette.pale }}>
        <div className="max-w-7xl mx-auto">
          <Clients />
        </div>
      </section>

      <section
        className="py-20 px-6"
        style={{ backgroundColor: palette.subtle }}
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <span
              className="text-sm font-semibold uppercase tracking-widest"
              style={{ color: palette.gold }}
            >
              Satisfação
            </span>
            <h2
              className="text-4xl font-bold mt-3"
              style={{ color: palette.navy }}
            >
              O Que Dizem Nossos Viajantes
            </h2>
          </div>
          <div
            className="rounded-3xl p-8 md:p-12 border"
            style={{
              backgroundColor: palette.navy,
              borderColor: `${palette.gold}35`,
              boxShadow: "0 12px 35px rgba(14,44,69,0.12)",
            }}
          >
            <p
              className="italic text-lg leading-relaxed mb-6"
              style={{ color: palette.subtle }}
            >
              "A melhor experiência que já tive! Tudo muito organizado,
              atendimento rápido e destinos incríveis. Recomendo para todos que
              querem viajar com tranquilidade."
            </p>
            <p className="font-semibold" style={{ color: palette.gold }}>
              — Mariana Costa
            </p>
          </div>
        </div>
      </section> */}

      <WhatsAppAssistant ref={assistantRef} />
      <CookieConsentBanner />

      <section className="py-20 px-6" style={{ backgroundColor: palette.pale }}>
        <div className="max-w-3xl mx-auto text-center">
          <span
            className="text-sm font-semibold uppercase tracking-widest block mb-4"
            style={{ color: palette.gold }}
          >
            Vamos começar
          </span>
          <h2
            className="text-4xl font-bold mb-6"
            style={{ color: palette.navy }}
          >
            Pronto Para Sua Próxima Aventura?
          </h2>
          <p
            className="text-lg mb-8 leading-relaxed"
            style={{ color: `${palette.navy}bb` }}
          >
            Clique abaixo e saiba tudo sobre nossas oportunidades incríveis de
            viagem. Nossa equipe está pronta para ajudá-lo!
          </p>
          <button
            onClick={openChat}
            className="px-10 py-4 rounded-xl font-bold text-base transition-all duration-200 hover:opacity-90"
            style={{ backgroundColor: palette.gold, color: palette.pale }}
          >
            Quero Conhecer!
          </button>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default App;
