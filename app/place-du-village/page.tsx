
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Post = {
  id: string;
  created_by: string;
  category: "product" | "service";
  title: string;
  description: string;
  amount: number | null;
  availability: string | null;
  status: "open" | "closed";
  created_at: string;
};

type Member = {
  id: string;
  display_name: string;
};

type Interest = {
  id: string;
  post_id: string;
  user_id: string;
};

export default function PlaceDuVillagePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [interests, setInterests] = useState<Interest[]>([]);
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState<"product" | "service">("product");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [availability, setAvailability] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("all");
  const [processing, setProcessing] = useState<string | null>(null);

  async function loadData() {
    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      window.location.href = "/login";
      return;
    }

    setUserId(userData.user.id);

    const [postResult, memberResult, interestResult] = await Promise.all([
      supabase.from("marketplace_posts").select("*")
        .order("created_at", { ascending: false }),
      supabase.from("profiles").select("id, display_name"),
      supabase.from("marketplace_interests").select("*"),
    ]);

    if (postResult.error || memberResult.error || interestResult.error) {
      setMessage("Impossible de charger la place du village.");
      setLoading(false);
      return;
    }

    setPosts(postResult.data ?? []);
    setMembers(memberResult.data ?? []);
    setInterests(interestResult.data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  function memberName(id: string) {
    return members.find((member) => member.id === id)?.display_name ?? "Membre";
  }

  async function publishPost(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!title.trim() || !description.trim()) {
      setMessage("Le titre et la description sont obligatoires.");
      return;
    }

    const parsedAmount = amount.trim() === "" ? null : Number(amount);

    if (
      parsedAmount !== null &&
      (!Number.isInteger(parsedAmount) || parsedAmount < 0)
    ) {
      setMessage("Le prix doit être un nombre entier positif ou nul.");
      return;
    }

    const { error } = await supabase.from("marketplace_posts").insert({
      created_by: userId,
      category,
      title: title.trim(),
      description: description.trim(),
      amount: parsedAmount,
      availability: availability.trim() || null,
    });

    if (error) {
      setMessage("Impossible de publier cette annonce.");
      return;
    }

    setTitle("");
    setDescription("");
    setAmount("");
    setAvailability("");
    setShowForm(false);
    setMessage("Ton annonce a bien été publiée !");
    await loadData();
  }

  async function toggleInterest(postId: string) {
    setProcessing(postId);
    setMessage("");

    const existing = interests.find(
      (interest) => interest.post_id === postId && interest.user_id === userId
    );

    if (existing) {
      const { error } = await supabase
        .from("marketplace_interests")
        .delete()
        .eq("id", existing.id);

      if (error) {
        setMessage("Impossible de retirer ton intérêt.");
      } else {
        setMessage("Ton intérêt a été retiré.");
      }
    } else {
      const { error } = await supabase
        .from("marketplace_interests")
        .insert({ post_id: postId, user_id: userId });

      if (error) {
        setMessage("Impossible d'enregistrer ton intérêt.");
      } else {
        setMessage("Tu manifestes ton intérêt pour cette annonce !");
      }
    }

    await loadData();
    setProcessing(null);
  }

  async function closePost(postId: string) {
    setProcessing(postId);
    setMessage("");

    const { error } = await supabase
      .from("marketplace_posts")
      .update({ status: "closed" })
      .eq("id", postId)
      .eq("created_by", userId);

    if (error) {
      setMessage("Impossible de clôturer cette annonce.");
    } else {
      setMessage("Annonce clôturée.");
    }

    await loadData();
    setProcessing(null);
  }

  const visiblePosts = posts.filter((post) => {
    if (filter === "open" && post.status !== "open") return false;
    if (filter === "closed" && post.status !== "closed") return false;
    return true;
  });

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-12">
        Chargement de la place du village...
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-bold">La place du village 🌱</h1>

      <p className="mt-3 text-gray-600">
        Les talents circulent, les liens se créent.
        Découvrez les propositions des membres et faites-vous connaître !
      </p>

      {message && (
        <p role="status" className="mt-5 rounded-lg border p-3">
          {message}
        </p>
      )}

      <button
        onClick={() => setShowForm(!showForm)}
        className="mt-6 rounded-lg bg-green-800 px-5 py-3 text-white"
      >
        {showForm ? "Annuler" : "+ Publier une annonce"}
      </button>

      {showForm && (
        <form
          onSubmit={publishPost}
          className="mt-6 space-y-4 rounded-xl border p-5"
        >
          <h2 className="text-xl font-semibold">Nouvelle annonce</h2>

          <label className="block">
            <span className="mb-2 block font-medium">Catégorie</span>
            <select
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as "product" | "service")
              }
              className="w-full rounded-lg border p-3"
            >
              <option value="product">Produits</option>
              <option value="service">Services</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block font-medium">Titre</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Ex. Empanadas maison"
              required
              maxLength={100}
              className="w-full rounded-lg border p-3"
            />
          </label>

          <label className="block">
            <span className="mb-2 block font-medium">Description</span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Décris ce que tu proposes..."
              required
              rows={4}
              maxLength={2000}
              className="w-full rounded-lg border p-3"
            />
          </label>

          <label className="block">
            <span className="mb-2 block font-medium">
              Prix en Graines (facultatif)
            </span>
            <input
              type="number"
              min="0"
              step="1"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="Laisser vide si gratuit ou à discuter"
              className="w-full rounded-lg border p-3"
            />
          </label>

          <label className="block">
            <span className="mb-2 block font-medium">
              Disponibilité (facultatif)
            </span>
            <input
              value={availability}
              onChange={(event) => setAvailability(event.target.value)}
              placeholder="Ex. Vendredi après-midi"
              maxLength={200}
              className="w-full rounded-lg border p-3"
            />
          </label>

          <button
            type="submit"
            className="rounded-lg bg-green-800 px-5 py-3 text-white"
          >
            Publier mon annonce
          </button>
        </form>
      )}

      <div className="mt-8 flex flex-wrap gap-2">
        {[
          { value: "all", label: "Toutes les annonces" },
          { value: "open", label: "En cours" },
          { value: "closed", label: "Clôturées" },
        ].map((item) => (
          <button
            key={item.value}
            onClick={() => setFilter(item.value)}
            className={`rounded-full border px-4 py-2 ${
              filter === item.value
                ? "bg-green-800 text-white"
                : "bg-white"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <section className="mt-6 space-y-5">
        {visiblePosts.length === 0 ? (
          <p className="rounded-xl border p-5 text-gray-600">
            Aucune annonce pour le moment. À toi de lancer la première !
          </p>
        ) : (
          visiblePosts.map((post) => {
            const postInterests = interests.filter(
              (interest) => interest.post_id === post.id
            );

            const interested = postInterests.some(
              (interest) => interest.user_id === userId
            );

            return (
              <article key={post.id} className="rounded-xl border p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-sm">
                    {post.category === "product" ? "🥕 Produit" : "🛠️ Service"}
                  </span>
                  <span className="text-sm text-gray-600">
                    {post.status === "open" ? "Annonce ouverte" : "Clôturée"}
                  </span>
                </div>

                <h2 className="mt-4 text-xl font-bold">{post.title}</h2>

                <p className="mt-2 text-sm text-gray-600">
                  Proposé par {memberName(post.created_by)}
                </p>

                <p className="mt-4 whitespace-pre-wrap">{post.description}</p>

                {post.amount !== null && (
                  <p className="mt-3 font-semibold">
                    Prix proposé : {post.amount} Graines
                  </p>
                )}

                {post.availability && (
                  <p className="mt-2 text-sm text-gray-600">
                    Disponibilité : {post.availability}
                  </p>
                )}

                <div className="mt-5 border-t pt-4">
                  <p className="font-semibold">
                    Personnes intéressées ({postInterests.length})
                  </p>

                  {postInterests.length > 0 ? (
                    <p className="mt-2 text-sm text-gray-700">
                      {postInterests
                        .map((interest) => memberName(interest.user_id))
                        .join(", ")}
                    </p>
                  ) : (
                    <p className="mt-2 text-sm text-gray-500">
                      Personne ne s&apos;est encore manifesté.
                    </p>
                  )}
                </div>

                {post.status === "open" && post.created_by !== userId && (
                  <button
                    onClick={() => toggleInterest(post.id)}
                    disabled={processing === post.id}
                    className="mt-4 rounded-lg bg-green-800 px-4 py-2 text-white disabled:opacity-50"
                  >
                    {interested
                      ? "Je ne suis plus intéressé(e)"
                      : "Je suis intéressé(e)"}
                  </button>
                )}

                {post.status === "open" && post.created_by === userId && (
                  <button
                    onClick={() => closePost(post.id)}
                    disabled={processing === post.id}
                    className="mt-4 rounded-lg border px-4 py-2 disabled:opacity-50"
                  >
                    Clôturer mon annonce
                  </button>
                )}
              </article>
            );
          })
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
