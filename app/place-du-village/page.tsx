
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";

type Post = {
  id: string;
  created_by: string;
  category: "product" | "service";
  post_type: "offer" | "request";
  title: string;
  description: string;
  amount: number | null;
  availability: string | null;
  people_needed: number | null;
  duration_hours: number | null;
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
  const [postType, setPostType] = useState<"offer" | "request">("offer");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [availability, setAvailability] = useState("");
  const [peopleNeeded, setPeopleNeeded] = useState("2");
  const [durationHours, setDurationHours] = useState("2");

  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("all");
  const [processing, setProcessing] = useState<string | null>(null);

  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editCategory, setEditCategory] = useState<"product" | "service">("product");
  const [editPostType, setEditPostType] = useState<"offer" | "request">("offer");
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editAvailability, setEditAvailability] = useState("");
  const [editPeopleNeeded, setEditPeopleNeeded] = useState("");
  const [editDurationHours, setEditDurationHours] = useState("");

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

  function parseAmount(value: string): number | null | undefined {
    if (value.trim() === "") return null;

    const parsed = Number(value);

    if (!Number.isInteger(parsed) || parsed < 0) return undefined;

    return parsed;
  }

  function parsePeople(value: string): number | null | undefined {
    if (value.trim() === "") return null;

    const parsed = Number(value);

    if (!Number.isInteger(parsed) || parsed < 1) return undefined;

    return parsed;
  }

  function parseDuration(value: string): number | null | undefined {
    if (value.trim() === "") return null;

    const parsed = Number(value);

    if (!Number.isFinite(parsed) || parsed <= 0) return undefined;

    return parsed;
  }

  function validateRequest(
    type: "offer" | "request",
    cat: "product" | "service",
    people: string,
    duration: string
  ) {
    if (type !== "request" || cat !== "service") {
      return { people: null, duration: null, error: "" };
    }

    const parsedPeople = parsePeople(people);
    const parsedDuration = parseDuration(duration);

    if (parsedPeople === undefined || parsedPeople === null) {
      return {
        people: null,
        duration: null,
        error: "Indique le nombre de personnes recherchées.",
      };
    }

    if (parsedDuration === undefined || parsedDuration === null) {
      return {
        people: null,
        duration: null,
        error: "Indique la durée estimée de l'aide.",
      };
    }

    return {
      people: parsedPeople,
      duration: parsedDuration,
      error: "",
    };
  }

  async function publishPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!title.trim() || !description.trim()) {
      setMessage("Le titre et la description sont obligatoires.");
      return;
    }

    const parsedAmount = parseAmount(amount);

    if (parsedAmount === undefined) {
      setMessage("Le montant doit être un nombre entier positif ou nul.");
      return;
    }

    const requestDetails = validateRequest(
      postType,
      category,
      peopleNeeded,
      durationHours
    );

    if (requestDetails.error) {
      setMessage(requestDetails.error);
      return;
    }

    setProcessing("publish");

    const { error } = await supabase.from("marketplace_posts").insert({
      created_by: userId,
      category,
      post_type: postType,
      title: title.trim(),
      description: description.trim(),
      amount: parsedAmount,
      availability: availability.trim() || null,
      people_needed: requestDetails.people,
      duration_hours: requestDetails.duration,
    });

    if (error) {
      setMessage("Impossible de publier cette annonce.");
      setProcessing(null);
      return;
    }

    setTitle("");
    setDescription("");
    setAmount("");
    setAvailability("");
    setPeopleNeeded("2");
    setDurationHours("2");
    setPostType("offer");
    setCategory("product");
    setShowForm(false);
    setMessage("Ton annonce a bien été publiée !");
    await loadData();
    setProcessing(null);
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
        setMessage("Ta réponse a été retirée.");
      }
    } else {
      const { error } = await supabase
        .from("marketplace_interests")
        .insert({ post_id: postId, user_id: userId });

      if (error) {
        setMessage("Impossible d'enregistrer ta réponse.");
      } else {
        setMessage("Ta réponse a bien été enregistrée !");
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

  function startEditing(post: Post) {
    setEditingPostId(post.id);
    setEditCategory(post.category);
    setEditPostType(post.post_type ?? "offer");
    setEditTitle(post.title);
    setEditDescription(post.description);
    setEditAmount(post.amount === null ? "" : String(post.amount));
    setEditAvailability(post.availability ?? "");
    setEditPeopleNeeded(post.people_needed === null ? "" : String(post.people_needed));
    setEditDurationHours(post.duration_hours === null ? "" : String(post.duration_hours));
    setMessage("");
  }

  async function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editingPostId) return;

    if (!editTitle.trim() || !editDescription.trim()) {
      setMessage("Le titre et la description sont obligatoires.");
      return;
    }

    const parsedAmount = parseAmount(editAmount);

    if (parsedAmount === undefined) {
      setMessage("Le montant doit être un nombre entier positif ou nul.");
      return;
    }

    const requestDetails = validateRequest(
      editPostType,
      editCategory,
      editPeopleNeeded,
      editDurationHours
    );

    if (requestDetails.error) {
      setMessage(requestDetails.error);
      return;
    }

    setProcessing(editingPostId);
    setMessage("");

    const { error } = await supabase
      .from("marketplace_posts")
      .update({
        category: editCategory,
        post_type: editPostType,
        title: editTitle.trim(),
        description: editDescription.trim(),
        amount: parsedAmount,
        availability: editAvailability.trim() || null,
        people_needed: requestDetails.people,
        duration_hours: requestDetails.duration,
      })
      .eq("id", editingPostId)
      .eq("created_by", userId);

    if (error) {
      setMessage("Impossible de modifier cette annonce.");
    } else {
      setMessage("Ton annonce a bien été modifiée !");
      setEditingPostId(null);
    }

    await loadData();
    setProcessing(null);
  }

  async function deletePost(postId: string) {
    const confirmed = window.confirm(
      "Veux-tu vraiment supprimer définitivement cette annonce ?"
    );

    if (!confirmed) return;

    setProcessing(postId);
    setMessage("");

    const { error } = await supabase
      .from("marketplace_posts")
      .delete()
      .eq("id", postId)
      .eq("created_by", userId);

    if (error) {
      setMessage("Impossible de supprimer cette annonce.");
    } else {
      setMessage("Annonce supprimée.");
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
      <main className="page village-page">
        Chargement de la place du village...
      </main>
    );
  }

  return (
    <main className="village-page">

      <style jsx global>{`
        .village-page {
          width: min(100% - 40px, 1080px);
          margin: 0 auto;
          padding: 48px 0 64px;
          color: #403b32;
        }
        .village-page h1 {
          margin: 0;
          color: #403b32;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(2.1rem, 4vw, 3.2rem);
          line-height: 1.12;
          letter-spacing: -0.035em;
        }
        .village-page > p:first-of-type {
          max-width: 720px;
          margin: 14px 0 28px;
          color: #766f62;
          font-size: 1.08rem;
          line-height: 1.7;
        }
        .village-page button {
          min-height: 44px;
          border: 1px solid #687653;
          border-radius: 12px;
          background: #687653;
          color: #fffaf1;
          padding: 10px 18px;
          font-weight: 650;
          cursor: pointer;
          transition: background .18s ease, transform .18s ease, box-shadow .18s ease;
        }
        .village-page button:hover:not(:disabled) {
          background: #4d5b3e;
          box-shadow: 0 5px 14px rgba(67,55,39,.12);
          transform: translateY(-1px);
        }
        .village-page button:disabled {
          opacity: .55;
          cursor: wait;
        }
        .village-page > button:first-of-type {
          margin-top: 4px;
          padding: 13px 22px;
          border-radius: 14px;
          box-shadow: 0 6px 16px rgba(77,91,62,.16);
        }
        .village-page form {
          margin-top: 22px;
          padding: 26px;
          border: 1px solid #ded3bf;
          border-radius: 20px;
          background: #fffaf1;
          box-shadow: 0 10px 28px rgba(67,55,39,.07);
        }
        .village-page form h2 {
          margin: 0 0 18px;
          color: #4d5b3e;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 1.55rem;
        }
        .village-page label {
          display: block;
          margin-bottom: 15px;
          color: #4a453c;
          font-weight: 600;
        }
        .village-page label span {
          display: block;
          margin-bottom: 8px;
        }
        .village-page input,
        .village-page textarea,
        .village-page select {
          display: block;
          width: 100%;
          box-sizing: border-box;
          margin-top: 7px;
          padding: 12px 14px;
          border: 1px solid #d8cbb7;
          border-radius: 10px;
          background: #fffdf8;
          color: #403b32;
          font: inherit;
        }
        .village-page textarea { resize: vertical; }
        .village-page input:focus,
        .village-page textarea:focus,
        .village-page select:focus {
          outline: 2px solid rgba(104,118,83,.25);
          border-color: #687653;
        }
        .village-page > div.mt-8 {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          margin-top: 30px;
          padding: 8px;
          border: 1px solid #ded3bf;
          border-radius: 15px;
          background: #eee7d9;
        }
        .village-page > div.mt-8 button {
          min-height: 40px;
          border-color: transparent;
          background: transparent;
          color: #5c594e;
          padding: 8px 16px;
        }
        .village-page > div.mt-8 button:hover:not(:disabled) {
          background: rgba(255,250,241,.8);
          color: #403b32;
          box-shadow: none;
          transform: none;
        }
        .village-page > div.mt-8 button[class*="bg-green-800"] {
          background: #687653;
          color: #fffaf1;
        }
        .village-page section {
          display: grid;
          gap: 20px;
          margin-top: 22px;
        }
        .village-page article {
          padding: 25px 27px;
          border: 1px solid #ded3bf;
          border-radius: 20px;
          background: #fffaf1;
          box-shadow: 0 8px 24px rgba(67,55,39,.06);
        }
        .village-page article h2 {
          margin: 18px 0 8px;
          color: #403b32;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(1.3rem, 2.5vw, 1.65rem);
          line-height: 1.3;
        }
        .village-page article p {
          line-height: 1.65;
        }
        .village-page article > div:first-child span {
          display: inline-flex;
          align-items: center;
          padding: 6px 11px;
          border-radius: 999px;
          background: #eee9dc;
          color: #5c6048;
          font-size: .86rem;
          font-weight: 650;
        }
        .village-page article > div:first-child > span {
          background: #e7eadf;
          color: #4d5b3e;
        }
        .village-page article > div.mt-5 {
          margin-top: 22px;
          padding-top: 17px;
          border-top: 1px solid #e6ddce;
        }
        .village-page article > div.mt-5 p:first-child {
          color: #4d5b3e;
        }
        .village-page article button {
          margin-top: 14px;
        }
        .village-page article button[class*="border-red"] {
          border-color: #c98d78;
          background: #fff5ef;
          color: #995239;
        }
        .village-page article button[class*="border-red"]:hover:not(:disabled) {
          background: #f7e5dc;
          color: #80432f;
        }
        .village-page article button[class*="border"] {
          border-color: #cfc4b2;
          background: #f4eddf;
          color: #4d5b3e;
        }
        .village-page article button[class*="border"]:hover:not(:disabled) {
          background: #e8e4d5;
          color: #403b32;
        }
        .village-page > p:last-child {
          margin-top: 30px;
        }
        .village-page a {
          color: #596746;
          font-weight: 650;
          text-decoration-color: #a7ad95;
          text-underline-offset: 4px;
        }
        @media (max-width: 640px) {
          .village-page {
            width: min(100% - 28px, 1080px);
            padding: 30px 0 44px;
          }
          .village-page form,
          .village-page article {
            padding: 19px;
            border-radius: 16px;
          }
          .village-page > div.mt-8 button {
            flex: 1 1 auto;
          }
        }
      `}</style>
      <h1 className="text-3xl font-bold">La place du village 🌱</h1>

      <p className="mt-3 text-gray-600">
        Les talents circulent, les liens se créent.
        Découvrez les propositions des membres et les demandes d&apos;entraide !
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
            <span className="mb-2 block font-medium">Que souhaites-tu faire ?</span>
            <select
              value={postType}
              onChange={(event) =>
                setPostType(event.target.value as "offer" | "request")
              }
              className="w-full rounded-lg border p-3"
            >
              <option value="offer">
                {category === "product" ? "Je propose un produit" : "Je propose un service"}
              </option>
              <option value="request">
                {category === "product" ? "Je recherche un produit" : "Je demande de l'aide"}
              </option>
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block font-medium">Titre</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={
                category === "service" && postType === "request"
                  ? "Ex. Recherche de personnes pour planter mes semis"
                  : "Ex. Empanadas maison"
              }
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
              placeholder="Décris ce que tu proposes ou ce dont tu as besoin..."
              required
              rows={4}
              maxLength={2000}
              className="w-full rounded-lg border p-3"
            />
          </label>

          {category === "service" && postType === "request" && (
            <>
              <label className="block">
                <span className="mb-2 block font-medium">
                  Nombre de personnes recherchées
                </span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={peopleNeeded}
                  onChange={(event) => setPeopleNeeded(event.target.value)}
                  required
                  className="w-full rounded-lg border p-3"
                />
              </label>

              <label className="block">
                <span className="mb-2 block font-medium">
                  Durée estimée (heures)
                </span>
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={durationHours}
                  onChange={(event) => setDurationHours(event.target.value)}
                  required
                  className="w-full rounded-lg border p-3"
                />
              </label>
            </>
          )}

          <label className="block">
            <span className="mb-2 block font-medium">
              {category === "service" && postType === "request"
                ? "Rémunération proposée (Graines par heure)"
                : category === "product" && postType === "request"
                  ? "Budget proposé (Graines, facultatif)"
                  : "Prix proposé en Graines (facultatif)"}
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
            disabled={processing === "publish"}
            className="rounded-lg bg-green-800 px-5 py-3 text-white disabled:opacity-50"
          >
            {processing === "publish" ? "Publication..." : "Publier mon annonce"}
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
              filter === item.value ? "bg-green-800 text-white" : "bg-white"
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

            const isOwner = post.created_by === userId;
            const isEditing = editingPostId === post.id;
            const isRequest = post.post_type === "request";

            const responseLabel =
              post.category === "service" && isRequest
                ? "Volontaires"
                : post.category === "product" && isRequest
                  ? "Membres pouvant proposer"
                  : "Personnes intéressées";

            const actionLabel =
              post.category === "service" && isRequest
                ? interested ? "Je ne peux plus aider" : "Je peux aider"
                : post.category === "product" && isRequest
                  ? interested ? "Retirer ma proposition" : "Je peux proposer"
                  : interested ? "Je ne suis plus intéressé(e)" : "Je suis intéressé(e)";

            return (
              <article key={post.id} className="rounded-xl border p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-sm">
                      {post.category === "product" ? "🥕 Produit" : "🛠️ Service"}
                    </span>
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-sm">
                      {isRequest ? "🔎 Recherche" : "🤝 Proposition"}
                    </span>
                  </div>

                  <span className="text-sm text-gray-600">
                    {post.status === "open" ? "Annonce ouverte" : "Clôturée"}
                  </span>
                </div>

                {isEditing ? (
                  <form onSubmit={saveEdit} className="mt-4 space-y-4">
                    <h2 className="text-xl font-semibold">Modifier mon annonce</h2>

                    <label className="block">
                      <span className="mb-2 block font-medium">Catégorie</span>
                      <select
                        value={editCategory}
                        onChange={(event) =>
                          setEditCategory(event.target.value as "product" | "service")
                        }
                        className="w-full rounded-lg border p-3"
                      >
                        <option value="product">Produits</option>
                        <option value="service">Services</option>
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-2 block font-medium">Type d&apos;annonce</span>
                      <select
                        value={editPostType}
                        onChange={(event) =>
                          setEditPostType(event.target.value as "offer" | "request")
                        }
                        className="w-full rounded-lg border p-3"
                      >
                        <option value="offer">
                          {editCategory === "product" ? "Je propose un produit" : "Je propose un service"}
                        </option>
                        <option value="request">
                          {editCategory === "product" ? "Je recherche un produit" : "Je demande de l'aide"}
                        </option>
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-2 block font-medium">Titre</span>
                      <input
                        value={editTitle}
                        onChange={(event) => setEditTitle(event.target.value)}
                        required
                        maxLength={100}
                        className="w-full rounded-lg border p-3"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-2 block font-medium">Description</span>
                      <textarea
                        value={editDescription}
                        onChange={(event) => setEditDescription(event.target.value)}
                        required
                        rows={4}
                        maxLength={2000}
                        className="w-full rounded-lg border p-3"
                      />
                    </label>

                    {editCategory === "service" && editPostType === "request" && (
                      <>
                        <label className="block">
                          <span className="mb-2 block font-medium">
                            Nombre de personnes recherchées
                          </span>
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={editPeopleNeeded}
                            onChange={(event) => setEditPeopleNeeded(event.target.value)}
                            required
                            className="w-full rounded-lg border p-3"
                          />
                        </label>

                        <label className="block">
                          <span className="mb-2 block font-medium">
                            Durée estimée (heures)
                          </span>
                          <input
                            type="number"
                            min="0.5"
                            step="0.5"
                            value={editDurationHours}
                            onChange={(event) => setEditDurationHours(event.target.value)}
                            required
                            className="w-full rounded-lg border p-3"
                          />
                        </label>
                      </>
                    )}

                    <label className="block">
                      <span className="mb-2 block font-medium">
                        {editCategory === "service" && editPostType === "request"
                          ? "Rémunération proposée (Graines par heure)"
                          : editCategory === "product" && editPostType === "request"
                            ? "Budget proposé (Graines)"
                            : "Prix proposé en Graines"}
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={editAmount}
                        onChange={(event) => setEditAmount(event.target.value)}
                        className="w-full rounded-lg border p-3"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-2 block font-medium">
                        Disponibilité (facultatif)
                      </span>
                      <input
                        value={editAvailability}
                        onChange={(event) => setEditAvailability(event.target.value)}
                        maxLength={200}
                        className="w-full rounded-lg border p-3"
                      />
                    </label>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="submit"
                        disabled={processing === post.id}
                        className="rounded-lg bg-green-800 px-4 py-2 text-white disabled:opacity-50"
                      >
                        Enregistrer les modifications
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingPostId(null)}
                        className="rounded-lg border px-4 py-2"
                      >
                        Annuler
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <h2 className="mt-4 text-xl font-bold">{post.title}</h2>

                    <p className="mt-2 text-sm text-gray-600">
                      {isRequest ? "Recherche publiée par " : "Proposé par "}
                      {memberName(post.created_by)}
                    </p>

                    <p className="mt-4 whitespace-pre-wrap">{post.description}</p>

                    {post.category === "service" && isRequest && (
                      <div className="mt-3 space-y-1">
                        <p>
                          <strong>Personnes recherchées :</strong> {post.people_needed}
                        </p>
                        <p>
                          <strong>Durée estimée :</strong> {post.duration_hours} heure(s)
                        </p>
                      </div>
                    )}

                    {post.amount !== null && (
                      <p className="mt-3 font-semibold">
                        {post.category === "service" && isRequest
                          ? `Rémunération proposée : ${post.amount} Graines par heure`
                          : post.category === "product" && isRequest
                            ? `Budget proposé : ${post.amount} Graines`
                            : `Prix proposé : ${post.amount} Graines`}
                      </p>
                    )}

                    {post.availability && (
                      <p className="mt-2 text-sm text-gray-600">
                        Disponibilité : {post.availability}
                      </p>
                    )}
                  </>
                )}

                <div className="mt-5 border-t pt-4">
                  <p className="font-semibold">
                    {post.category === "service" && isRequest && post.people_needed !== null
                      ? `${postInterests.length} volontaire${postInterests.length > 1 ? "s" : ""} sur ${post.people_needed} recherché${post.people_needed > 1 ? "s" : ""}`
                      : `${responseLabel} (${postInterests.length})`}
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

                {!isEditing && post.status === "open" && !isOwner && (
                  <button
                    onClick={() => toggleInterest(post.id)}
                    disabled={processing === post.id}
                    className="mt-4 rounded-lg bg-green-800 px-4 py-2 text-white disabled:opacity-50"
                  >
                    {actionLabel}
                  </button>
                )}

                {!isEditing && isOwner && (
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      onClick={() => startEditing(post)}
                      className="rounded-lg border px-4 py-2"
                    >
                      Modifier
                    </button>

                    {post.status === "open" && (
                      <button
                        onClick={() => closePost(post.id)}
                        disabled={processing === post.id}
                        className="rounded-lg border px-4 py-2 disabled:opacity-50"
                      >
                        Clôturer
                      </button>
                    )}

                    <button
                      onClick={() => deletePost(post.id)}
                      disabled={processing === post.id}
                      className="rounded-lg border border-red-300 px-4 py-2 text-red-700 disabled:opacity-50"
                    >
                      Supprimer
                    </button>
                  </div>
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
