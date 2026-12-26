import React, { useEffect, useMemo, useRef, useState } from "react";
import CreateVisaPromotionForm from "./CreateVisaPromotionForm";
import {
  subscribeVisaPromotions, setVisaPromotionActive, removeVisaPromotion,
  todayInBrazil, promotionStatus, serviceLabel, formatOffer, formatPromotionDate,
} from "../../services/visaPromotionService";
import "../../components/visaPromotions.css";

const statuses = {
  vigente: "Vigente",
  agendada: "Agendada",
  encerrada: "Encerrada",
  inativa: "Inativa",
  invalida: "Datas inválidas",
};
const normalize = value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export default function VisaPromotionList() {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [today, setToday] = useState(() => todayInBrazil());
  const [pending, setPending] = useState(null);
  const [message, setMessage] = useState(null);
  const [editing, setEditing] = useState(null);
  const locked = useRef(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    setLoadError("");
    return subscribeVisaPromotions(items => {
      setPromotions(items);
      setLoading(false);
      setLoadError("");
    }, error => {
      console.error("Erro ao carregar promoções:", error);
      setLoadError("Não foi possível carregar as promoções. Verifique a conexão e as permissões.");
      setLoading(false);
    });
  }, [retry]);

  useEffect(() => {
    const timer = setInterval(() => setToday(todayInBrazil()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (editing && !dialog.open) dialog.showModal();
    if (!editing && dialog.open) dialog.close();
  }, [editing]);

  const visible = useMemo(() => {
    const term = normalize(search);
    return promotions.filter(promotion => {
      const status = promotionStatus(promotion, today);
      if (filter !== "all" && status !== filter) return false;
      return !term || normalize(`${promotion.titulo} ${serviceLabel(promotion)} ${promotion.descricao || ""}`).includes(term);
    });
  }, [promotions, search, filter, today]);
  const activeCount = promotions.filter(promotion => promotionStatus(promotion, today) === "vigente").length;

  async function toggle(promotion) {
    if (locked.current) return;
    locked.current = true;
    setPending(promotion.id);
    setMessage(null);
    const active = promotion.ativo !== true;
    try {
      await setVisaPromotionActive(promotion.id, active);
      const status = promotionStatus({ ...promotion, ativo: active }, today);
      setMessage({ error: false, text: !active ? "Promoção desativada." :
        status === "vigente" ? "Promoção ativada e disponível no site." :
        "Promoção ativada. A exibição depende da validade definida." });
    } catch (error) {
      console.error(error);
      setMessage({ error: true, text: "Não foi possível alterar a promoção. Tente novamente." });
    } finally {
      locked.current = false;
      setPending(null);
    }
  }

  async function remove(promotion) {
    if (locked.current || !window.confirm(`Excluir permanentemente “${promotion.titulo}”?`)) return;
    locked.current = true;
    setPending(promotion.id);
    setMessage(null);
    try {
      await removeVisaPromotion(promotion.id);
      setMessage({ error: false, text: "Promoção excluída." });
    } catch (error) {
      console.error(error);
      setMessage({ error: true, text: "Não foi possível excluir a promoção. Tente novamente." });
    } finally {
      locked.current = false;
      setPending(null);
    }
  }

  return (
    <div className="aks-promo-list">
      <div className="aks-promo-list-counts">
        <span><strong>{promotions.length}</strong> cadastradas</span>
        <span><strong className="aks-promo-green">{activeCount}</strong> vigentes</span>
      </div>
      <div className="aks-promo-list-tools">
        <input aria-label="Buscar promoções" type="search" placeholder="Buscar promoção ou serviço..."
          value={search} onChange={event => setSearch(event.target.value)} />
        <select aria-label="Filtrar promoções" value={filter} onChange={event => setFilter(event.target.value)}>
          <option value="all">Todas</option>
          {Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </div>
      {message && <div role={message.error ? "alert" : "status"} className={`aks-promo-feedback ${message.error ? "is-error" : "is-success"}`}>{message.text}</div>}

      {loading ? <div role="status" className="aks-promo-empty">Carregando promoções...</div> :
        loadError ? (
          <div role="alert" className="aks-promo-feedback is-error">
            <p>{loadError}</p>
            <button type="button" className="aks-promo-secondary" onClick={() => setRetry(value => value + 1)}>Tentar novamente</button>
          </div>
        ) : visible.length ? (
          <ul className="aks-promo-list-items">
            {visible.map(promotion => {
              const status = promotionStatus(promotion, today);
              const start = formatPromotionDate(promotion.dataInicio);
              const end = formatPromotionDate(promotion.dataFim);
              return (
                <li key={promotion.id} className="aks-promo-list-item">
                  <div className="aks-promo-list-item-head">
                    <div className="aks-promo-list-copy">
                      <p className="aks-promo-list-service">{serviceLabel(promotion)}</p>
                      <h3>{promotion.titulo}</h3>
                      <p className="aks-promo-list-offer">{formatOffer(promotion)}</p>
                    </div>
                    <span className={`aks-promo-status is-${status}`}>{statuses[status]}</span>
                  </div>
                  {promotion.descricao && <p className="aks-promo-list-description">{promotion.descricao}</p>}
                  <div className="aks-promo-list-meta">
                    <span>{start && end ? `${start} a ${end}` : start ? `A partir de ${start}` : end ? `Até ${end}` : "Sem prazo definido"}</span>
                    {promotion.destaque === true && <span>Destaque na homepage</span>}
                  </div>
                  <div className="aks-promo-list-actions">
                    <button type="button" disabled={!!pending} className="aks-promo-secondary"
                      onClick={() => { setMessage(null); setEditing(promotion); }}>Editar</button>
                    <button type="button" disabled={!!pending} className={promotion.ativo === true ? "aks-promo-secondary" : "aks-promo-primary"}
                      onClick={() => toggle(promotion)}>
                      {pending === promotion.id ? "Aguarde..." : promotion.ativo === true ? "Desativar" : "Ativar"}
                    </button>
                    <button type="button" disabled={!!pending} className="aks-promo-danger" onClick={() => remove(promotion)}>Excluir</button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : <div className="aks-promo-empty"><strong>{promotions.length ? "Nenhuma promoção encontrada" : "Nenhuma promoção cadastrada"}</strong><p>{promotions.length ? "Altere a busca ou o filtro." : "As novas promoções aparecerão aqui automaticamente."}</p></div>
      }

      <dialog className="aks-promo-dialog" ref={dialogRef} aria-labelledby="aks-promo-edit-title"
        onCancel={event => event.preventDefault()} onClose={() => setEditing(null)}>
        {editing && <div className="aks-promo-dialog-inner">
          <h2 id="aks-promo-edit-title">Editar promoção</h2>
          <CreateVisaPromotionForm key={editing.id} promotion={editing}
            onCancel={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              setMessage({ error: false, text: "Promoção atualizada." });
            }} />
        </div>}
      </dialog>
    </div>
  );
}
