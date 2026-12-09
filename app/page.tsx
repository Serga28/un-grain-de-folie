
export default function Home() {
  return (
    <main className="page home-page">

      <section className="home-hero">
        <img
          className="home-hero-image"
          src="https://images.unsplash.com/photo-1758646652296-9273b2422686?auto=format&fit=crop&w=1800&q=85"
          alt="Des personnes réunies sous les arbres"
        />

        <div className="home-hero-overlay" />

        <div className="home-hero-copy">
          <span className="home-eyebrow">Des échanges autrement</span>

          <h1>
            Les talents circulent.
            <br />
            Les liens se créent.
          </h1>

          <p className="home-lead">
            Un Grain de Folie est un espace d&apos;échange entre membres,
            où chacun peut proposer un coup de main, partager un savoir-faire
            et recevoir de l&apos;aide grâce aux Graines.
          </p>

          <div className="home-invitation">
            <span>🌿</span>
            <p>
              <strong>Une communauté vivante</strong>
              <br />
              Accès réservé aux membres invités.
            </p>
          </div>
        </div>

        <aside className="home-graines-card">
          <div className="home-card-heading">
            <span className="home-leaf">🌿</span>
            <h2>Le principe des Graines</h2>
          </div>

          <div className="home-stat">
            10 <span>Graines / h</span>
          </div>

          <p>
            Valeur indicative proposée pour faciliter les échanges.
            Le montant se décide ensemble avant chaque échange.
          </p>

          <div className="home-card-separator" />

          <h3>⚖️ Un équilibre collectif</h3>

          <p>
            Quand un membre gagne des Graines, un autre en dépense autant.
            Le total des soldes reste à zéro.
          </p>
        </aside>

        <div className="home-photo-caption">
          Nature · savoir-faire · entraide · convivialité
        </div>
      </section>

      <section className="home-features">

        <article className="home-feature">
          <div className="home-feature-icon">🤝</div>
          <h3>Proposer son aide</h3>
          <p>
            Partagez vos compétences, votre temps ou un service utile
            à la communauté.
          </p>
        </article>

        <article className="home-feature">
          <div className="home-feature-icon">🌱</div>
          <h3>Échanger en confiance</h3>
          <p>
            Le montant est convenu à l&apos;avance et l&apos;échange
            est confirmé par les deux membres.
          </p>
        </article>

        <article className="home-feature">
  <div className="home-feature-icon">🤝</div>
  <h3>Échanger des produits et des services</h3>
  <p>
    Proposez ou recherchez des objets, des produits,
    des savoir-faire et des services. Chacun peut partager
    ses ressources et trouver ce dont il a besoin.
  </p>
</article>

      </section>

      <section className="home-notice">
        <span className="home-notice-icon">✳</span>
        <p>
          <strong>Une communauté vivante.</strong>{" "}
          Un espace pour partager ses compétences, proposer des services,
          demander un coup de main et faire circuler les Graines.
          L&apos;accès se fait sur invitation.
        </p>
      </section>

      <footer className="home-footer">
        <span>🌿</span>
        <p>Un Grain de Folie · Les talents circulent, les liens se créent.</p>
        <span>🌱</span>
      </footer>

    </main>
  );
}
