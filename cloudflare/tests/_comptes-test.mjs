/* Comptes FICTIFS des tests (aucune vraie adresse dans le dépôt) : admin@soreal.test est administrateur, dev1..dev4 ont l'accès permanent. */
import { IDLE_ADMIN_EMPREINTES_V1, IDLE_DEV_EMPREINTES_V1, empreinteEmailV1 } from "../src/idle-comptes-v1.js";

IDLE_ADMIN_EMPREINTES_V1.push(empreinteEmailV1("admin@soreal.test"));
for (const e of ["admin", "dev1", "dev2", "dev3", "dev4"]) IDLE_DEV_EMPREINTES_V1.push(empreinteEmailV1(e + "@soreal.test"));
