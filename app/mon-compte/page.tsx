
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function MonCompte() {
  const [email, setEmail] = useState<string | null>(null);
  const [solde, setSolde] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function chargerCompte() {
      const { data, error } = await supabase.auth.getUser();

      if (!error && data.user) {
        setEmail(data.user.email ?? null);

        const { data: balanceData, error: balanceError } =
          await supabase
            .from("member_balances")
            .select("balance")
            .eq("user_id", data.user.id)
            .single();

        if (!balanceError && balanceData) {
          setSolde(balanceData.balance);
        }
      }

      setLoading(false);
    }

    chargerCompte();
  }, []);

  async function deconnexion() {
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  if (loading) {
    return (
      <main className="page">
        Chargement de votre compte...
      </main>
    );
  }

  if (!email) {
    return (
      <main className="page">
        <h1>Vous n&apos;êtes pas connecté</h1>
        <a href="/login">Se connecter</a>
      </main>
    );
  }

  return (
    <main className="page">
      <h1>Mon compte</h1>

      <p>Vous êtes connecté avec :</p>
      <p><strong>{email}</strong></p>

      <section className="mt-8 rounded-xl border p-6">
        <h2 className="text-xl font-semibold">
          Mon solde
        </h2>

        {solde !== null ? (
          <p className="mt-3 text-3xl font-bold text-green-800">
            {solde} Graines
          </p>
        ) : (
          <p className="mt-3 text-gray-600">
            Solde momentanément indisponible.
          </p>
        )}
      </section>

      <button
        onClick={deconnexion}
        className="mt-8 rounded-lg border px-4 py-2"
      >
        Se déconnecter
      </button>
    </main>
  );
}
