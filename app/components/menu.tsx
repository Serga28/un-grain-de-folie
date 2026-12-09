
"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function Menu() {
  const [connecte, setConnecte] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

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

  const liens = [
    { href: "/mon-compte", icon: "🌱", label: "Mon compte" },
    { href: "/echanges", icon: "🤝", label: "Échanges" },
    { href: "/mes-echanges", icon: "🔄", label: "Mes échanges" },
    { href: "/place-du-village", icon: "🌿", label: "La place du village" },
  ];

  return (
    <nav
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "14px",
        padding: "16px 24px",
        marginBottom: "28px",
        background: "#e8e4d5",
        borderBottom: "1px solid #ded3bf",
      }}
    >
      <Link
        href="/"
        aria-label="Retour à l'accueil"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          color: "#4d5b3e",
          fontWeight: 800,
          fontSize: "17px",
          textDecoration: "none",
        }}
      >
        <span style={{ fontSize: "26px" }}>🌳</span>
        <span>Un Grain de Folie</span>
      </Link>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "9px",
        }}
      >
        {liens.map((lien) => {
          const actif = pathname === lien.href;

          return (
            <Link
              key={lien.href}
              href={lien.href}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "7px",
                padding: "10px 13px",
                borderRadius: "999px",
                textDecoration: "none",
                fontSize: "14px",
                fontWeight: 700,
                color: actif ? "#fffaf1" : "#4d5b3e",
                background: actif ? "#687653" : "#fffaf1",
                border: "1px solid #ded3bf",
                transition: "all 0.2s ease",
              }}
            >
              <span aria-hidden="true">{lien.icon}</span>
              {lien.label}
            </Link>
          );
        })}

        <button
          onClick={deconnexion}
          style={{
            padding: "10px 14px",
            borderRadius: "999px",
            border: "1px solid #b96849",
            background: "transparent",
            color: "#995239",
            fontWeight: 700,
            fontSize: "14px",
            cursor: "pointer",
          }}
        >
          ↪ Déconnexion
        </button>
      </div>
    </nav>
  );
}
