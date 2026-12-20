/*
 * SOREAL IDLE — liste des joueurs pour l'administrateur (Norman, 2026-12-20 : « je dois (moi uniquement) pouvoir voir les joueurs qui ont joué au jeu » en trois catégories).
 *  1. Ouvriers de Soreal : arrivés par SOREAL APP / TV (profil non externe) — prénom, et pseudo s'ils en ont un ;
 *  2. joueurs qui ont relié leur compte Google : « Pseudo — adresse e-mail » (Google seul, ou invité relié à un compte Google) ;
 *  3. joueurs qui n'ont pas relié d'adresse : pseudo uniquement (invités, adresse fictive jamais montrée).
 * Lecture seule des tables idle_profiles / idle_liaisons ; réservé à l'administrateur (route /api/v1/admin/joueurs). Les adresses ne quittent jamais cette route.
 */
import { sqlRows } from "./core/sqlite-core.js";
import { assurerTableProfilsIdleV1 } from "./idle-profile-v1.js";
import { assurerTablesInviteIdleV1, estAdresseInviteIdleV1 } from "./idle-invite-v1.js";

const sv = (v) => String(v == null ? "" : v).trim();
const parNom = (a, b) => a.nom.localeCompare(b.nom, "fr", { sensitivity: "base" });

export function listerJoueursAdminIdleV1(coord) {
  assurerTableProfilsIdleV1(coord.sql);
  assurerTablesInviteIdleV1(coord.sql);
  const profils = sqlRows(coord.sql.exec("SELECT email,pseudo,externe,google_name,prenom,first_seen FROM idle_profiles"));
  const liaisons = sqlRows(coord.sql.exec("SELECT google_email,invite_email FROM idle_liaisons"));
  const googleDeInvite = new Map(liaisons.map((l) => [sv(l.invite_email).toLowerCase(), sv(l.google_email).toLowerCase()]));
  const dejaVus = new Set(googleDeInvite.values());   /* l'adresse Google d'un invité relié n'est pas un second joueur */
  const ouvriers = [], google = [], invites = [];
  for (const p of profils) {
    const email = sv(p.email).toLowerCase();
    const pseudo = sv(p.pseudo);
    if (!email) continue;
    if (Number(p.externe) !== 1) {
      ouvriers.push({ nom: sv(p.prenom) || pseudo || sv(p.google_name) || "(sans nom)", pseudo: sv(p.prenom) ? pseudo : "" });
    } else if (estAdresseInviteIdleV1(email)) {
      const lie = googleDeInvite.get(email);
      if (lie) google.push({ nom: pseudo || sv(p.google_name) || "(sans pseudo)", email: lie });
      else invites.push({ nom: pseudo || "(sans pseudo)" });
    } else if (!dejaVus.has(email)) {
      google.push({ nom: pseudo || sv(p.google_name) || "(sans pseudo)", email });
    }
  }
  ouvriers.sort(parNom); google.sort(parNom); invites.sort(parNom);
  return { ok: true, ouvriers, google, invites };
}
