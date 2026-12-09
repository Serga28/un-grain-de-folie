
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Member = {
  id: string;
  display_name: string;
};

export default function EchangesPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [recipient, setRecipient] = useState("");
  const [description, setDescription] = useState("");
  const [hours, setHours] = useState("1");
  const [amount, setAmount] = useState("10");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadMembers() {
      const { data: userData } = await supabase.auth.getUser();

      if (!userData.user) {
        window.location.href = "/login";
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("id, display_name")
        .neq("id", userData.user.id)
        .order("display_name");

      if (error) {
        setMessage("Impossible de charger les membres.");
        return;
      }

      setMembers(data ?? []);
    }

    loadMembers();
  }, []);

  function updateHours(value: string) {
    setHours(value);

    const parsed = Number(value);

    if (Number.isFinite(parsed) && parsed > 0) {
      setAmount(String(Math.round(parsed * 10)));
    }
  }

  async function submitExchange(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const parsedAmount = Number(amount);
    const parsedHours = hours === "" ? null : Number(hours);

    if (
      !recipient ||
      !description.trim() ||
      !Number.isInteger(parsedAmount) ||
      parsedAmount <= 0
    ) {
      setMessage("Vérifie les informations saisies.");
      return;
    }

    if (
      parsedHours !== null &&
      (!Number.isFinite(parsedHours) || parsedHours <= 0)
    ) {
      setMessage("Le nombre d'heures doit être positif.");
      return;
    }

    setLoading(true);

    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      window.location.href = "/login";
      return;
    }

    const { error } = await supabase.from("exchanges").insert({
      created_by: userData.user.id,
      recipient_id: recipient,
      description: description.trim(),
      hours: parsedHours,
      amount: parsedAmount,
      status: "pending",
    });

    setLoading(false);

    if (error) {
      setMessage("Impossible d'enregistrer cet échange.");
      return;
    }

    setMessage(
      "Échange proposé ! Il attend maintenant la confirmation de l'autre membre."
    );

    setRecipient("");
    setDescription("");
    setHours("1");
    setAmount("10");
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-12">
      <h1 className="text-3xl font-bold">Déclarer un échange</h1>

      <p className="mt-3 text-gray-600">
        Enregistre un échange convenu avec un autre membre.
      </p>

      <form onSubmit={submitExchange} className="mt-8 space-y-5">
        <div>
          <label htmlFor="recipient" className="block font-medium">
            Avec quel membre ?
          </label>
          <select
            id="recipient"
            required
            value={recipient}
            onChange={(event) => setRecipient(event.target.value)}
            className="mt-1 w-full rounded-lg border p-3"
          >
            <option value="">Choisir un membre</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.display_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="description" className="block font-medium">
            Description de l&apos;échange
          </label>
          <textarea
            id="description"
            required
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="mt-1 w-full rounded-lg border p-3"
            rows={3}
            placeholder="Ex. : aide au jardin, prêt d'outils..."
          />
        </div>

        <div>
          <label htmlFor="hours" className="block font-medium">
            Nombre d&apos;heures (facultatif)
          </label>
          <input
            id="hours"
            type="number"
            min="0.01"
            step="0.25"
            value={hours}
            onChange={(event) => updateHours(event.target.value)}
            className="mt-1 w-full rounded-lg border p-3"
          />
          <p className="mt-1 text-sm text-gray-500">
            Proposition automatique : 10 Graines par heure.
          </p>
        </div>

        <div>
          <label htmlFor="amount" className="block font-medium">
            Montant en Graines
          </label>
          <input
            id="amount"
            type="number"
            min="1"
            step="1"
            required
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className="mt-1 w-full rounded-lg border p-3"
          />
        </div>

        <button
          type="submit"
          disabled={loading || members.length === 0}
          className="w-full rounded-lg bg-green-800 px-4 py-3 font-semibold text-white disabled:opacity-50"
        >
          {loading ? "Enregistrement..." : "Proposer cet échange"}
        </button>
      </form>

      {message && (
        <p role="status" className="mt-5 rounded-lg border p-3">
          {message}
        </p>
      )}

      <p className="mt-8">
        <a href="/mon-compte" className="underline">
          Retour à mon compte
        </a>
      </p>
    </main>
  );
}
