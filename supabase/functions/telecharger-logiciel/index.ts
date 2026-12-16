// ============================================================
//  telecharger-logiciel — porte d'entrée vers les dépôts GitHub PRIVÉS
//  de Hive & Tools Macro et Hive & Tools RDP.
//
//  1. vérifie que la personne est connectée au site ;
//  2. vérifie qu'elle a le droit (a_acces_rdp() : propriétaire ou ami) ;
//  3. demande à GitHub, avec la clé secrète GITHUB_TOKEN (jamais envoyée
//     au navigateur), la liste des versions ou un lien temporaire.
//
//  Secrets à renseigner dans Supabase ▸ Edge Functions ▸ Secrets :
//    GITHUB_TOKEN       clé GitHub « fine-grained », lecture seule (Contents)
//    GITHUB_REPO_RDP    ex. Faucheuselamort/Hive-Tools-RDP     (facultatif)
//    GITHUB_REPO_MACRO  ex. Faucheuselamort/Hive-Tools-Macro   (facultatif)
//
//  Requête (POST JSON) :
//    { "action": "versions", "produit": "rdp" | "macro" }
//    { "action": "lien", "produit": "rdp" | "macro", "fichier": <id de l'asset> }
// ============================================================
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reponse = (corps: unknown, statut = 200) =>
  new Response(JSON.stringify(corps), { status: statut, headers: { ...CORS, "Content-Type": "application/json" } });

const DEPOTS: Record<string, string> = {
  rdp: Deno.env.get("GITHUB_REPO_RDP") || "Faucheuselamort/Hive-Tools-RDP",
  macro: Deno.env.get("GITHUB_REPO_MACRO") || "Faucheuselamort/Hive-Tools-Macro",
};

function github(chemin: string, init: RequestInit = {}) {
  return fetch("https://api.github.com" + chemin, {
    ...init,
    headers: {
      Authorization: "Bearer " + Deno.env.get("GITHUB_TOKEN"),
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "hive-tools-telechargement",
      Accept: "application/vnd.github+json",
      ...(init.headers || {}),
    },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return reponse({ erreur: "Méthode non autorisée." }, 405);

  // --- qui demande ? ---
  const jeton = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!jeton) return reponse({ erreur: "Connecte-toi d'abord sur le site." }, 401);
  // clé publique : celle du projet, sinon celle envoyée par le client (apikey)
  const clePublique = Deno.env.get("SUPABASE_ANON_KEY") || req.headers.get("apikey") || "";
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, clePublique, {
    global: { headers: { Authorization: "Bearer " + jeton } },
    auth: { persistSession: false },
  });
  const { data: u, error: eu } = await sb.auth.getUser(jeton);
  if (eu || !u?.user) return reponse({ erreur: "Session expirée : reconnecte-toi." }, 401);

  // --- a-t-il le droit ? (vérifié par la base, avec SA session) ---
  const { data: ok, error: ea } = await sb.rpc("a_acces_rdp");
  if (ea || ok !== true) return reponse({ erreur: "Ton compte n'a pas accès à ce logiciel." }, 403);

  if (!Deno.env.get("GITHUB_TOKEN")) return reponse({ erreur: "Téléchargement pas encore configuré (clé GitHub manquante)." }, 503);

  let corps: { action?: string; produit?: string; fichier?: number | string } = {};
  try { corps = await req.json(); } catch { /* corps vide */ }
  const depot = DEPOTS[corps.produit || ""];
  if (!depot) return reponse({ erreur: "Produit inconnu." }, 400);

  // --- liste des versions publiées (les plus récentes d'abord) ---
  if (corps.action === "versions") {
    const r = await github(`/repos/${depot}/releases?per_page=10`);
    if (!r.ok) return reponse({ erreur: `GitHub a répondu ${r.status}. Le dépôt ${depot} existe-t-il et la clé y a-t-elle accès ?` }, 502);
    const versions = (await r.json())
      .filter((v: any) => !v.draft)
      .map((v: any) => ({
        version: v.tag_name,
        nom: v.name || v.tag_name,
        date: v.published_at,
        test: !!v.prerelease,
        notes: (v.body || "").slice(0, 2000),
        fichiers: (v.assets || []).map((a: any) => ({ id: a.id, nom: a.name, taille: a.size })),
      }));
    return reponse({ produit: corps.produit, versions });
  }

  // --- lien de téléchargement temporaire (fourni par GitHub, ~5 min) ---
  if (corps.action === "lien") {
    const id = String(corps.fichier || "");
    if (!/^\d+$/.test(id)) return reponse({ erreur: "Fichier inconnu." }, 400);
    const r = await github(`/repos/${depot}/releases/assets/${id}`, {
      headers: { Accept: "application/octet-stream" },
      redirect: "manual",
    });
    const lien = r.headers.get("location");
    if (!lien) return reponse({ erreur: `Impossible d'obtenir le fichier (GitHub ${r.status}).` }, 502);
    return reponse({ lien });
  }

  return reponse({ erreur: "Action inconnue." }, 400);
});
