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

        const { data: balanceData, error: balanceError } = await supabase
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
      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
        <div className="rounded-3xl border border-[#ded3bf] bg-[#fffaf1] p-8 text-[#766f62] shadow-sm">
          Chargement de votre compte...
        </div>
      </main>
    );
  }

  if (!email) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
        <section className="rounded-3xl border border-[#ded3bf] bg-[#fffaf1] p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#687653]">
            Un Grain de Folie
          </p>
          <h1 className="mt-3 text-3xl font-bold text-[#403b32]">
            Vous n&apos;êtes pas connecté
          </h1>
          <p className="mt-3 text-[#766f62]">
            Connectez-vous pour retrouver votre compte et vos Graines.
          </p>
          <a
            href="/login"
            className="mt-6 inline-flex rounded-full bg-[#4d5b3e] px-6 py-3 font-semibold text-white transition hover:bg-[#3f4b33]"
          >
            Se connecter
          </a>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#687653]">
          Votre espace personnel
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#403b32] sm:text-4xl">
          Mon compte
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-[#766f62]">
          Retrouvez ici les informations essentielles de votre compte et votre solde de Graines.
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-[1fr_1.15fr]">
        <section className="rounded-3xl border border-[#ded3bf] bg-[#fffaf1] p-6 shadow-[0_10px_28px_rgba(67,55,39,0.07)] sm:p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e8e4d5] text-2xl" aria-hidden="true">
            <span>🌿</span>
          </div>
          <h2 className="mt-5 text-xl font-bold text-[#403b32]">
            Mes informations
          </h2>
          <p className="mt-2 text-sm text-[#766f62]">
            Adresse e-mail associée à votre compte
          </p>
          <p className="mt-2 break-all rounded-2xl bg-[#f4eddf] px-4 py-3 font-medium text-[#403b32]">
            {email}
          </p>
        </section>

        <section className="relative overflow-hidden rounded-3xl border border-[#687653] bg-[#687653] p-6 text-white shadow-[0_10px_28px_rgba(67,55,39,0.12)] sm:p-8">
          <div className="pointer-events-none absolute -right-8 -top-10 h-40 w-40 rounded-full border-[22px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-16 right-20 h-40 w-40 rounded-full border-[18px] border-white/10" />
          <div className="relative">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/75">
              Votre monnaie d&apos;échange
            </p>
            <h2 className="mt-3 text-2xl font-bold">Mon solde</h2>
            {solde !== null ? (
              <p className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
                {solde} <span className="text-2xl font-semibold">Graines</span>
              </p>
            ) : (
              <p className="mt-5 text-base text-white/85">
                Solde momentanément indisponible.
              </p>
            )}
            <p className="mt-5 max-w-sm text-sm leading-6 text-white/80">
              Les Graines permettent de faire circuler les coups de main, les savoir-faire et les ressources au sein de la communauté.
            </p>
          </div>
        </section>
      </div>

      <section className="mt-6 flex flex-col gap-4 rounded-3xl border border-[#ded3bf] bg-[#fffaf1] p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <h2 className="font-bold text-[#403b32]">À bientôt sur la place du village !</h2>
          <p className="mt-1 text-sm text-[#766f62]">
            Merci de faire vivre les échanges et l&apos;entraide.
          </p>
        </div>
        <button
          onClick={deconnexion}
          className="inline-flex shrink-0 items-center justify-center rounded-full border border-[#b96849] px-6 py-3 font-semibold text-[#995239] transition hover:bg-[#b96849] hover:text-white"
        >
          Se déconnecter
        </button>
      </section>
    </main>
  );
}

