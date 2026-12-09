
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

    if (action === "confirm") {
      const { error } = await supabase.rpc("confirm_exchange", {
        p_exchange_id: id,
      });

      if (error) {
        setMessage(error.message.includes("limite")
          ? "Le solde du membre ne permet pas cet échange."
          : "Impossible de confirmer cet échange.");
        setProcessing(null);
        return;
      }
    } else {
      const { error } = await supabase
        .from("exchanges")
        .update({ status: "rejected" })
        .eq("id", id)
        .eq("recipient_id", userId)
        .eq("status", "pending");

      if (error) {
        setMessage("Impossible de refuser cet échange.");
        setProcessing(null);
        return;
      }
    }

    setMessage(action === "confirm"
      ? "Échange confirmé ! Les soldes ont été mis à jour."
      : "Échange refusé.");

    await loadExchanges();
    setProcessing(null);
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-12">
        Chargement de vos échanges...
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
    <main className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="text-3xl font-bold">Mes échanges</h1>

      {message && (
        <p role="status" className="mt-5 rounded-lg border p-3">
          {message}
        </p>
      )}

      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          À confirmer ({received.length})
        </h2>

        {received.length === 0 ? (
          <p className="mt-3 text-gray-600">
            Aucun échange en attente de confirmation.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {received.map((exchange) => (
              <article key={exchange.id} className="rounded-xl border p-5">
                <p className="font-semibold">
                  Proposition de {memberName(exchange.created_by)}
                </p>
                <p className="mt-2">{exchange.description}</p>
                <p className="mt-2 font-semibold">
                  {exchange.amount} Graines
                </p>
                {exchange.hours !== null && (
                  <p className="text-sm text-gray-600">
                    {exchange.hours} heure(s)
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    onClick={() => handleExchange(exchange.id, "confirm")}
                    disabled={processing === exchange.id}
                    className="rounded-lg bg-green-800 px-4 py-2 text-white disabled:opacity-50"
                  >
                    Confirmer
                  </button>
                  <button
                    onClick={() => handleExchange(exchange.id, "reject")}
                    disabled={processing === exchange.id}
                    className="rounded-lg border px-4 py-2 disabled:opacity-50"
                  >
                    Refuser
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Mes propositions</h2>

        {proposed.length === 0 ? (
          <p className="mt-3 text-gray-600">
            Vous n&apos;avez encore proposé aucun échange.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {proposed.map((exchange) => (
              <article key={exchange.id} className="rounded-xl border p-4">
                <p className="font-semibold">{exchange.description}</p>
                <p className="mt-1">{exchange.amount} Graines</p>
                <p className="mt-1 text-sm text-gray-600">
                  Avec {memberName(exchange.recipient_id)}
                </p>
                <p className="mt-2 text-sm">
                  Statut : {
                    exchange.status === "pending"
                      ? "En attente"
                      : exchange.status === "confirmed"
                        ? "Confirmé"
                        : "Refusé"
                  }
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Échanges traités</h2>

        {completed.length === 0 ? (
          <p className="mt-3 text-gray-600">
            Aucun échange traité pour le moment.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {completed.map((exchange) => (
              <article key={exchange.id} className="rounded-xl border p-4">
                <p className="font-semibold">{exchange.description}</p>
                <p className="mt-1">{exchange.amount} Graines</p>
                <p className="mt-1 text-sm text-gray-600">
                  {exchange.created_by === userId
                    ? `Avec ${memberName(exchange.recipient_id)}`
                    : `Avec ${memberName(exchange.created_by)}`}
                </p>
                <p className="mt-2 text-sm">
                  {exchange.status === "confirmed" ? "Confirmé" : "Refusé"}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <p className="mt-8">
        <a href="/mon-compte" className="underline">
          Retour à mon compte
        </a>
      </p>
    </main>
  );
}
