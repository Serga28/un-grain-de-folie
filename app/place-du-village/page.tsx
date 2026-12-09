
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
