// keepalive.js — interroge Supabase chaque jour pour éviter la mise en pause
// du projet (plan gratuit : pause auto après ~7 jours sans activité DB).
//
// Aucune dépendance : utilise le fetch natif de Node 18+.
//
// Pourquoi la table "articles" ?
//   Avec le durcissement RLS de NAAXOS, la clé publishable (rôle anon) ne peut
//   plus lire newsletter/candidatures. Le seul accès anon restant est la lecture
//   des articles publiés. Cette requête atteint Postgres → compte comme activité.
//
// URL + clé publishable sont PUBLIQUES par conception (déjà dans config.js).
// On peut les surcharger via variables d'environnement si besoin.

const URL = process.env.SUPABASE_URL || "https://wooycgszlpiqkyjpwuoc.supabase.co";
const KEY = process.env.SUPABASE_KEY || "sb_publishable_UmMzFwhFd1PLOJ5ws33boA_iwHMMhh3";
const TABLE = process.env.SUPABASE_TABLE || "articles";

const endpoint = `${URL}/rest/v1/${TABLE}?select=id&limit=1`;

try {
  const res = await fetch(endpoint, {
    headers: {
      apikey: KEY,
      Authorization: `Bearer ${KEY}`,
    },
  });

  if (!res.ok) {
    const body = await res.text();
    console.error(`❌ Échec (${res.status}) : ${body}`);
    process.exit(1);
  }

  const data = await res.json();
  console.log(
    `✅ Keep-alive OK le ${new Date().toISOString()} — table "${TABLE}" interrogée, ` +
    `${data.length} ligne(s) lue(s). Le projet Supabase reste actif.`
  );
} catch (err) {
  console.error("❌ Erreur réseau :", err.message);
  process.exit(1);
}
