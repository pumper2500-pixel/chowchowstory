"use client";
import { useEffect, useState } from "react";
import { useGame } from "@/lib/game";
import { supabase } from "@/lib/supabase";

const owner = "pumper2500@hotmail.com";
type Result = { id: string; status: "ok" | "denied" | "error" };

export function useOwner() {
  const { session } = useGame();
  const user = session?.user;
  const id = user?.email_confirmed_at && user.email?.toLowerCase() === owner ? user.id : null;
  const [result, setResult] = useState<Result | null>(null);
  useEffect(() => {
    let active = true;
    setResult(null);
    if (!id) return;
    // Validate with Auth. A refreshed session object for the same account must not unmount the game.
    const check = async () => {
      try {
        const { data, error } = await supabase.auth.getUser();
        if (!active) return;
        const verified = data.user?.id === id && data.user.email_confirmed_at &&
          data.user.email?.toLowerCase() === owner;
        setResult({ id, status: error ? "error" : verified ? "ok" : "denied" });
      } catch {
        if (active) setResult({ id, status: "error" });
      }
    };
    void check();
    return () => { active = false; };
  }, [id]);
  return !id ? "denied" : result?.id === id ? result.status : null;
}
