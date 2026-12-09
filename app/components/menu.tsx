
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function Menu() {
  const [connecte, setConnecte] = useState(false);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setConnecte(!!data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setConnecte(!!session);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  async function deconnexion() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  if (!connecte) return null;

  return (
    <nav style={{
      display: "flex",
      flexWrap: "wrap",
      gap: "18px",
      alignItems: "center",
      padding: "16px",
      borderBottom: "1px solid #ddd",
      marginBottom: "24px"
    }}>
      <a href="/mon-compte">Mon compte</a>
      <a href="/echanges">Échanges</a>
      <a href="/mes-echanges">Mes échanges</a>
      <a href="/place-du-village">La place du village</a>
      <button onClick={deconnexion}>
        Déconnexion
      </button>
    </nav>
  );
}
