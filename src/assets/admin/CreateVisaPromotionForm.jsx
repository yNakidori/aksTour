import React, { useId, useRef, useState } from "react";
import VisaPromotionCard from "../../components/VisaPromotionCard";
import {
  VISA_SERVICES, PROMOTION_TYPES, EMPTY_PROMOTION, validatePromotion, saveVisaPromotion,
} from "../../services/visaPromotionService";
import "../../components/visaPromotions.css";

function initialFields(promotion) {
  return {
    ...EMPTY_PROMOTION,
    ...(promotion || {}),
    desconto: promotion?.desconto == null ? "" : String(promotion.desconto),
    dataInicio: promotion?.dataInicio || "",
    dataFim: promotion?.dataFim || "",
  };
}

export default function CreateVisaPromotionForm({ promotion = null, onSaved, onCancel }) {
  const formId = useId();
  const [fields, setFields] = useState(() => initialFields(promotion));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const locked = useRef(false);
  const editing = Boolean(promotion?.id);
  const custom = fields.tipoDesconto === "personalizado";

  function change(name) {
    return event => {
      const value = event.target.type === "checkbox" ? event.target.checked : event.target.value;
      setFields(previous => ({
        ...previous, [name]: value,
        ...(name === "tipoDesconto" && value !== previous.tipoDesconto ? { desconto: "" } : {}),
        ...(name === "servico" && value !== previous.servico ? { servicoNome: "" } : {}),
      }));
      setFeedback(null);
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (locked.current) return;
    const invalid = validatePromotion(fields);
    if (invalid) {
      setFeedback({ error: true, text: invalid });
      return;
    }
    locked.current = true;
    setSaving(true);
    setFeedback(null);
    let savedId;
    try {
      savedId = await saveVisaPromotion(fields, promotion?.id || null);
      if (!editing) setFields(initialFields(null));
      setFeedback({ error: false, text: editing ? "Promoção atualizada." : "Promoção cadastrada com sucesso." });
    } catch (error) {
      console.error("Erro ao salvar promoção:", error);
      setFeedback({ error: true, text: "Não foi possível salvar a promoção. Verifique a conexão e as permissões." });
    } finally {
      locked.current = false;
      setSaving(false);
    }
    if (savedId) onSaved?.(savedId);
  }

  return (
    <form className="aks-promo-form" onSubmit={handleSubmit} noValidate>
      <fieldset disabled={saving} className="aks-promo-fields">
        <div className="aks-promo-field">
          <label htmlFor={formId + "-service"}>Serviço <span>*</span></label>
          <select id={formId + "-service"} value={fields.servico} onChange={change("servico")}>
            {VISA_SERVICES.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </div>
        {fields.servico === "outro" && (
          <div className="aks-promo-field">
            <label htmlFor={formId + "-serviceName"}>Nome do serviço <span>*</span></label>
            <input id={formId + "-serviceName"} type="text" maxLength={100} placeholder="Ex.: Visto neozelandês"
              value={fields.servicoNome} onChange={change("servicoNome")} required />
          </div>
        )}
        <div className="aks-promo-field">
          <label htmlFor={formId + "-title"}>Título da promoção <span>*</span></label>
          <input id={formId + "-title"} maxLength={140} type="text" placeholder="Ex.: Consultoria para visto americano"
            value={fields.titulo} onChange={change("titulo")} required />
        </div>
        <div className="aks-promo-field">
          <span className="aks-promo-label" id={formId + "-type-label"}>Tipo de desconto <span>*</span></span>
          <div className="aks-promo-radio-grid" role="radiogroup" aria-labelledby={formId + "-type-label"}>
            {PROMOTION_TYPES.map(item => (
              <label key={item.value} className={`aks-promo-radio ${fields.tipoDesconto === item.value ? "is-selected" : ""}`}>
                <input type="radio" name={formId + "-type"} value={item.value}
                  checked={fields.tipoDesconto === item.value} onChange={change("tipoDesconto")} /> {item.label}
              </label>
            ))}
          </div>
        </div>
        {!custom && (
          <div className="aks-promo-field">
            <label htmlFor={formId + "-discount"}>{fields.tipoDesconto === "percentual" ? "Desconto (%)" : "Desconto (R$)"} <span>*</span></label>
            <div className="aks-promo-number">
              {fields.tipoDesconto === "valor-fixo" && <span>R$</span>}
              <input id={formId + "-discount"} type="number" inputMode="decimal" min="0.01" step="0.01"
                max={fields.tipoDesconto === "percentual" ? 100 : 1000000}
                placeholder={fields.tipoDesconto === "percentual" ? "20" : "100,00"}
                value={fields.desconto} onChange={change("desconto")} required />
              {fields.tipoDesconto === "percentual" && <span>%</span>}
            </div>
          </div>
        )}
        <div className="aks-promo-field">
          <label htmlFor={formId + "-description"}>Descrição {custom ? <span>*</span> : <small>Opcional</small>}</label>
          <textarea id={formId + "-description"} rows={4} maxLength={800} value={fields.descricao} required={custom}
            placeholder="Condições, benefícios e detalhes da promoção..." onChange={change("descricao")} />
          <small className="aks-promo-count">{fields.descricao.length}/800</small>
        </div>
        <div className="aks-promo-dates">
          <div className="aks-promo-field">
            <label htmlFor={formId + "-start"}>Data de início <small>Opcional</small></label>
            <input id={formId + "-start"} type="date" value={fields.dataInicio}
              max={fields.dataFim || undefined} onChange={change("dataInicio")} />
          </div>
          <div className="aks-promo-field">
            <label htmlFor={formId + "-end"}>Data de encerramento <small>Opcional</small></label>
            <input id={formId + "-end"} type="date" value={fields.dataFim}
              min={fields.dataInicio || undefined} onChange={change("dataFim")} />
          </div>
        </div>
        <p className="aks-promo-hint">Sem datas, a promoção fica disponível enquanto estiver ativa.</p>
        <div className="aks-promo-checks">
          <label className="aks-promo-check">
            <input type="checkbox" checked={fields.ativo} onChange={change("ativo")} />
            <span><strong>Promoção ativa</strong><small>Autoriza a exibição no período definido.</small></span>
          </label>
          <label className="aks-promo-check">
            <input type="checkbox" checked={fields.destaque} onChange={change("destaque")} />
            <span><strong>Destacar na homepage</strong><small>Inclui a oferta entre as promoções em destaque.</small></span>
          </label>
        </div>
      </fieldset>

      <div className="aks-promo-preview">
        <p className="aks-promo-label">Pré-visualização da oferta</p>
        <VisaPromotionCard promotion={fields} preview />
      </div>

      {feedback && <div role={feedback.error ? "alert" : "status"} className={`aks-promo-feedback ${feedback.error ? "is-error" : "is-success"}`}>{feedback.text}</div>}

      <div className="aks-promo-actions">
        {onCancel && <button type="button" disabled={saving} className="aks-promo-secondary" onClick={onCancel}>Cancelar edição</button>}
        <button type="submit" disabled={saving} className="aks-promo-primary">
          {saving ? "Salvando..." : editing ? "Salvar alterações" : "Cadastrar promoção"} <span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  );
}
