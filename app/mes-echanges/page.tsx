"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Exchange = {
  id: string;
  created_by: string;
  recipient_id: string;
  description: string;
  hours: number | null;
  amount: number;
  status: string;
  created_at: string;
  confirmed_at: string | null;
};

type Member = {
  id: string;
  display_name: string;
};

export default function MesEchangesPage() {
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [userId, setUserId] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  async function loadExchanges() {
    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      window.location.href = "/login";
      return;
    }

    setUserId(userData.user.id);

    const { data: exchangeData, error: exchangeError } = await supabase
      .from("exchanges")
      .select("*")
      .order("created_at", { ascending: false });

    if (exchangeError) {
      setMessage("Impossible de charger les échanges.");
      setLoading(false);
      return;
    }

    const { data: memberData, error: memberError } = await supabase
      .from("profiles")
      .select("id, display_name");

    if (memberError) {
      setMessage("Impossible de charger les membres.");
      setLoading(false);
      return;
    }

    setExchanges(exchangeData ?? []);
    setMembers(memberData ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadExchanges();
  }, []);

  function memberName(id: string) {
    return members.find((member) => member.id === id)?.display_name ?? "Membre";
  }

  async function handleExchange(id: string, action: "confirm" | "reject") {
    setProcessing(id);
    setMessage("");

    const functionName =
      action === "confirm" ? "confirm_exchange" : "reject_exchange";

    const { error } = await supabase.rpc(functionName, {
      p_exchange_id: id,
    });

    if (error) {
      setMessage(
        action === "confirm"
          ? error.message.includes("limite")
            ? "Le solde du membre ne permet pas cet échange."
            : "Impossible de confirmer cet échange."
          : "Impossible de refuser cet échange."
      );
      setProcessing(null);
      return;
    }

    setMessage(
      action === "confirm"
        ? "Échange confirmé ! Les soldes ont été mis à jour."
        : "Échange refusé."
    );

    await loadExchanges();
    setProcessing(null);
  }

  if (loading) {
    return (
      <main className="mes-echanges-page">
        <p className="exchange-loading">Chargement de vos échanges...</p>
      </main>
    );
  }

  const received = exchanges.filter(
    (exchange) =>
      exchange.recipient_id === userId && exchange.status === "pending"
  );

  const proposed = exchanges.filter(
    (exchange) => exchange.created_by === userId
  );

  const completed = exchanges.filter(
    (exchange) =>
      (exchange.created_by === userId || exchange.recipient_id === userId) &&
      exchange.status !== "pending"
  );

  return (
    <main className="mes-echanges-page">
      <style jsx global>{`
        .mes-echanges-page {
          width: min(100% - 40px, 920px);
          margin: 0 auto;
          padding: 48px 0 64px;
          color: #403b32;
        }
        .exchange-heading {
          margin-bottom: 30px;
        }
        .exchange-heading h1 {
          margin: 0;
          color: #403b32;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(2.2rem, 4vw, 3.1rem);
          line-height: 1.12;
          letter-spacing: -0.035em;
        }
        .exchange-heading p {
          max-width: 680px;
          margin: 13px 0 0;
          color: #766f62;
          font-size: 1.08rem;
          line-height: 1.7;
        }
        .exchange-message {
          margin: 22px 0 28px;
          padding: 14px 17px;
          border: 1px solid #cbd2bd;
          border-radius: 13px;
          background: #edf0e7;
          color: #46543a;
          line-height: 1.5;
        }
        .exchange-section {
          margin-top: 34px;
        }
        .exchange-section-heading {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 15px;
        }
        .exchange-section-heading h2 {
          margin: 0;
          color: #4d5b3e;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 1.65rem;
          line-height: 1.25;
        }
        .exchange-count {
          display: inline-flex;
          min-width: 29px;
          height: 29px;
          align-items: center;
          justify-content: center;
          border-radius: 999px;
          background: #e8e4d5;
          color: #4d5b3e;
          font-size: .88rem;
          font-weight: 700;
        }
        .exchange-empty {
          margin: 0;
          padding: 20px 22px;
          border: 1px dashed #d6cbb9;
          border-radius: 15px;
          background: rgba(255,250,241,.58);
          color: #766f62;
          line-height: 1.6;
        }
        .exchange-list {
          display: grid;
          gap: 15px;
        }
        .exchange-card {
          padding: 23px 25px;
          border: 1px solid #ded3bf;
          border-radius: 18px;
          background: #fffaf1;
          box-shadow: 0 8px 24px rgba(67,55,39,.06);
        }
        .exchange-card-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 14px;
        }
        .exchange-card h3 {
          margin: 0;
          color: #403b32;
          font-size: 1.12rem;
          font-weight: 700;
          line-height: 1.45;
        }
        .exchange-person {
          margin: 5px 0 0;
          color: #766f62;
          font-size: .92rem;
        }
        .exchange-status {
          flex: 0 0 auto;
          display: inline-flex;
          align-items: center;
          padding: 6px 11px;
          border-radius: 999px;
          background: #eee9dc;
          color: #625c4e;
          font-size: .82rem;
          font-weight: 700;
        }
        .exchange-status.pending {
          background: #f5ead2;
          color: #8a6428;
        }
        .exchange-status.confirmed {
          background: #e7eadf;
          color: #4d5b3e;
        }
        .exchange-status.rejected {
          background: #f4e5df;
          color: #995239;
        }
        .exchange-description {
          margin: 17px 0 0;
          color: #4a453c;
          line-height: 1.65;
          white-space: pre-wrap;
        }
        .exchange-value-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px 18px;
          margin-top: 15px;
          padding-top: 14px;
          border-top: 1px solid #e8dfd1;
        }
        .exchange-amount {
          color: #4d5b3e;
          font-size: 1.12rem;
          font-weight: 750;
        }
        .exchange-hours {
          color: #766f62;
          font-size: .92rem;
        }
        .exchange-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 19px;
        }
        .mes-echanges-page button {
          min-height: 43px;
          padding: 10px 18px;
          border: 1px solid #687653;
          border-radius: 11px;
          background: #687653;
          color: #fffaf1;
          font: inherit;
          font-weight: 650;
          cursor: pointer;
          transition: background .18s ease, transform .18s ease;
        }
        .mes-echanges-page button:hover:not(:disabled) {
          background: #4d5b3e;
          transform: translateY(-1px);
        }
        .mes-echanges-page button:disabled {
          opacity: .55;
          cursor: wait;
        }
        .mes-echanges-page .exchange-reject {
          border-color: #d7b6a8;
          background: #fff5ef;
          color: #995239;
        }
        .mes-echanges-page .exchange-reject:hover:not(:disabled) {
          border-color: #c98d78;
          background: #f7e5dc;
        }
        .exchange-back {
          margin-top: 34px;
        }
        .exchange-back a {
          color: #596746;
          font-weight: 650;
          text-decoration-color: #a7ad95;
          text-underline-offset: 4px;
        }
        .exchange-loading {
          padding: 48px 0;
          color: #766f62;
        }
        @media (max-width: 640px) {
          .mes-echanges-page {
            width: min(100% - 28px, 920px);
            padding: 30px 0 44px;
          }
          .exchange-card {
            padding: 19px;
            border-radius: 15px;
          }
          .exchange-card-top {
            flex-direction: column;
          }
          .exchange-section-heading h2 {
            font-size: 1.45rem;
          }
        }
      `}</style>

      <header className="exchange-heading">
        <h1>Mes échanges</h1>
        <p>
          Retrouvez vos propositions, confirmez les échanges convenus et
          consultez leur historique. Chaque échange se réalise avec l&apos;accord
          des deux membres.
        </p>
      </header>

      {message && (
        <p role="status" className="exchange-message">
          {message}
        </p>
      )}

      <section className="exchange-section">
        <div className="exchange-section-heading">
          <h2>À confirmer</h2>
          <span className="exchange-count">{received.length}</span>
        </div>

        {received.length === 0 ? (
          <p className="exchange-empty">
            Aucun échange en attente de confirmation. Les nouvelles propositions
            apparaîtront ici.
          </p>
        ) : (
          <div className="exchange-list">
            {received.map((exchange) => (
              <article key={exchange.id} className="exchange-card">
                <div className="exchange-card-top">
                  <div>
                    <h3>Proposition de {memberName(exchange.created_by)}</h3>
                    <p className="exchange-person">Cette personne attend ta réponse.</p>
                  </div>
                  <span className="exchange-status pending">En attente</span>
                </div>

                <p className="exchange-description">{exchange.description}</p>

                <div className="exchange-value-row">
                  <span className="exchange-amount">{exchange.amount} Graines</span>
                  {exchange.hours !== null && (
                    <span className="exchange-hours">{exchange.hours} heure(s)</span>
                  )}
                </div>

                <div className="exchange-actions">
                  <button
                    onClick={() => handleExchange(exchange.id, "confirm")}
                    disabled={processing === exchange.id}
                  >
                    {processing === exchange.id ? "Traitement..." : "Confirmer l'échange"}
                  </button>
                  <button
                    onClick={() => handleExchange(exchange.id, "reject")}
                    disabled={processing === exchange.id}
                    className="exchange-reject"
                  >
                    Refuser
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="exchange-section">
        <div className="exchange-section-heading">
          <h2>Mes propositions</h2>
          <span className="exchange-count">{proposed.length}</span>
        </div>

        {proposed.length === 0 ? (
          <p className="exchange-empty">
            Vous n&apos;avez encore proposé aucun échange.
          </p>
        ) : (
          <div className="exchange-list">
            {proposed.map((exchange) => (
              <article key={exchange.id} className="exchange-card">
                <div className="exchange-card-top">
                  <div>
                    <h3>{exchange.description}</h3>
                    <p className="exchange-person">
                      Avec {memberName(exchange.recipient_id)}
                    </p>
                  </div>
                  <span
                    className={`exchange-status ${
                      exchange.status === "pending"
                        ? "pending"
                        : exchange.status === "confirmed"
                          ? "confirmed"
                          : "rejected"
                    }`}
                  >
                    {exchange.status === "pending"
                      ? "En attente"
                      : exchange.status === "confirmed"
                        ? "Confirmé"
                        : "Refusé"}
                  </span>
                </div>
                <div className="exchange-value-row">
                  <span className="exchange-amount">{exchange.amount} Graines</span>
                  {exchange.hours !== null && (
                    <span className="exchange-hours">{exchange.hours} heure(s)</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="exchange-section">
        <div className="exchange-section-heading">
          <h2>Échanges traités</h2>
          <span className="exchange-count">{completed.length}</span>
        </div>

        {completed.length === 0 ? (
          <p className="exchange-empty">
            Aucun échange traité pour le moment. Votre historique apparaîtra ici.
          </p>
        ) : (
          <div className="exchange-list">
            {completed.map((exchange) => (
              <article key={exchange.id} className="exchange-card">
                <div className="exchange-card-top">
                  <div>
                    <h3>{exchange.description}</h3>
                    <p className="exchange-person">
                      {exchange.created_by === userId
                        ? `Avec ${memberName(exchange.recipient_id)}`
                        : `Avec ${memberName(exchange.created_by)}`}
                    </p>
                  </div>
                  <span
                    className={`exchange-status ${
                      exchange.status === "confirmed" ? "confirmed" : "rejected"
                    }`}
                  >
                    {exchange.status === "confirmed" ? "Confirmé" : "Refusé"}
                  </span>
                </div>
                <div className="exchange-value-row">
                  <span className="exchange-amount">{exchange.amount} Graines</span>
                  {exchange.hours !== null && (
                    <span className="exchange-hours">{exchange.hours} heure(s)</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <p className="exchange-back">
        <a href="/mon-compte">← Retour à mon compte</a>
      </p>
    </main>
  );
}

