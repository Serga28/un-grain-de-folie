
export default function Home() {
  return (
    <main className="page">
      <header className="topbar">
        <div className="brand">
          <span className="seed">✳</span>
          <span>Un Grain de Folie</span>
        </div>
        <span className="pill">La communauté d&apos;entraide</span>
      </header>

      <section
        aria-label="Une rencontre conviviale dans la nature"
        style={{
          position: "relative",
          overflow: "hidden",
          borderRadius: 22,
          marginBottom: 32,
          height: 330,
        }}
      >
        <img
          src="https://images.unsplash.com/photo-1758646652296-9273b2422686?auto=format&fit=crop&w=1800&q=85"
          alt="Des personnes réunies autour d'une table sous un grand arbre"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 20,
            bottom: 20,
            background: "rgba(244, 237, 223, 0.94)",
            color: "#4d5b3e",
            padding: "12px 20px",
            borderRadius: 30,
            fontWeight: 600,
          }}
        >
          Nature · savoir-faire · entraide · convivialité
        </div>
      </section>

      <section className="hero">
        <div>
          <p
            className="pill"
            style={{ display: "inline-block", marginBottom: 18 }}
          >
            Des échanges autrement
          </p>
          <h1>
            Les talents circulent.
            <br />
            Les liens se créent.
          </h1>
          <p className="lead">
            Un Grain de Folie est un espace d&apos;échange entre membres,
            où chacun peut proposer un coup de main, partager un savoir-faire
            et recevoir de l&apos;aide grâce aux Graines.
          </p>
          <p className="small">
            Application réservée aux membres invités.
          </p>
        </div>

        <aside className="card">
          <h2>Le principe des Graines</h2>
          <div className="stat">
            10 <span style={{ fontSize: 18, letterSpacing: 0 }}>Graines / h</span>
          </div>
          <p className="small">
            Valeur indicative proposée pour faciliter les échanges.
            Le montant se décide ensemble avant chaque échange.
          </p>
          <div
            style={{
              borderTop: "1px solid var(--border)",
              marginTop: 22,
              paddingTop: 18,
            }}
          >
            <strong>Un équilibre collectif</strong>
            <p className="small">
              Quand un membre gagne des Graines, un autre en dépense autant.
              Le total des soldes reste à zéro.
            </p>
          </div>
        </aside>
      </section>

      <section className="section grid">
        <article className="tile">
          <div className="emoji">🤝</div>
          <h3>Proposer son aide</h3>
          <p>
            Partagez vos compétences, votre temps ou un service utile
            à la communauté.
          </p>
        </article>

        <article className="tile">
          <div className="emoji">🌱</div>
          <h3>Échanger en confiance</h3>
          <p>
            Le montant est convenu à l&apos;avance et l&apos;échange
            est confirmé par les deux membres.
          </p>
        </article>

        <article className="tile">
          <div className="emoji">🧭</div>
          <h3>Faire vivre le collectif</h3>
          <p>
            Un réseau privé où les besoins et les savoir-faire se rencontrent,
            sans conversion en euros.
          </p>
        </article>
      </section>

      <div className="notice">
        <strong>Une communauté vivante.</strong>{" "}
        Un espace pour partager ses compétences, proposer des services,
        demander un coup de main et faire circuler les Graines.
        L&apos;accès se fait sur invitation.
      </div>

      <footer className="footer">
        Un Grain de Folie · Projet communautaire
      </footer>
    </main>
  );
}
