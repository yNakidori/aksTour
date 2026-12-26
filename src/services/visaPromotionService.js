import {
  collection, doc, query, where, onSnapshot, addDoc,
  updateDoc, deleteDoc, serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/firbase";

export const VISA_SERVICES = [
  { value: "visto-americano", label: "Visto americano" },
  { value: "visto-canadense", label: "Visto canadense" },
  { value: "visto-australiano", label: "Visto australiano" },
  { value: "outro", label: "Outro serviço" },
];

export const PROMOTION_TYPES = [
  { value: "percentual", label: "Percentual" },
  { value: "valor-fixo", label: "Valor fixo" },
  { value: "personalizado", label: "Oferta personalizada" },
];

export const EMPTY_PROMOTION = {
  servico: "visto-americano",
  servicoNome: "",
  titulo: "",
  descricao: "",
  tipoDesconto: "percentual",
  desconto: "",
  dataInicio: "",
  dataFim: "",
  ativo: true,
  destaque: true,
};

const collectionRef = () => collection(db, "visaPromotions");
const promotionRef = id => doc(db, "visaPromotions", id);
const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const decimal = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
const brazilDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit",
});

export function todayInBrazil(now = new Date()) {
  const parts = Object.fromEntries(brazilDate.formatToParts(now).map(part => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00Z");
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function formatPromotionDate(value) {
  if (!value || !validDate(value)) return "";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC",
  }).format(new Date(value + "T00:00:00Z"));
}

export function serviceLabel(fields) {
  if (fields.servico === "outro") return String(fields.servicoNome || "").trim() || "Outro serviço";
  return VISA_SERVICES.find(item => item.value === fields.servico)?.label || String(fields.servicoNome || "").trim() || "Serviço de visto";
}

export function formatOffer(promotion) {
  if (promotion.tipoDesconto === "personalizado") return "Condição especial";
  const value = promotion.desconto === "" || promotion.desconto == null ? NaN : Number(promotion.desconto);
  if (!Number.isFinite(value) || value <= 0) return "Desconto especial";
  return promotion.tipoDesconto === "percentual"
    ? `${decimal.format(value)}% de desconto`
    : `${currency.format(value)} de desconto`;
}

// As datas são dias civis no fuso de São Paulo; início e fim são inclusivos.
export function promotionStatus(promotion, today = todayInBrazil()) {
  if (promotion.ativo !== true) return "inativa";
  if ((promotion.dataInicio && !validDate(promotion.dataInicio)) ||
      (promotion.dataFim && !validDate(promotion.dataFim)) ||
      (promotion.dataInicio && promotion.dataFim && promotion.dataInicio > promotion.dataFim)) return "invalida";
  if (promotion.dataInicio && promotion.dataInicio > today) return "agendada";
  if (promotion.dataFim && promotion.dataFim < today) return "encerrada";
  return "vigente";
}

export function filterVisiblePromotions(items, { today = todayInBrazil(), servico, featuredOnly = false, max } = {}) {
  const visible = items.filter(item => promotionStatus(item, today) === "vigente" &&
    (!servico || item.servico === servico) && (!featuredOnly || item.destaque === true));
  return Number.isInteger(max) && max >= 0 ? visible.slice(0, max) : visible;
}

export function validatePromotion(fields) {
  const title = String(fields.titulo || "").trim();
  const description = String(fields.descricao || "").trim();
  if (!VISA_SERVICES.some(service => service.value === fields.servico)) return "Selecione um serviço.";
  if (fields.servico === "outro" && !String(fields.servicoNome || "").trim()) return "Informe o nome do serviço.";
  if (String(fields.servicoNome || "").trim().length > 100) return "O nome do serviço deve ter até 100 caracteres.";
  if (!title || title.length > 140) return "Informe um título com até 140 caracteres.";
  if (description.length > 800) return "A descrição deve ter até 800 caracteres.";
  if (!PROMOTION_TYPES.some(type => type.value === fields.tipoDesconto)) return "Selecione um tipo de oferta.";
  if (fields.tipoDesconto === "personalizado" && !description) return "Descreva a condição especial oferecida.";
  if (fields.tipoDesconto !== "personalizado") {
    const raw = String(fields.desconto ?? "").trim().replace(",", ".");
    const number = Number(raw);
    if (!raw || !/^\d+(?:\.\d{1,2})?$/.test(raw) || !Number.isFinite(number) || number <= 0) {
      return "Informe um desconto maior que zero, com até duas casas decimais.";
    }
    if (fields.tipoDesconto === "percentual" && number > 100) return "O desconto percentual não pode ultrapassar 100%.";
    if (fields.tipoDesconto === "valor-fixo" && number > 1000000) return "Informe um valor de desconto de até R$ 1.000.000.";
  }
  if (fields.dataInicio && !validDate(fields.dataInicio)) return "Informe uma data de início válida.";
  if (fields.dataFim && !validDate(fields.dataFim)) return "Informe uma data de encerramento válida.";
  if (fields.dataInicio && fields.dataFim && fields.dataInicio > fields.dataFim) return "O encerramento não pode ser anterior ao início.";
  return "";
}

function updatedAtMs(value) {
  if (!value) return 0;
  const ms = typeof value.toMillis === "function" ? value.toMillis() : new Date(value).getTime();
  return Number.isFinite(ms) ? ms : 0;
}
function mapped(snapshot) {
  return snapshot.docs.map(item => ({ ...item.data(), id: item.id }))
    .sort((a, b) => updatedAtMs(b.dataAtualizacao || b.dataCriacao) - updatedAtMs(a.dataAtualizacao || a.dataCriacao));
}

export function subscribeVisaPromotions(onData, onError) {
  return onSnapshot(collectionRef(), snapshot => onData(mapped(snapshot)), onError);
}

// O público consulta apenas registros ativos. A janela de validade é filtrada na UI.
export function subscribePublicVisaPromotions(onData, onError) {
  return onSnapshot(query(collectionRef(), where("ativo", "==", true)),
    snapshot => {
      const items = mapped(snapshot).sort((a, b) => Number(b.destaque === true) - Number(a.destaque === true));
      onData(items);
    }, onError);
}

export async function saveVisaPromotion(fields, id = null) {
  const invalid = validatePromotion(fields);
  if (invalid) throw new Error(invalid);
  const data = {
    servico: fields.servico,
    servicoNome: serviceLabel(fields),
    titulo: String(fields.titulo).trim(),
    descricao: String(fields.descricao || "").trim(),
    tipoDesconto: fields.tipoDesconto,
    desconto: fields.tipoDesconto === "personalizado" ? null : Number(String(fields.desconto).replace(",", ".")),
    dataInicio: fields.dataInicio || null,
    dataFim: fields.dataFim || null,
    ativo: fields.ativo === true,
    destaque: fields.destaque === true,
    dataAtualizacao: serverTimestamp(),
  };
  if (id) {
    await updateDoc(promotionRef(id), data);
    return id;
  }
  const ref = await addDoc(collectionRef(), { ...data, dataCriacao: serverTimestamp() });
  return ref.id;
}

export async function setVisaPromotionActive(id, active) {
  await updateDoc(promotionRef(id), { ativo: active === true, dataAtualizacao: serverTimestamp() });
}

export async function removeVisaPromotion(id) {
  await deleteDoc(promotionRef(id));
}
