import React, { useEffect } from "react";
import Navbar from "./assets/navbar";
import Footer from "./assets/footer";
import founderPhoto from "./assets/images/Andreia.jpeg";

const palette = {
  navy: "#0E2C45",
  gold: "#B78E46",
  pale: "#FAF8F4",
  subtle: "#F2EEE7",
};

const values = [
  {
    title: "Transparência",
    description:
      "Informações claras sobre os procedimentos, requisitos e etapas, para que você possa tomar decisões com mais confiança.",
    icon: (
      <>
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
  },
  {
    title: "Atendimento humano",
    description:
      "Cada pessoa possui uma história e necessidades diferentes. Nosso atendimento respeita as particularidades de cada solicitação.",
    icon: (
      <>
        <circle cx="9" cy="7" r="4" />
        <path d="M2 21v-2a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v2M17 4a4 4 0 0 1 0 7M22 21v-2a6 6 0 0 0-4-5.7" />
      </>
    ),
  },
  {
    title: "Atenção aos detalhes",
    description:
      "Cuidado na organização das informações e documentos, com orientação responsável ao longo do processo.",
    icon: (
      <>
        <rect x="5" y="4" width="14" height="18" rx="2" />
        <rect x="9" y="2" width="6" height="4" rx="1" />
        <path d="m9 12 2 2 4-4M9 18h6" />
      </>
    ),
  },
];

function SectionLabel({ children }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-px w-9 shrink-0 bg-[#B78E46]" aria-hidden="true" />
      <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#926E2F]">
        {children}
      </span>
    </div>
  );
}

export default function About() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Sobre nós | AKS Vistos e Viagens";
    const description =
      "Conheça a história da AKS Vistos e Viagens e de sua fundadora, Andreia K. Sampaio. Assessoria para vistos consulares, passaportes brasileiros e planejamento de viagens.";
    let meta = document.querySelector('meta[name="description"]');
    const created = !meta;
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }
    const previousDescription = meta.getAttribute("content");
    meta.setAttribute("content", description);
    return () => {
      document.title = previousTitle;
      if (created) meta.remove();
      else if (previousDescription === null) meta.removeAttribute("content");
      else meta.setAttribute("content", previousDescription);
    };
  }, []);

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{ backgroundColor: palette.pale, color: palette.navy }}
    >
      <Navbar />

      <main className="flex-1 pt-[75px] min-[900px]:pt-[87px]">
        {/* História e apresentação da fundadora */}
        <section aria-labelledby="about-title" className="py-12 md:py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16 xl:gap-20">
              <div className="min-w-0 lg:py-4">
                <SectionLabel>Sobre nós · Conheça a AKS</SectionLabel>

                <h1
                  id="about-title"
                  className="mt-5 max-w-2xl font-serif text-[clamp(2.5rem,4.5vw,4.5rem)] font-normal leading-[1.04] tracking-[-0.035em] text-[#0E2C45]"
                >
                  Uma história construída com{" "}
                  <em className="font-normal text-[#926E2F]">experiência.</em>
                </h1>

                <p className="mt-6 max-w-xl text-base leading-[1.85] text-[#405668] md:text-lg">
                  A AKS nasceu da paixão por viagens e do propósito de tornar os
                  processos de vistos e documentação mais claros, organizados e
                  tranquilos.
                </p>

                <div
                  className="mt-8 h-px w-14 bg-[#B78E46]"
                  aria-hidden="true"
                />

                <div className="mt-8 max-w-[620px]">
                  <h2 className="font-serif text-2xl font-normal leading-tight text-[#0E2C45] md:text-3xl">
                    De uma experiência pessoal a um propósito profissional.
                  </h2>

                  <div className="mt-5 space-y-4 text-[15px] leading-[1.85] text-[#405668] md:text-base">
                    <p>
                      A trajetória de Andreia K. Sampaio, fundadora da AKS,
                      ganhou um novo significado quando enfrentou os desafios de
                      solicitar o visto americano. Após uma primeira negativa,
                      dedicou-se a estudar o processo, preparar-se e realizar
                      uma nova solicitação, que foi aprovada.
                    </p>
                    <p>
                      Essa vivência despertou o interesse pela especialização em
                      assessoria para vistos consulares e passaportes
                      brasileiros, unindo conhecimento, experiência pessoal e
                      paixão pelo turismo.
                    </p>
                    <p>
                      Hoje, a AKS oferece atendimento próximo e personalizado,
                      auxiliando na organização da documentação de viagem e no
                      planejamento de experiências nacionais e internacionais.
                      Nosso compromisso é orientar cada cliente com clareza,
                      responsabilidade e respeito às suas necessidades.
                    </p>
                  </div>
                </div>
              </div>

              {/* Retrato institucional: identificação fora da fotografia */}
              <figure className="m-0 w-full min-w-0">
                <div className="relative overflow-hidden bg-[#E9E1D4]">
                  <img
                    src={founderPhoto}
                    alt="Andreia K. Sampaio, fundadora da AKS Vistos e Viagens"
                    className="block aspect-[4/5] w-full object-cover object-[50%_35%] sm:aspect-[5/4] lg:aspect-[4/5]"
                    fetchPriority="high"
                    decoding="async"
                  />
                </div>
                <figcaption className="border-b border-[#B78E46]/30 py-5 md:py-6">
                  <div className="flex items-start gap-4">
                    <span
                      className="mt-1 h-11 w-0.5 shrink-0 bg-[#B78E46]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-serif text-2xl leading-tight text-[#0E2C45] md:text-3xl">
                        Andreia K. Sampaio
                      </p>
                      <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#926E2F]">
                        Fundadora da AKS
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#526473]">
                        Assessoria em vistos, passaportes e viagens.
                      </p>
                    </div>
                  </div>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* Valores institucionais */}
        <section
          aria-labelledby="values-title"
          className="border-y border-[#B78E46]/20 py-12 md:py-16"
          style={{ backgroundColor: palette.subtle }}
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="mb-9 grid gap-4 lg:grid-cols-2 lg:items-end">
              <div>
                <SectionLabel>Nosso compromisso</SectionLabel>
                <h2
                  id="values-title"
                  className="mt-4 font-serif text-3xl font-normal leading-tight text-[#0E2C45] md:text-4xl"
                >
                  O que orienta nosso trabalho.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-[1.85] text-[#526473] lg:justify-self-end">
                Acreditamos que um atendimento de qualidade começa pela
                confiança e pelo cuidado com cada pessoa.
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-3 md:gap-8 lg:gap-12">
              {values.map((value) => (
                <div
                  key={value.title}
                  className="group border-t border-[#B78E46]/35 pt-6"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="30"
                    height="30"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="text-[#926E2F] transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transition-none motion-reduce:transform-none"
                  >
                    {value.icon}
                  </svg>
                  <h3 className="mt-4 font-serif text-2xl font-normal text-[#0E2C45]">
                    {value.title}
                  </h3>
                  <p className="mt-3 text-sm leading-[1.85] text-[#405668]">
                    {value.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Encerramento institucional */}
        <section className="px-6 py-14 text-center md:py-20">
          <div className="mx-auto max-w-3xl">
            <p className="font-serif text-2xl italic leading-[1.3] text-[#0E2C45] md:text-4xl">
              Porque acreditamos que uma grande viagem começa muito antes do
              embarque.
            </p>
            <div
              className="mx-auto mt-6 h-px w-12 bg-[#B78E46]"
              aria-hidden="true"
            />
            <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.24em] text-[#926E2F]">
              AKS Vistos e Viagens
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
