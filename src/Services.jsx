import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import Navbar from "./assets/navbar";
import Footer from "./assets/footer";
import WhatsAppAssistant from "./assets/generic/WhatsAppAssistant";

const palette = {
  navy: "#0E2C45",
  gold: "#B78E46",
  pale: "#FAF8F4",
  subtle: "#F2EEE7",
};

const title = "Assessoria para vistos e passaportes | AKS Vistos e Viagens";
const description =
  "Conheça as etapas do visto americano, renovação, formulário DS-160, tipos de vistos, passaporte brasileiro e autorizações eletrônicas de viagem.";

const sources = {
  usa: "https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visitor.html",
  ds160:
    "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/forms/ds-160-online-nonimmigrant-visa-application.html",
  study:
    "https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html",
  passport:
    "https://www.gov.br/pt-br/servicos/obter-passaporte-comum-para-brasileiro/",
  canada:
    "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/check-visa-eta.html",
  nz: "https://www.immigration.govt.nz/visas/new-zealand-electronic-travel-authority-nzeta/",
};

const sections = [
  ["visto-americano", "Visto americano"],
  ["renovacao-visto-americano", "Renovação de visto"],
  ["tipos-de-visto-americano", "Tipos de visto"],
  ["como-tirar-visto-americano", "Como solicitar"],
  ["vistos-outros-paises", "Outros países"],
  ["passaporte-brasileiro", "Passaporte"],
  ["autorizacoes-eletronicas", "Autorizações"],
  ["perguntas-frequentes", "Dúvidas"],
];

const visaTypes = [
  {
    code: "B-1",
    title: "Visto de negócios",
    description:
      "Para determinadas atividades comerciais temporárias, como reuniões e conferências. Não autoriza emprego regular nos EUA.",
  },
  {
    code: "B-2",
    title: "Visto de turismo",
    description:
      "Para viagens de lazer, visitas a familiares e outras finalidades pessoais permitidas.",
  },
  {
    code: "B-1/B-2",
    title: "Turismo e negócios",
    description:
      "Combina as finalidades de visita temporária das categorias B-1 e B-2.",
  },
  {
    code: "F-1 / M-1",
    title: "Visto de estudante",
    description:
      "Categorias destinadas a estudos acadêmicos ou profissionais, conforme o programa e a instituição de ensino.",
  },
];

const steps = [
  {
    title: "Documentos e informações",
    description:
      "Organize os dados pessoais, informações da viagem e documentos pertinentes ao seu perfil.",
  },
  {
    title: "Formulário DS-160",
    description:
      "Preencha e revise as informações da solicitação de visto de não imigrante.",
  },
  {
    title: "Pagamento da taxa",
    description:
      "Consulte os valores e siga as instruções de pagamento aplicáveis à categoria.",
  },
  {
    title: "CASV e entrevista",
    description:
      "Realize os agendamentos e compareça às etapas exigidas para a sua solicitação.",
  },
];

const faqs = [
  {
    question: "Como tirar o visto americano pela primeira vez?",
    answer:
      "Em geral, o processo envolve a definição da categoria, o formulário DS-160, o pagamento da taxa e os agendamentos exigidos. Consulte as instruções oficiais para o seu perfil.",
  },
  {
    question: "Quais documentos são necessários para tirar o visto americano?",
    answer:
      "A documentação depende da categoria e do perfil do solicitante. Passaporte, confirmação do DS-160 e outros comprovantes podem ser necessários. A lista deve ser conferida nas instruções consulares.",
  },
  {
    question: "É possível renovar o visto americano sem entrevista?",
    answer:
      "A dispensa de entrevista depende dos critérios consulares vigentes e das circunstâncias individuais. A renovação não garante a dispensa, e a autoridade consular pode solicitar uma entrevista.",
  },
  {
    question: "Quanto custa tirar o visto americano?",
    answer:
      "As taxas variam conforme a categoria e podem ser atualizadas. Consulte os valores oficiais antes de pagar. O eventual custo da assessoria é separado das taxas governamentais.",
  },
  {
    question: "Quanto tempo demora para conseguir o visto americano?",
    answer:
      "O prazo varia conforme a disponibilidade de agendamentos, a categoria e a análise consular. Não existe um prazo de aprovação garantido.",
  },
  {
    question: "Preciso contratar uma assessoria para tirar meu passaporte?",
    answer:
      "Não. A solicitação pode ser feita diretamente pelos canais oficiais da Polícia Federal. A assessoria documental é um serviço opcional de apoio à organização das etapas.",
  },
  {
    question: "A assessoria garante a aprovação do visto?",
    answer:
      "Não. A assessoria auxilia na organização do processo, mas a decisão sobre o visto pertence exclusivamente à autoridade competente.",
  },
];

function SectionHeading({ id, eyebrow, children, description }) {
  return (
    <div className="mb-8 md:mb-11">
      <div className="flex items-center gap-3">
        <span className="h-px w-8 bg-[#B78E46]" aria-hidden="true" />
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#926E2F]">
          {eyebrow}
        </span>
      </div>
      <h2
        id={id}
        className="mt-4 font-serif text-3xl font-normal leading-tight tracking-tight text-[#0E2C45] md:text-4xl"
      >
        {children}
      </h2>
      {description && (
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#526473] md:text-base">
          {description}
        </p>
      )}
    </div>
  );
}

function OfficialLink({ href, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 border-b border-[#B78E46] pb-1 text-sm font-semibold text-[#0E2C45] hover:text-[#926E2F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#926E2F]"
    >
      {children}
      <span aria-hidden="true">↗</span>
    </a>
  );
}

function Checklist({ items }) {
  return (
    <ul className="mt-5 space-y-3 p-0">
      {items.map((item) => (
        <li
          key={item}
          className="flex items-start gap-3 text-sm leading-relaxed text-[#405668]"
        >
          <span aria-hidden="true" className="font-semibold text-[#926E2F]">
            ✓
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function usePageSeo() {
  useEffect(() => {
    const previousTitle = document.title;
    const existing = document.querySelector('meta[name="description"]');
    const meta = existing || document.createElement("meta");
    const previousDescription = meta.getAttribute("content");
    document.title = title;
    meta.setAttribute("name", "description");
    meta.setAttribute("content", description);
    if (!existing) document.head.appendChild(meta);
    return () => {
      document.title = previousTitle;
      if (!existing) meta.remove();
      else if (previousDescription === null) meta.removeAttribute("content");
      else meta.setAttribute("content", previousDescription);
    };
  }, []);
}

export default function Services() {
  const assistantRef = useRef(null);
  const openChat = () => assistantRef.current?.openChat();
  usePageSeo();

  return (
    <>
      <Navbar />
      <main
        className="min-h-screen pt-[76px] min-[900px]:pt-[87px]"
        style={{ backgroundColor: palette.pale, color: palette.navy }}
      >
        {/* Abertura editorial, sem imagem ou chamada comercial redundante */}
        <section
          aria-labelledby="services-title"
          className="relative overflow-hidden border-b border-[#B78E46]/25"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-32 -top-48 hidden h-[520px] w-[520px] rounded-full border border-[#B78E46]/20 lg:block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-36 hidden h-[520px] w-[520px] rounded-full border border-[#B78E46]/15 lg:block"
          />
          <div className="relative mx-auto max-w-7xl px-6 pb-12 pt-7 md:pb-16 md:pt-9">
            <nav
              aria-label="Localização na página"
              className="flex items-center gap-3 text-xs text-[#526473]"
            >
              <Link to="/" className="hover:underline">
                Início
              </Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Vistos e passaportes</span>
            </nav>
            <div className="mt-10 grid items-end gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:gap-16">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#926E2F]">
                  AKS Vistos e Viagens · Assessoria documental
                </p>
                <h1
                  id="services-title"
                  className="mt-4 max-w-3xl font-serif text-[clamp(2.5rem,5vw,4.5rem)] font-normal leading-[1.06] tracking-[-0.035em]"
                >
                  Assessoria para vistos{" "}
                  <em className="font-normal text-[#926E2F]">e passaportes.</em>
                </h1>
              </div>
              <p className="max-w-md border-l border-[#B78E46]/60 pl-5 text-base leading-[1.85] text-[#526473]">
                Entenda como solicitar ou renovar seu visto americano, preparar
                a documentação e conhecer os requisitos de outros destinos
                internacionais.
              </p>
            </div>
          </div>
        </section>

        {/* Índice com links reais para o conteúdo */}
        <nav
          aria-label="Índice de serviços"
          className="text-[16px] border-b border-[#B78E46]/20 bg-[#B78E46]"
        >
          <ul className="mx-auto flex max-w-7xl flex-wrap gap-x-6 gap-y-2 px-6 py-4">
            {sections.map(([id, label]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="inline-block py-2 text-xl font-semibold text-[#0E2C45] transition-colors hover:text-[#926E2F] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#926E2F]"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Primeira solicitação e renovação */}
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-2 md:gap-0 md:py-20">
          <section
            id="visto-americano"
            aria-labelledby="visto-title"
            className="scroll-mt-28 md:border-r md:border-[#B78E46]/25 md:pr-12"
          >
            <SectionHeading
              id="visto-title"
              eyebrow="01 — Primeira solicitação"
            >
              Assessoria para visto americano
            </SectionHeading>
            <p className="text-sm leading-[1.85] text-[#526473] md:text-base">
              Se você pretende viajar aos Estados Unidos, o primeiro passo é
              entender a categoria de visto adequada e preparar a documentação.
              A AKS auxilia na organização das informações e das etapas da
              solicitação.
            </p>
            <Checklist
              items={[
                "Organização dos documentos e informações",
                "Auxílio com o formulário DS-160",
                "Orientações sobre taxas e agendamentos",
                "Preparação para as etapas consulares",
              ]}
            />
            <div className="mt-7">
              <a
                href="#como-tirar-visto-americano"
                className="border-b border-[#B78E46] pb-1 text-sm font-semibold hover:text-[#926E2F]"
              >
                Conheça o passo a passo <span aria-hidden="true">→</span>
              </a>
            </div>
          </section>
          <section
            id="renovacao-visto-americano"
            aria-labelledby="renewal-title"
            className="scroll-mt-28 border-t border-[#B78E46]/25 pt-9 md:border-t-0 md:pl-12 md:pt-0"
          >
            <SectionHeading id="renewal-title" eyebrow="02 — Novo pedido">
              Renovação de visto americano
            </SectionHeading>
            <p className="text-sm leading-[1.85] text-[#526473] md:text-base">
              Seu visto venceu ou está próximo do vencimento? A renovação exige
              uma nova solicitação e deve seguir os critérios consulares em
              vigor. Conte com apoio para organizar essa etapa.
            </p>
            <Checklist
              items={[
                "Conferência das informações do visto anterior",
                "Organização do novo pedido",
                "Verificação das instruções sobre entrevista",
                "Orientações para agendamentos necessários",
              ]}
            />
            <div className="mt-7">
              <OfficialLink href={sources.usa}>
                Consultar instruções oficiais
              </OfficialLink>
            </div>
          </section>
        </div>

        {/* Categorias de visto: conteúdo visível, sem carrossel */}
        <section
          id="tipos-de-visto-americano"
          aria-labelledby="types-title"
          className="scroll-mt-28 border-y border-[#B78E46]/20 bg-[#F2EEE7] py-14 md:py-20"
        >
          <div className="mx-auto max-w-7xl px-6">
            <SectionHeading
              id="types-title"
              eyebrow="03 — Finalidade da viagem"
              description="Os vistos americanos são classificados de acordo com o objetivo da viagem. Conheça algumas das categorias mais comuns de não imigrante."
            >
              Quais são os tipos de visto para os EUA?
            </SectionHeading>
            <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {visaTypes.map((visa) => (
                <article
                  key={visa.code}
                  className="group border-t border-[#B78E46]/45 pt-5"
                >
                  <span className="font-serif text-3xl text-[#926E2F]">
                    {visa.code}
                  </span>
                  <h3 className="mt-3 font-serif text-2xl leading-tight">
                    {visa.title}
                  </h3>
                  <p className="mt-3 text-sm leading-[1.8] text-[#526473]">
                    {visa.description}
                  </p>
                </article>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
              <OfficialLink href={sources.usa}>
                Vistos de visitante
              </OfficialLink>
              <OfficialLink href={sources.study}>
                Vistos de estudante
              </OfficialLink>
            </div>
          </div>
        </section>

        {/* Processo */}
        <section
          id="como-tirar-visto-americano"
          aria-labelledby="steps-title"
          className="scroll-mt-28 py-14 md:py-20"
        >
          <div className="mx-auto max-w-7xl px-6">
            <SectionHeading
              id="steps-title"
              eyebrow="04 — Guia de solicitação"
              description="Um resumo das etapas normalmente envolvidas no pedido de visto americano. As exigências podem variar conforme o caso."
            >
              Como tirar o visto americano?
            </SectionHeading>
            <ol className="grid list-none gap-8 p-0 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <li key={step.title} className="group">
                  <div className="mb-5 flex items-center gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#B78E46]/50 font-serif text-xl text-[#926E2F]">
                      0{index + 1}
                    </span>
                    <span
                      aria-hidden="true"
                      className="relative h-px flex-1 bg-[#B78E46]/30"
                    >
                      <span className="absolute inset-y-0 left-0 w-0 bg-[#B78E46] transition-all duration-500 group-hover:w-full motion-reduce:transition-none" />
                    </span>
                  </div>
                  <h3 className="font-serif text-xl leading-tight">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-[1.8] text-[#526473]">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
            <div className="mt-8">
              <OfficialLink href={sources.ds160}>
                Informações oficiais sobre o DS-160
              </OfficialLink>
            </div>
          </div>
        </section>

        {/* Outros destinos: informações gerais, sem prometer serviços não confirmados */}
        <section
          id="vistos-outros-paises"
          aria-labelledby="countries-title"
          className="scroll-mt-28 border-y border-[#B78E46]/20 bg-[#F2EEE7] py-14 md:py-20"
        >
          <div className="mx-auto max-w-7xl px-6">
            <SectionHeading
              id="countries-title"
              eyebrow="05 — Destinos internacionais"
              description="Cada país possui regras próprias de entrada. Antes de viajar, confira a documentação exigida para sua nacionalidade, finalidade e duração da estadia."
            >
              Vistos para outros países
            </SectionHeading>
            <div className="grid gap-5 md:grid-cols-2">
              <article className="border border-[#B78E46]/25 bg-[#FAF8F4] p-6 md:p-8">
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#926E2F]">
                  América do Norte
                </p>
                <h3 className="mt-3 font-serif text-2xl">
                  Visto canadense e eTA
                </h3>
                <p className="mt-3 text-sm leading-[1.8] text-[#526473]">
                  O Canadá pode exigir visto de visitante ou autorização
                  eletrônica de viagem, conforme o perfil do viajante e os
                  critérios de elegibilidade.
                </p>
                <div className="mt-5">
                  <OfficialLink href={sources.canada}>
                    Requisitos oficiais do Canadá
                  </OfficialLink>
                </div>
              </article>
              <article className="border border-[#B78E46]/25 bg-[#FAF8F4] p-6 md:p-8">
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#926E2F]">
                  Oceania
                </p>
                <h3 className="mt-3 font-serif text-2xl">
                  Nova Zelândia e NZeTA
                </h3>
                <p className="mt-3 text-sm leading-[1.8] text-[#526473]">
                  Viajantes elegíveis podem utilizar a NZeTA para determinadas
                  viagens. Outros precisam solicitar um visto adequado antes do
                  embarque.
                </p>
                <div className="mt-5">
                  <OfficialLink href={sources.nz}>
                    Requisitos oficiais da Nova Zelândia
                  </OfficialLink>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Passaportes e autorizações */}
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-2 md:gap-0 md:py-20">
          <section
            id="passaporte-brasileiro"
            aria-labelledby="passport-title"
            className="scroll-mt-28 md:border-r md:border-[#B78E46]/25 md:pr-12"
          >
            <SectionHeading id="passport-title" eyebrow="06 — Documentação">
              Como tirar o passaporte brasileiro?
            </SectionHeading>
            <p className="text-sm leading-[1.85] text-[#526473] md:text-base">
              A emissão de passaporte brasileiro no Brasil é realizada pela
              Polícia Federal. O solicitante pode iniciar o pedido diretamente
              pelo canal oficial, sem contratar intermediários.
            </p>
            <Checklist
              items={[
                "Conferência da documentação exigida",
                "Preenchimento da solicitação",
                "Pagamento e agendamento conforme instruções oficiais",
                "Comparecimento e retirada do documento",
              ]}
            />
            <div className="mt-7">
              <OfficialLink href={sources.passport}>
                Solicitar pelo portal oficial
              </OfficialLink>
            </div>
          </section>
          <section
            id="autorizacoes-eletronicas"
            aria-labelledby="eta-title"
            className="scroll-mt-28 border-t border-[#B78E46]/25 pt-9 md:border-t-0 md:pl-12 md:pt-0"
          >
            <SectionHeading
              id="eta-title"
              eyebrow="07 — Autorizações de viagem"
            >
              Autorizações eletrônicas de viagem
            </SectionHeading>
            <p className="text-sm leading-[1.85] text-[#526473] md:text-base">
              Autorizações eletrônicas são exigidas por alguns destinos para
              viajantes elegíveis. Elas não substituem todos os tipos de visto e
              não garantem a entrada no país.
            </p>
            <div className="mt-5 divide-y divide-[#B78E46]/20 border-y border-[#B78E46]/20">
              <div className="flex items-center justify-between gap-4 py-4">
                <div>
                  <h3 className="font-serif text-xl">eTA</h3>
                  <p className="text-sm text-[#526473]">Canadá</p>
                </div>
                <OfficialLink href={sources.canada}>Requisitos</OfficialLink>
              </div>
              <div className="flex items-center justify-between gap-4 py-4">
                <div>
                  <h3 className="font-serif text-xl">NZeTA</h3>
                  <p className="text-sm text-[#526473]">Nova Zelândia</p>
                </div>
                <OfficialLink href={sources.nz}>Requisitos</OfficialLink>
              </div>
            </div>
          </section>
        </div>

        {/* FAQ nativo: respostas presentes no HTML renderizado */}
        <section
          id="perguntas-frequentes"
          aria-labelledby="faq-title"
          className="scroll-mt-28 border-y border-[#B78E46]/20 bg-[#F2EEE7] py-14 md:py-20"
        >
          <div className="mx-auto grid max-w-7xl gap-8 px-6 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
            <SectionHeading
              id="faq-title"
              eyebrow="08 — Perguntas frequentes"
              description="Respostas para dúvidas comuns sobre vistos, prazos e documentação de viagem."
            >
              Dúvidas sobre vistos e passaportes
            </SectionHeading>
            <div className="divide-y divide-[#B78E46]/25 border-y border-[#B78E46]/25">
              {faqs.map((faq) => (
                <details key={faq.question} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-sm font-semibold leading-relaxed hover:text-[#926E2F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#926E2F] [&::-webkit-details-marker]:hidden">
                    <span>{faq.question}</span>
                    <span
                      aria-hidden="true"
                      className="shrink-0 text-xl font-normal text-[#926E2F] transition-transform group-open:rotate-45 motion-reduce:transition-none"
                    >
                      +
                    </span>
                  </summary>
                  <p className="pb-5 pr-7 text-sm leading-[1.85] text-[#526473]">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Uma única chamada comercial no final */}
        <section aria-labelledby="contact-title" className="py-12 md:py-16">
          <div className="mx-auto flex max-w-7xl flex-col gap-7 px-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#926E2F]">
                Atendimento personalizado
              </p>
              <h2
                id="contact-title"
                className="mt-3 font-serif text-3xl font-normal md:text-4xl"
              >
                Vamos organizar sua próxima viagem?
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#526473]">
                Converse com nossa equipe sobre o apoio documental disponível
                para o seu caso.
              </p>
            </div>
            <button
              type="button"
              onClick={openChat}
              className="group inline-flex shrink-0 items-center justify-center gap-5 self-start bg-[#0E2C45] px-6 py-4 text-sm font-semibold text-white hover:bg-[#173E5D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#926E2F] md:self-auto"
            >
              Falar com um especialista{" "}
              <span
                aria-hidden="true"
                className="text-[#D4B477] transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
              >
                →
              </span>
            </button>
          </div>
          <p className="mx-auto mt-8 max-w-7xl px-6 text-xs leading-relaxed text-[#526473]">
            A AKS é uma empresa privada de assessoria documental, sem vínculo
            com órgãos governamentais. A contratação de assessoria é opcional e
            não garante a emissão de documentos, a concessão de vistos ou a
            entrada em outro país.
          </p>
        </section>
      </main>
      <WhatsAppAssistant ref={assistantRef} />
      <Footer />
    </>
  );
}
