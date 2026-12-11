import { idlePortraitPickR2KeyV1 } from "./idle-portraits-v1.js";
import { IDLE_DAYCARE_SKIN_IDS_V1 } from "./idle-daycare-skins-v1.js";
import ENNEMIS_FR_V1 from "../../design/traductions/fr/mobs.json" with { type: "json" };
import { idleItopodRosterReponseV1, idleItopodImagePartageeV1 } from "./idle-itopod-roster-v1.js";
import { IDLE_ADVENTURE_MOB_BESTIARY_V1 } from "./idle-adventure-zones.js";
import { idleBossCleR2V1, idleBossVarianteDifficulteV1 } from "./idle-boss-cles-v1.js";
const IDLE_ADVENTURE_R2_PREFIX="idle/backgrounds/adventure/";
const IDLE_ADVENTURE_R2_EXTENSIONS=Object.freeze(["webp","png","jpg","jpeg","avif"]);
/*
 * Dossiers R2 confirmés en direct (2026-09-09) sous idle/aventure/ : un
 * dossier "<Nom>_Mobs" par zone, chacun avec plusieurs monstres normaux et
 * UN fichier "*_boss.<ext>" pour le kill de boss de zone (tous les 10
 * kills, cf. rollKill côté serveur). Mapping explicite plutôt que du
 * matching flou : les noms de dossiers divergent trop des id de zone
 * (2d -> Zone2D_Mobs, mega -> Mega_Lands_Mobs) pour un score fiable.
 */
const IDLE_ADVENTURE_MOBS_R2_PREFIX="idle/aventure/";
/*
 * Sons d'ambiance en Aventure (Norman, 2026-09-27 : « je vais placer plusieurs sons d'ambiance dans mon R2
 * soreal/idle/ambient/ »). "soreal" est le nom du bucket R2 lui-même (wrangler.jsonc, bucket_name:"soreal") --
 * jamais répété dans les clés, comme les autres préfixes de ce fichier (idle/aventure/, idle/backgrounds/...) :
 * la clé réelle est donc idle/ambient/<fichier>. Norman dépose les fichiers directement dans R2 (pas de build
 * local, pas de manifeste versionné) : la liste est donc énumérée en direct par R2 .list(), jamais figée en dur.
 */
const IDLE_AMBIANT_R2_PREFIX="idle/ambient/";
const IDLE_SHOP_MUSIQUE_R2_CLE_V1=IDLE_AMBIANT_R2_PREFIX+"ShopMusic.opus";
/* Musique du menu Blood Magic (Norman, 2026-10-04) : m�me dossier, jamais tir�e au hasard non plus. */
const IDLE_BLOOD_MUSIQUE_R2_CLE_V1=IDLE_AMBIANT_R2_PREFIX+"BloodMagic.opus";
const IDLE_COQ_R2_CLE_V1=IDLE_AMBIANT_R2_PREFIX+"coq.m4a";
/* Le « ding » entre deux chroniques de boss (Norman, 2026-10-26) vit dans le même dossier : jamais tiré au hasard comme son d'ambiance. */
const IDLE_DING_R2_CLE_V1=IDLE_AMBIANT_R2_PREFIX+"Ding.m4a";
const IDLE_AMBIANT_R2_EXTENSIONS=Object.freeze(["mp3","ogg","m4a","wav","opus","aac"]);
/*
 * Correctif 2026-09-17 (Norman a réorganisé idle/aventure/ avec les
 * vrais noms de zone NGU, fichiers Adv_<id>_<nom réel>.png numérotés sur
 * la même plage globale 1-301 que idle/bosses/) : les anciens noms de
 * dossier SOREAL (Tutorial_Mobs, Cave_Mobs...) n'existent plus. Confirmé
 * en direct via un listing R2 temporaire. Ajout des 4 dernières zones
 * (beardverse/badly/boring/chocolate), jamais mappées avant faute
 * d'images. D'autres dossiers existent déjà sur R2 pour des zones NGU
 * post-Chocolate-World pas encore codées ici (Nether_Regions, Rad-Lands,
 * Aethereal_Sea...) — non mappés tant que ces zones n'existent pas dans
 * IDLE_ADVENTURE_ZONES (SOREAL-IDLE), à ajouter le jour où elles le
 * seront, jamais deviné à l'avance.
 */
const IDLE_ADVENTURE_MOB_FOLDERS=Object.freeze({
  tutorial:"Tutorial_Zone",
  sewers:"Sewers",
  forest:"Forest",
  cave:"Cave_of_Many_Things",
  sky:"The_Sky",
  hsb:"High_Security_Base",
  clock:"Clock_Dimension",
  "2d":"The_2D_Universe",
  ancient:"Ancient_Battlefield",
  avsp:"A_Very_Strange_Place",
  mega:"Mega_Lands",
  beardverse:"The_Beardverse",
  badly:"Badly_Drawn_World",
  boring:"Boring-Ass_Earth",
  chocolate:"Chocolate_World"
});

/*
 * Image affichée quand aucun ennemi n'est présent. Le nom est dérivé
 * uniquement de l'id de zone, donc déposer le fichier R2 suffit pour
 * l'activer sans nouveau déploiement. "sewer" est gardé comme alias car
 * Norman utilise ce nom de fichier, tandis que l'id moteur est "sewers".
 */
const IDLE_ADVENTURE_SAFE_ZONE_ALIASES=Object.freeze({
  sewers:["sewer","sewers"],
  /* Norman (2026-10-19) : le fichier déposé s'appelle ancient_battlefield_safe_zone.webp alors que l'id moteur est « ancient » */
  ancient:["ancient","ancient_battlefield"]
});
function safeZoneFileNames_(zone){
  const z=String(zone||"").trim().toLowerCase();
  const stems=IDLE_ADVENTURE_SAFE_ZONE_ALIASES[z]||[z];
  const out=[];
  for(const stem of stems){
    for(const ext of IDLE_ADVENTURE_R2_EXTENSIONS){
      out.push(stem+"_safe_zone."+ext);
    }
  }
  return out;
}
const IDLE_BOSSES_R2_PREFIX="idle/bosses/";
const IDLE_ITEMS_R2_PREFIX="idle/items/";
/* Icones du jeu livrees avec le frontend, par id d'objet du jeu (repli quand R2 n'a pas l'image) : 335 a 341 et 180 (Premier indice de la Bete) = Items/Clue1 ; 342 = texture Tier26Chest2 (Blue Eyes Ultimate Chestplate, version bleue de Tier26Chest = Blue Eyes White) ; 181 a 183 = textures Clue2, Clue3, Clue4 (indices de l'enigme de la Bete) ; 372 = texture Tier30Glop (GLOP), sharedassets0.assets, build 1260. */
const IDLE_ITEM_ICONES_LIVREES_V1=Object.freeze({335:"clue1",336:"clue1",337:"clue1",338:"clue1",339:"clue1",340:"clue1",341:"clue1",342:"blue-eyes-ultimate",372:"glop",180:"clue1",181:"clue2",182:"clue3",183:"clue4"});
const IDLE_ITEMS_R2_EXTENSIONS=IDLE_ADVENTURE_R2_EXTENSIONS;
const IDLE_ITEM_SET_NAMES=Object.freeze({
  training:"Training Set",
  sewers:"Sewers Set",
  forest:"Forest Set",
  cave:"Cave Set",
  hsb:"HSB Set",
  grb:"GRB Set",
  clock:"Clock Set",
  "2d":"2D Set",
  spoopy:"Spoopy Set",
  jake:"Jake Set",
  uug:"UUG's Rings Set",
  gaudy:"Gaudy Set",
  mega:"Mega Set",
  beardverse:"Beardverse Set",
  badly:"Badly Drawn Set",
  stealth:"Stealth Set",
  choco:"Choco Set",
  wanderer:"Wanderer's Set",
  rerednaw:"S'rerednaW Set",
  slimy:"Slimy Set",
  /*
   * Norman (2026-09-18) : "les images des items sont présentes aussi sur
   * mon R2 mais elles ne sont pas utilisées" — les 17 sets Evil/Sadistic
   * ajoutés côté SOREAL-IDLE (idle-adventure-v47.js, IDLE_ADVENTURE_SETS)
   * n'avaient jamais été enregistrés ici : dossierSetItemR2_ retombait sur
   * l'id brut du set (ex. "edgy") au lieu de son vrai nom affiché ("Edgy
   * Set"), donc ne pouvait jamais faire correspondre un dossier R2 nommé
   * d'après le nom réel du set — même si le dossier ET les images
   * existaient bel et bien sur R2. Noms repris EXACTEMENT du champ `name`
   * de chaque set (idle-adventure-v47.js).
   */
  edgy:"Edgy Set",
  pinkprincess:"Pretty Pink Princess Set",
  meta:"Meta Set",
  party:"Party Set",
  typo:"Typo Set",
  fad:"Fad Set",
  jrpg:"JRPG Set",
  rad:"Rad Set",
  backtoschool:"Back To School Set",
  western:"Western Set",
  bread:"Bread Set",
  disco:"Disco Set",
  halloweenie:"Halloweenie Set",
  construction:"Construction Set",
  duck:"Duck Set",
  dutch:"Dutch Set",
  pirate:"Pirate Set"
});
const IDLE_ITEM_SLOT_ALIASES=Object.freeze({
  head:["head","helmet","helm","hat","casque"],
  chest:["chest","body","torso","armor","armour","plate","plastron","tunique"],
  legs:["legs","leg","pants","trousers","leggings","jambes","jambiere"],
  boots:["boots","boot","shoes","feet","bottes"],
  weapon:["weapon","weapons","sword","blade","stick","gun","arme","epee"],
  ring:["ring","anneau"],
  amulet:["amulet","amulette"],
  necklace:["necklace","collier"],
  pendant:["pendant"],
  alarm:["alarm"],
  sands:["sand","sands"],
  cube:["cube"],
  tie:["tie"],
  paperweight:["paperweight"],
  meat:["meat"],
  greed:["greed"],
  might:["might"],
  utility:["utility"],
  energy:["energy"],
  magic:["magic"],
  /*
   * Norman (2026-09-18) : mêmes 17 sets Evil/Sadistic que ci-dessus —
   * chacun a 1 ou 2 accessoires/armes secondaires avec un nom de slot
   * propre (idle-adventure-v47.js, IDLE_ADVENTURE_SETS), jamais un slot
   * générique déjà connu (ring/amulet/etc.) : sans alias, scoreObjetItemR2_
   * ne pouvait donner aucun bonus de correspondance de slot pour ces
   * pièces, même quand le fichier R2 nomme explicitement le slot.
   */
  charmInfinity:["infinity","infinitycharm"],
  charm69:["69","69charm"],
  cup:["cup","plasticredcup","redcup"],
  whistle:["whistle","partywhistle"],
  asscessory:["asscessory"],
  eyeElxu:["eyeofelxu","eyeelxu"],
  pokeymanCard:["pokeyman","pokeymancard"],
  krazyBonez:["krazybonez","bonez"],
  zipper:["zipper","giganticzipper"],
  wig:["wig","animeherowig"],
  notDrugs:["notdrugs"],
  gloveOfPower:["gloveofpower","glove"],
  theS:["thes"],
  walkman:["walkman"],
  corgi:["corgi","battlecorgi"],
  bandana:["bandana","pinkbandana"],
  baguette:["baguette","daybaguette"],
  creamPie:["creampie"],
  yeast:["yeast","spoonfulofyeast"],
  vinylShard:["vinylrecordshard","vinylshard"],
  whitePowder:["whitepowder"],
  rollingPaper:["rollingpaper"],
  apple:["ordinaryapple","apple"],
  toiletPaper:["toiletpaper","rolloftoiletpaper"],
  pandora:["pandorasbox","pandora"],
  hammer:["woodenhammer","hammer"],
  toolbox:["toolbox"],
  levelLevel:["levellevel"],
  shotgun:["shotgun"],
  ducktTape:["ducktape","someducktape"],
  duckCaller:["duckcaller"],
  tulip:["blacktulip","tulip"],
  netherlands:["pocketnetherlands","netherlands"],
  cheese:["combatcheese","cheese"],
  cutlass:["cutlass"],
  eyepatch:["giantseyepatch","eyepatch"],
  compass:["compass"]
});
/*
 * Correctif 2026-09-18 (Norman, en direct : "les images des items ne sont
 * toujours pas les bonnes... où va-t-il chercher les images ?") — cause
 * RÉELLE enfin confirmée via un listing R2 live (/api/idle/media/debug-list,
 * ajouté entre-temps par un autre process) : idle/items/ est 100% PLAT,
 * AUCUN sous-dossier par set n'a jamais existé (dossierSetItemR2_/
 * scoreDossierItemR2_ ci-dessous, tout l'édifice "trouver le dossier du
 * set", cherchaient donc toujours un dossier qui n'existe pas — 0 objet
 * listé, 404 systématique, quel que soit le set). Chaque fichier réel
 * suit `Item_<ID global>_<Vrai nom NGU>.<ext>` (ex. Item_0043_Crappy_Boots.
 * png) — le vrai nom NGU, jamais le nom générique posé côté SOREAL-IDLE
 * (idle-adventure-v47.js, fonction item() : name=`${set.name} ${slot}`,
 * ex. "Training Set boots", qui ne ressemble à aucun fichier réel).
 *
 * Sans set réellement séparé par dossier, la résolution devient : lister
 * TOUT idle/items/ à plat (objetsDossierItemR2_ ci-dessous, réutilisé tel
 * quel avec IDLE_ITEMS_R2_PREFIX comme unique préfixe) et chercher le
 * VRAI nom NGU de la pièce. Comme ce vrai nom n'existe nulle part côté
 * SOREAL-IDLE pour l'équipement (contrairement aux SPECIALS, dont
 * `name` EST déjà le vrai nom NGU — "Tuba of Time", "Cheese Grater"... —
 * ceux-là résolvent donc déjà correctement une fois le pool à plat),
 * cette table associe explicitement chaque (set, slot) du catalogue
 * d'équipement (idle-adventure-v47.js, IDLE_ADVENTURE_SETS) au vrai nom
 * NGU de la pièce, sourcé des commentaires d'audit wiki déjà présents
 * dans ce fichier (V143, blocs "Evilverse" 2026-09-18) et vérifié contre
 * le listing R2 réel. `sewers` n'a aucun commentaire source direct :
 * inféré du seul bloc R2 non réclamé par un autre set (Cloth Hat/Shirt/
 * Leggings/Boots + A Stick, Item_0062-0065/0075) — à corriger si jamais
 * démenti en jeu.
 */
const IDLE_ITEM_SLOT_R2_NAME=Object.freeze({
  training:{head:"Cloth Hat",chest:"Cloth Shirt",legs:"Cloth Leggings",boots:"Cloth Boots",weapon:"A Stick"},
  sewers:{head:"Crappy Helmet",chest:"Crappy Chestplate",legs:"Crappy Leggings",boots:"Crappy Boots",weapon:"Rusty Sword",ring:"Gross Ring",amulet:"Cracked Amulet"},
  forest:{head:"Forest Helmet",chest:"Forest Chestplate",legs:"Forest Leggings",boots:"Forest Boots",weapon:"Kokiri Blade",ring:"Mossy Ring",pendant:"Forest Pendant"},
  cave:{head:"Blue Cheese Helmet",chest:"Gouda Chestplate",legs:"Swiss Leggings",boots:"Limburger Boots",weapon:"Mole Hammer",ring:"Havarti Ring",amulet:"Cheddar Amulet",combat:"Combat Cheese"},
  hsb:{head:"Magitech Helmet",chest:"Magitech Chestplate",legs:"Magitech Leggings",boots:"Magitech Boots",weapon:"Magitech Blade",ring:"Magitech Ring",amulet:"Magitech Amulet"},
  grb:{head:"Chefs Hat",chest:"Chefs Apron",legs:"Regular Pants",boots:"Non Slip Shoes",weapon:"Bloody Cleaver",necklace:"Suspicious Sausage Necklace",meat:"Raw Slab of Meat"},
  clock:{head:"Clockwork Hat",chest:"Clockwork Chest",legs:"Clockwork Pants",boots:"Clockwork Boots",weapon:"A Comically Oversized Minute-Hand",alarm:"Alarm Clock",sands:"The Sands of Time"},
  "2d":{head:"Circle Helmet",chest:"Square Chestpiece",legs:"Rectangle Pants",boots:"Polygon Boots",weapon:"A Triangle",cube:"THE CUBE",amulet:"King Circles Amulet of Helping Random Stuff"},
  spoopy:{head:"Spoopy Helmet",chest:"Ghostly Chest",legs:"Pants of Horror",boots:"Spectral Boots",weapon:"Spooky Sword",ring:"Cursed Ring",amulet:"Amulet of Sunshine Sparkles and Gore"},
  jake:{head:"Office Hat",chest:"Office Shirt",legs:"Office Pants",boots:"Office Shoes",weapon:"The Pen-Is",tie:"A Regular Tie",paperweight:"Generic Paperweight"},
  gaudy:{head:"Gaudy Hat",chest:"Gaudy Shirt",legs:"Gaudy Pants",boots:"Gaudy Boots",weapon:"Paper Fan"},
  mega:{head:"Mega Helmet",chest:"Mega Chest",legs:"Mega Blue Jeans",boots:"Mega Boots",weapon:"Beam Laser Sword"},
  beardverse:{head:"Groucho Marx Disguise",chest:"Gossamer Chest",legs:"Braided Beard Legs",boots:"Fuzzy Orange Cheeto Slippers!",weapon:"Bearded Axe"},
  badly:{head:"Badly Drawn Smiley Face",chest:"Badly Drawn Chest",legs:"Badly Drawn Pants",boots:"Badly Drawn Foot",weapon:"Badly Drawn Gun"},
  stealth:{head:"Stealthy Hat",chest:"Stealthy Chest",legs:"No Pants",boots:"High Heeled Boots",weapon:"A Giant Bazooka"},
  choco:{head:"Chocolate Helmet",chest:"Chocolate Chest",legs:"Chocolate Pants",boots:"Chocolate Boots",weapon:"Chocolate Crowbar"},
  uug:{ringGreed:"Ring of Greed",ringMight:"Ring of Might",ringUtility:"Ring of Utility",ringEnergy:"Ring of Way Too Much Energy",ringMagic:"Ring of Way Too Much Magic"},
  wanderer:{head:"Wanderers Hat",chest:"Wanderers Chest",legs:"Wanderers Pants",boots:"Wanderers Boots"},
  rerednaw:{head:"taH srerednaW",chest:"tsehC srerednaW",legs:"stnaP srerednaW",boots:"stooB srerednaW"},
  slimy:{head:"Slimy Helmet",chest:"Slimy Chest",legs:"Slimy Pants",boots:"Slimy Boots",weapon:"The Fists of Flubber"},
  edgy:{head:"Edgy Helmet",chest:"Edgy Chest",legs:"Edgy Pants",boots:"BOTH Edgy Boots",weapon:"Edgy Jaw Axe",amulet:"A Cheap Plastic Amulet"},
  pinkprincess:{head:"Clown Hat",chest:"Fabulous Super Chest",legs:"A Crappy Tutu",boots:"Pretty Pink Slippers",weapon:"Giant Sticky Foot",amulet:"A Pretty Pink Bow"},
  meta:{head:"Numerical Head",chest:"Numerical Chest",legs:"Numerical Legs",boots:"Numerical Boots",weapon:"The Number 7",charmInfinity:"Infinity Charm",charm69:"69 Charm"},
  party:{head:"Party Hat",chest:"Pogmail Chest",legs:"Tear Away Pants",boots:"Pizza Boots",weapon:"The God of Thunders Hammer",cup:"Plastic Red Cup",whistle:"Party Whistle"},
  typo:{head:"Hamlet",chest:"Chess Plate",legs:"Logs",boots:"Booms",weapon:"Wee pin",asscessory:"The Ass-cessory",eyeElxu:"Eye of ELXU"},
  fad:{head:"Spinning Tophat",chest:"Demonic Flurbie Chestplate",legs:"AAA Battery Legs",boots:"Slinky Boots",weapon:"THE MALF SLAMMER",pokeymanCard:"Rare Foil Pokeyman Card",krazyBonez:"A handful of Krazy Bonez"},
  jrpg:{head:"Buster Sword Top",chest:"Buster Sword Upper",legs:"Buster Sword Lower",boots:"Buster Sword Bottom",weapon:"Gift Shop Buster Sword Replica",zipper:"A Gigantic Zipper",wig:"Anime Hero Wig"},
  rad:{head:"Cool Shades",chest:"Leather Jacket",legs:"Flamin Hot Shorts",boots:"A Skateboard",weapon:"Nunchuks",notDrugs:"Not Drugs",gloveOfPower:"The Glove of Power"},
  backtoschool:{head:"Dunce Cap",chest:"School Jersey",legs:"ULTRAWIDE Pants",boots:"Shoes With Wheels",weapon:"Floppy Elastic Ruler",theS:"THE S",walkman:"A Walkman"},
  western:{head:"A 10 Litre Hat",chest:"Asslest Vest",legs:"Assful Chaps",boots:"Extra Spiky Spurs",weapon:"The Six Shooter",corgi:"A Battle Corgi",bandana:"A Pink Bandana"},
  bread:{head:"Bread Bowl Helmet",chest:"Paper Thin Crepe Cape",legs:"Flour Sack Pants",boots:"Gingerbread Boots",weapon:"A Rolling Pin",baguette:"1 Day-Old Baguette",creamPie:"A Cream Pie",yeast:"A Spoonful of Yeast"},
  disco:{head:"Disco Ball Helmet",chest:"Disco Shirt",legs:"Bell Bottoms",boots:"Roller Skates",weapon:"A Rusty Old Sabre",vinylShard:"A Vinyl Record Shard",whitePowder:"A Bit of White Powder",rollingPaper:"Some Rolling Paper"},
  halloweenie:{head:"Neck Bolts",chest:"Skeleton Shirt",legs:"A Broomstick",boots:"Fuzzy Boots",weapon:"A Giant Scythe",apple:"An Ordinary Apple",toiletPaper:"A Roll of Toilet Paper",pandora:"Pandoras Box"},
  construction:{head:"A Hardhat",chest:"High Visibility Vest",legs:"Yet Another Generic Pair Of Jeans",boots:"Steel Toed Boots",weapon:"A Giant Wrecking Ball",hammer:"A Wooden Hammer",toolbox:"The Toolbox",levelLevel:"A Level Level"},
  duck:{head:"A Fake Duckbill",chest:"An Inflatable Ducky Innertube",legs:"Duck Duck Shorts",boots:"Duck Slippers",weapon:"The Zapper",shotgun:"A shotgun",ducktTape:"Some Duck-t Tape",duckCaller:"A Duck Caller"},
  dutch:{head:"A Dutch Hat",chest:"Windmill Shirt",legs:"Stroopwaffel Pants",boots:"Clogs",weapon:"Weaponized Hollandaise sauce",tulip:"Black Tulip",netherlands:"Pocket Netherlands",cheese:"Rest of the Combat Cheese"},
  pirate:{head:"Pirate Hat",chest:"Swashbuckler Chest",legs:"Piratey Pants",boots:"Piratey Peglegs",weapon:"The Flintlock",cutlass:"The Cutlass",eyepatch:"A Giants Eyepatch",compass:"A Compass!"}
});
/*
 * Correctif 2026-09-18 (trouvé en vérifiant en direct sur prod, avant
 * même que Norman ne le signale) : itemSet_ reçoit `slot` déjà passé en
 * minuscules (paramItemR2_(url,"slot",40).toLowerCase(), ligne ci-
 * dessous) — head/chest/legs/boots/weapon ne s'en apercevaient jamais
 * (déjà tout en minuscules), mais les 5 slots camelCase du set uug
 * (ringGreed/ringMight/ringUtility/ringEnergy/ringMagic, copiés tels
 * quels depuis IDLE_ADVENTURE_SETS.uug.slots) ne matchaient plus jamais
 * leur clé dans IDLE_ITEM_SLOT_R2_NAME.uug ("ringgreed" ≠ "ringGreed") —
 * 404 systématique pour les 5 anneaux UUG malgré une entrée correcte
 * dans la table. Comparaison insensible à la casse plutôt que de
 * renoncer au lowercase en amont (qui alimente aussi normaliserNomItemR2_
 * ailleurs, où la casse n'a jamais d'importance).
 */
/*
 * 2026-09-18 — Compatibilité avec les anciens snapshots IDLE qui ne
 * transportaient pas encore wikiItemId. Le moteur IDLE expose désormais
 * l'ID wiki canonique pour TOUT son catalogue ; cette petite table reste
 * seulement pour les six objets du correctif initial déjà déployé.
 *
 * Priorité réelle de itemSet_ : wikiItemId reçu du moteur > cette table
 * legacy par definitionId > résolution historique par nom/slot.
 */
const IDLE_ITEM_R2_ID_BY_DEFINITION=Object.freeze({
  "training:head":62,
  "training:chest":63,
  "training:legs":64,
  "training:boots":65,
  "training:weapon":75,
  tutorialCube:77
});
function idObjetItemR2_(object){
  const file=String(object&&object.key||"").split("/").pop();
  const m=file.match(/^Item_(\d+)_/i);
  return m?Number(m[1]):0;
}
function choisirObjetItemR2ParId_(objects,itemId,itemName="",slot="",setId=""){
  const target=Number(itemId)||0;
  if(!target||!Array.isArray(objects))return null;
  const candidates=objects.filter(object=>idObjetItemR2_(object)===target);
  if(!candidates.length)return null;
  if(candidates.length===1)return candidates[0];

  /*
   * Quelques IDs ont plusieurs variantes R2 (_Alt/_TierN/-0). L'ID reste
   * la clé primaire ; le nom ne sert qu'à départager les fichiers qui
   * partagent CET ID. À score égal, le nom de fichier le plus court est
   * le fichier canonique sans suffixe.
   */
  const ranked=candidates
    .map(object=>({
      object,
      ...scoreObjetItemR2_(object,itemName,slot,setId),
      stem:String(object&&object.key||"").split("/").pop().replace(/\.[^.]+$/,"")
    }))
    .sort((a,b)=>b.score-a.score||a.stem.length-b.stem.length||String(a.key).localeCompare(String(b.key)));
  return ranked[0]?.object||null;
}
/*
 * 2026-09-24 (Norman : le Cube evolue quand on le booste ; � avec la nouvelle image du R2 �) : si l'image du palier demande n'existe pas (dossier
 * R2 incomplet : paliers 4, 8, 9 et 10 absents le 2026-09-24), on sert l'image du palier disponible LE PLUS PROCHE EN DESSOUS au lieu d'un 404
 * (l'icone tombait sur l'emoji). Le jour ou le fichier du palier est ajoute, il est servi tel quel (aucun changement de code).
 */
export function choisirObjetItemR2ParIdEtTier_(objects,itemId,tier,itemName="",slot="",setId=""){
  const demande=Math.max(0,Math.floor(Number(tier)||0));
  for(let niveau=demande;niveau>=0;niveau--){
    const trouve=choisirObjetItemR2ParIdEtTierExact_(objects,itemId,niveau,itemName,slot,setId);
    if(trouve)return trouve;
  }
  return null;
}
function choisirObjetItemR2ParIdEtTierExact_(objects,itemId,tier,itemName="",slot="",setId=""){
  const target=Number(itemId)||0;
  const niveau=Math.max(0,Math.floor(Number(tier)||0));
  if(!target||!Array.isArray(objects))return null;

  const exactName=("Item_"+String(target).padStart(4,"0")+"_THE_CUBE_Tier"+niveau+".png").toLowerCase();
  const exact=objects.find(object=>{
    const file=String(object&&object.key||"").split("/").pop().toLowerCase();
    return file===exactName;
  });
  if(exact)return exact;

  const suffix=("tier"+niveau).toLowerCase();
  const tierCandidates=objects.filter(object=>{
    if(idObjetItemR2_(object)!==target)return false;
    const stem=String(object&&object.key||"")
      .split("/")
      .pop()
      .replace(/\.[^.]+$/,"");
    return normaliserNomItemR2_(stem).endsWith(suffix);
  });

  return tierCandidates.length
    ?choisirObjetItemR2ParId_(tierCandidates,target,itemName,slot,setId)
    :null;
}


function itemR2NameOverride_(setId,slot){
  const bySet=IDLE_ITEM_SLOT_R2_NAME[setId];
  if(!bySet)return "";
  const slotBas=String(slot||"").toLowerCase();
  for(const cle of Object.keys(bySet)){
    if(cle.toLowerCase()===slotBas)return bySet[cle];
  }
  return "";
}

const idleItemObjectsCache=new Map();

function nomZoneAdventureR2(value){
  const name=String(value||"").trim();
  if(!name||name.length>140)return "";
  if(name.includes("/")||name.includes("\\")||name.includes("\0")||name.includes(".."))return "";
  return name;
}
function typeMediaAdventureR2(key){
  const ext=String(key||"").split(".").pop().toLowerCase();
  return {webp:"image/webp",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",avif:"image/avif"}[ext]||"application/octet-stream";
}
function mediaHeaders_(source,ttl){
  const h=new Headers(source||{});
  h.delete("set-cookie");
  /* Pas de stale-while-revalidate : une image remplacée dans R2 sous le même nom devait rester périmée jusqu'à 24 h de plus chez certains joueurs (Norman, 2026-10-02). */
  h.set("cache-control","public, max-age="+String(ttl)+", must-revalidate");
  h.set("x-content-type-options","nosniff");
  return h;
}
function normaliserNomItemR2_(value){
  let s=String(value||"").trim();
  try{s=s.normalize("NFD").replace(/[\u0300-\u036f]/g,"");}catch(_){}
  return s.toLowerCase().replace(/[^a-z0-9]+/g,"");
}
function paramItemR2_(url,name,max){
  const value=String(url.searchParams.get(name)||"").trim();
  if(!value||value.length>max||value.includes("\0")||value.includes(".."))return "";
  return value;
}
async function objetsDossierItemR2_(env,prefix){
  const now=Date.now();
  const cached=idleItemObjectsCache.get(prefix);
  if(cached&&now-cached.at<300000)return cached.value;

  let objects=[];
  let cursor=undefined;
  do{
    const opts={prefix,limit:1000};
    if(cursor)opts.cursor=cursor;
    const listed=await env.SOREAL_R2.list(opts);
    if(listed&&Array.isArray(listed.objects))objects=objects.concat(listed.objects);
    cursor=listed&&listed.truncated&&listed.cursor?listed.cursor:undefined;
  }while(cursor&&objects.length<5000);

  objects=objects.filter(object=>{
    const key=String(object&&object.key||"");
    const ext=key.split(".").pop().toLowerCase();
    return IDLE_ITEMS_R2_EXTENSIONS.includes(ext);
  });

  idleItemObjectsCache.set(prefix,{at:now,value:objects});
  return objects;
}
/*
 * Correctif 2026-09-18 : les vrais fichiers R2 sont nommés
 * `Item_<ID global>_<Vrai nom>.<ext>` (ex. Item_0043_Crappy_Boots.png) —
 * l'ID numérique (jamais présent côté SOREAL-IDLE) empêchait toute
 * correspondance EXACTE avec le vrai nom seul (base restait
 * "item0043crappyboots" ≠ "crappyboots"), le repli sur `includes()`
 * absorbant l'écart. Le retirer avant de normaliser rend l'égalité
 * stricte enfin atteignable (bonus de score le plus élevé), ce qui
 * départage automatiquement le fichier de base d'une variante suffixée
 * (_Alt/_lvl1/_lvl100/_TierN, aussi présentes sur R2 pour certains
 * objets) sans logique dédiée : seul le nom EXACT obtient 1200, une
 * variante suffixée ne peut jamais dépasser 900 (includes()).
 */
function scoreObjetItemR2_(object,itemName,slot,setId){
  const key=String(object&&object.key||"");
  const file=key.split("/").pop().replace(/\.[^.]+$/,"").replace(/^Item_\d+_/i,"");
  const base=normaliserNomItemR2_(file);
  const nom=normaliserNomItemR2_(itemName);
  const setNom=normaliserNomItemR2_(IDLE_ITEM_SET_NAMES[setId]||setId);
  const slotCle=normaliserNomItemR2_(slot);
  const aliases=(IDLE_ITEM_SLOT_ALIASES[slot]||[]).map(normaliserNomItemR2_);

  let score=0;
  let specific=0;
  if(nom&&base===nom){score+=1200;specific+=1200;}
  else if(nom&&base.includes(nom)){score+=900;specific+=900;}

  const nomSansSet=setNom&&nom.startsWith(setNom)?nom.slice(setNom.length):nom;
  if(nomSansSet&&base.includes(nomSansSet)){score+=500;specific+=500;}

  if(slotCle&&base.includes(slotCle)){score+=400;specific+=400;}
  for(const alias of aliases){
    if(alias&&base.includes(alias)){score+=300;specific+=300;break;}
  }
  if(setNom&&base.includes(setNom))score+=80;

  const ext=key.split(".").pop().toLowerCase();
  if(ext==="webp")score+=25;
  else if(ext==="avif")score+=20;
  else if(ext==="png")score+=15;

  return {score,specific,key};
}
function choisirObjetItemR2_(objects,itemName,slot,setId){
  if(!Array.isArray(objects)||!objects.length)return null;
  if(objects.length===1)return objects[0];

  const ranked=objects
    .map(object=>({object,...scoreObjetItemR2_(object,itemName,slot,setId)}))
    .sort((a,b)=>b.score-a.score||String(a.key).localeCompare(String(b.key)));

  if(!ranked[0]||ranked[0].specific<=0)return null;
  return ranked[0].object;
}
/*
 * Correctif 2026-09-17 (Norman : "les nouveaux boosts Power s'affichent
 * correctement après remplacement d'images sur R2, mais les deux autres
 * familles de boosts utilisent encore les anciennes images") — vérifié en
 * direct en production : la résolution serveur (itemSet_/boostImage_) est
 * déjà 100% correcte pour les 3 familles de boosts à tous les paliers
 * (chaque appel resolvait déjà le bon fichier R2 exact via l'en-tête
 * x-soreal-idle-r2-key). Le vrai problème est un cache HTTP trop long :
 * cette fonction, PARTAGÉE par itemSet_ (équipement) ET boostImage_
 * (boosts), servait un cache-control de 24h + 24h stale-while-revalidate
 * sur une URL qui ne change JAMAIS quand Norman remplace le contenu d'un
 * fichier R2 sous le même nom — jusqu'à 48h de latence possible avant
 * qu'un navigateur ne revalide. Les endpoints jumeaux (adventureMob_,
 * adventureZone_, ~L355/L441) utilisent déjà un TTL de 300s, aligné sur le
 * cache mémoire de la liste R2 (idleItemObjectsCache, 300000ms) : "Power"
 * semblait fonctionner uniquement parce que ses images avaient été
 * remplacées plus tôt (le cache avait eu le temps d'expirer tout seul),
 * pas parce qu'un chemin de code différent le traitait. Alignement sur le
 * même TTL de 300s que ses endpoints jumeaux, jamais une nouvelle logique.
 */
async function reponseObjetR2_(request,env,object){
  if(!object||!object.key)return new Response("Image d'objet introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
  const full=await env.SOREAL_R2.get(object.key);
  if(!full)return new Response("Image d'objet introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
  const headers=new Headers();
  if(typeof full.writeHttpMetadata==="function")full.writeHttpMetadata(headers);
  if(!headers.has("content-type"))headers.set("content-type",typeMediaAdventureR2(object.key));
  if(full.httpEtag)headers.set("etag",full.httpEtag);
  headers.set("x-soreal-idle-r2-key",String(object.key));
  return new Response(request.method==="HEAD"?null:full.body,{
    status:200,
    headers:mediaHeaders_(headers,300)
  });
}

/*
 * Norman (2026-09-17) : "Voilà ils y sont dans boss" (301 images de boss
 * remplacées sur R2). Bug réel trouvé en testant en direct : les boss
 * 1 à ~50 renvoyaient 404 alors que 100+ fonctionnaient. Cause confirmée
 * : ce listing s'arrêtait dès 200 clés accumulées (objects.length<200),
 * une limite pensée pour les dossiers Adventure/joueur (quelques
 * fichiers chacun) — jamais mise à jour quand le dossier boss est passé
 * à ~300 fichiers. R2 trie les clés par ordre d'octets, où "_" (0x5F)
 * est plus grand que les chiffres (0x30-0x39) : "Boss_1_" trie donc
 * APRÈS tous ses préfixes "Boss_1X_"/"Boss_1XX_", et pareil pour "2",
 * "5", "20"... — la coupure à 200 tombait donc en plein milieu de la
 * vraie plage numérique, coupant exactement les boss actuellement
 * jouables (1-50) plutôt que les plus hauts ID. Relevé à 2000 (même
 * borne que clesAdventureR2_ plus bas), largement suffisant pour 301
 * boss + marge de croissance.
 */
let idleMobObjectsCache=new Map();
async function objetsDossierMobR2_(env,prefix){
  const now=Date.now();
  const cached=idleMobObjectsCache.get(prefix);
  if(cached&&now-cached.at<300000)return cached.value;

  let objects=[],cursor=undefined;
  do{
    const opts={prefix,limit:1000};
    if(cursor)opts.cursor=cursor;
    const listed=await env.SOREAL_R2.list(opts);
    if(listed&&Array.isArray(listed.objects))objects=objects.concat(listed.objects.map(o=>o.key));
    cursor=listed&&listed.truncated&&listed.cursor?listed.cursor:undefined;
  }while(cursor&&objects.length<2000);

  objects=objects.filter(key=>{
    const ext=String(key).split(".").pop().toLowerCase();
    return IDLE_ADVENTURE_R2_EXTENSIONS.includes(ext);
  });

  idleMobObjectsCache.set(prefix,{at:now,value:objects});
  return objects;
}
/*
 * Norman (2026-09-16) : "j'ai plusieurs images qui sont utilisée pour le
 * même mob. Ce qui fait que dans collection, je n'ai jamais tous les
 * mobs. Il remplace juste par la nouvelle image. Chacune des image doit
 * être reliée à un ennemi."
 *
 * Deux bugs confirmés en inspectant les vraies clés R2 en direct
 * (/api/idle/media/mob?zone=X&boss=0&seed=N, en-tête x-soreal-idle-r2-key) :
 *
 * 1. La regex de détection boss (`/_boss\.[a-z0-9]+$/i`, un SUFFIXE)
 *    n'a jamais matché aucun vrai fichier — tous les vrais fichiers boss
 *    sont nommés `<zone>_boss_<description>.webp` (boss en INFIXE, avant
 *    une description). bossKeys était donc toujours vide : une demande
 *    "boss=1" retombait silencieusement sur une image normale au hasard.
 *
 * 2. `seed` était haché (seed*31+charCode) puis réduit modulo la taille
 *    du pool — un simple numéro de graine différent (ex. index 0 vs 1)
 *    pouvait retomber sur LA MÊME image après hachage+modulo sur un
 *    petit pool (3 à 8 images), ce qui empêchait de facto d'assigner une
 *    image stable et DISTINCTE à chaque mob individuellement suivi
 *    (voir startZoneFight/construireBestiaireSorealIdle_ côté moteur,
 *    qui suivent désormais chaque image par un vrai INDEX de catalogue,
 *    pas une graine dérivée des rencontres cumulées de toute la zone).
 *
 * Les pools sont désormais triés (ordre stable, indépendant de l'ordre
 * de retour de R2.list()) et indexés directement — index%pool.length,
 * jamais un hachage qui pourrait faire collisionner deux mobs distincts
 * sur la même image.
 *
 * Correctif 2026-09-16 (Norman, Tutorial : "il manque l'épouvantail et
 * qu'on voit 2 fois l'image du boss") : `tutorial_cardboard_foreman_boss.webp`
 * a "boss" en SUFFIXE (juste avant l'extension), pas en infixe — la regex
 * `/_boss_/i` (qui exige un "_" des DEUX côtés) ne le reconnaissait donc
 * jamais comme fichier boss. Ce fichier tombait dans normalKeys, décalant
 * tout le pool trié : l'index 0 (prévu pour un mob normal) retombait sur
 * l'image du boss (déjà servie par le repli sans bossKeys), et le vrai
 * dernier mob normal (scarecrow) n'était plus jamais atteint par aucun
 * index de catalogue. "boss" peut donc être un mot entier délimité par
 * "_"/début/fin-de-nom-avant-extension, en INFIXE OU EN SUFFIXE.
 */
/*
 * Correctif 2026-09-17 (Norman a réorganisé idle/aventure/ avec les vrais
 * noms/numéros NGU) : les nouveaux fichiers "Adv_<id>_<nom réel>.ext" ne
 * portent plus aucun marqueur "boss" dans leur nom (contrairement à
 * l'ancienne convention <zone>_boss_<description>). Vérifié en direct
 * (listing R2) : dans chaque dossier de zone, le fichier au plus GRAND id
 * global correspond systématiquement au seuil de déblocage de la zone
 * suivante (IDLE_ADVENTURE_ZONES[].boss côté SOREAL-IDLE, ex. Tutorial
 * s'arrête à Adv_004 = seuil 4, Sewers à Adv_007 = seuil 7, Cave à
 * Adv_037 = seuil 37) -- donc traité comme "le" boss de la zone pour ce
 * repère visuel. Approximation assumée pour les zones à plusieurs boss
 * bestiaire (ex. Forêt : Rat of Unusual Size n'est pas le plus haut id) :
 * ce module reste volontairement une couche cosmétique découplée du
 * moteur de jeu réel (cf. commentaire idle-adventure-v47.js), donc une
 * créature réelle de la même zone au lieu de LA créature exacte tirée
 * reste largement acceptable ici. L'ancien marqueur "_boss_"/"_boss."
 * reste essayé en repli pour ne jamais casser un dossier qui ne serait
 * pas encore migré vers la nouvelle convention.
 */
/*
 * 2026-09-24 (Norman : � je veux les vrais noms ; je changerai les images �) : les fichiers R2 portent DEJA les vrais noms NGU
 * (Adv_<id>_<nom>.png), mais l'index du mob dans le bestiaire ne correspond pas toujours a l'index du fichier dans le dossier trie (les boss autres que
 * le plus grand id, les fichiers absents ou en trop decalent le pool : � Fairy � affichait l'image de � Rat of Unusual Size �). Quand le client donne
 * le NOM du mob (?name=), l'image est choisie par ce nom (seul cas d'egalite exacte apres normalisation) ; sans nom, ou sans fichier du meme nom,
 * on retombe sur l'ancien choix par index.
 */
function slugMobR2_(valeur){
  return String(valeur||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"");
}
function slugFichierMobR2_(cle){
  const fichier=String(cle).split("/").pop().replace(/\.[a-z0-9]+$/i,"").replace(/^Adv_\d+_/i,"");
  return slugMobR2_(fichier);
}
export function choisirCleMobR2ParNom_(keys,nomValue){
  const voulu=slugMobR2_(nomValue);
  if(!voulu)return "";
  return keys.slice().sort().find(k=>slugFichierMobR2_(k)===voulu)||"";
}
/*
 * Nom français -> nom d'origine (Norman, 2026-10-05 : « dans le ciel, certains noms ne correspondent pas aux images : le boss me met bernaches du canada alors que c'est le gros poussin jaune »). La réponse du jeu est traduite
 * en français (idle-traductions-v1.js), donc le client demande l'image avec le nom FRANÇAIS du mob ; les fichiers R2 portent le nom d'origine : sans cette correspondance, aucun fichier ne portait ce nom et l'image retombait
 * sur le choix par index (le boss de la zone = le plus grand identifiant = « A Bird Person »).
 */
const NOM_MOB_FR_VERS_EN_V1=(function(){
  const m=new Map();
  for(const [en,fr] of Object.entries(ENNEMIS_FR_V1)){
    if(typeof fr==="string"&&fr&&!m.has(slugMobR2_(fr)))m.set(slugMobR2_(fr),en);
  }
  return m;
})();
export function nomMobOrigineV1_(nomValue){
  const voulu=slugMobR2_(nomValue);
  return voulu&&NOM_MOB_FR_VERS_EN_V1.has(voulu)?NOM_MOB_FR_VERS_EN_V1.get(voulu):String(nomValue||"");
}
export function choisirCleMobR2_(keys,boss,indexValue,nomValue){
  const parNom=choisirCleMobR2ParNom_(keys,nomValue)||choisirCleMobR2ParNom_(keys,nomMobOrigineV1_(nomValue));
  if(parNom)return parNom;
  return choisirCleMobR2Index_(keys,boss,indexValue);
}
/*
 * Images de boss = images des mobs d'Aventure (Norman, 2026-10-21 : « les images de boss pourraient servir aux mobs d'aventure : ce sont exactement les mêmes et pourtant les images sont en double sur le R2 »). Les fichiers portent le même nom
 * (idle/bosses/Boss_<numéro>_<Nom>.png et idle/aventure/<zone>/Adv_<numéro>_<Nom>.png, même numéro) : un mob demandé par son nom prend l'image du boss de même nom ; les images d'idle/aventure/ ne servent plus qu'aux mobs sans boss
 * du même nom, et peuvent être supprimées du R2 une fois que plus rien ne les réclame.
 */
function slugFichierBossR2_(cle){
  const fichier=String(cle).split("/").pop().replace(/\.[a-z0-9]+$/i,"").replace(/^Boss_\d+_/i,"");
  return slugMobR2_(fichier);
}
/* Format prefere quand une meme image de boss existe en plusieurs formats (Norman, 2026-11-03 : Boss_049_Hooloovoo.png remplace par .webp ; sur l'exe l'ancien .png reste dans le dossier de l'appareil a cote du nouveau .webp et l'ordre alphabetique choisissait le .png) : webp > avif > png > jpg > jpeg, puis ordre alphabetique. */
const IDLE_BOSS_FORMATS_PRIORITE=Object.freeze(["webp","avif","png","jpg","jpeg"]);
function rangFormatImageR2_(cle){
  const i=IDLE_BOSS_FORMATS_PRIORITE.indexOf(String(cle).split(".").pop().toLowerCase());
  return i<0?IDLE_BOSS_FORMATS_PRIORITE.length:i;
}
function meilleureCleParFormatR2_(cles){
  return cles.slice().sort((x,y)=>(rangFormatImageR2_(x)-rangFormatImageR2_(y))||(x<y?-1:x>y?1:0))[0]||"";
}
export function choisirCleBossR2ParNom_(keys,nomValue){
  const voulus=[slugMobR2_(nomValue),slugMobR2_(nomMobOrigineV1_(nomValue))].filter(Boolean);
  if(!voulus.length)return "";
  for(const v of voulus){
    const trouve=meilleureCleParFormatR2_(keys.filter(k=>slugFichierBossR2_(k)===v));
    if(trouve)return trouve;
  }
  return "";
}
function choisirCleMobR2Index_(keys,boss,indexValue){
  const idsParCle=new Map();
  for(const k of keys){
    const file=String(k).split("/").pop();
    const m=file.match(/^Adv_(\d+)_/i);
    if(m)idsParCle.set(k,Number(m[1]));
  }
  let bossKeys,normalKeys;
  if(idsParCle.size===keys.length&&idsParCle.size>0){
    const maxId=Math.max(...idsParCle.values());
    bossKeys=keys.filter(k=>idsParCle.get(k)===maxId).sort();
    normalKeys=keys.filter(k=>idsParCle.get(k)!==maxId).sort();
  }else{
    bossKeys=keys.filter(k=>/(^|_)boss(_|\.[a-z0-9]+$)/i.test(k)).sort();
    normalKeys=keys.filter(k=>!/(^|_)boss(_|\.[a-z0-9]+$)/i.test(k)).sort();
  }
  const pool=
    boss&&bossKeys.length
      ?bossKeys
      :(normalKeys.length?normalKeys:keys.slice().sort());
  if(!pool.length)return "";

  const rawIndex=Math.trunc(Number(indexValue))||0;
  const index=((rawIndex%pool.length)+pool.length)%pool.length;
  return pool[index];
}
let idleAmbiantObjectsCache=null;
async function objetsAmbianceR2_(env){
  const now=Date.now();
  if(idleAmbiantObjectsCache&&now-idleAmbiantObjectsCache.at<300000)return idleAmbiantObjectsCache.value;

  let objects=[],cursor=undefined;
  do{
    const opts={prefix:IDLE_AMBIANT_R2_PREFIX,limit:1000};
    if(cursor)opts.cursor=cursor;
    const listed=await env.SOREAL_R2.list(opts);
    if(listed&&Array.isArray(listed.objects))objects=objects.concat(listed.objects.map(o=>o.key));
    cursor=listed&&listed.truncated&&listed.cursor?listed.cursor:undefined;
  }while(cursor&&objects.length<2000);

  objects=objects.filter(key=>{
    const ext=String(key).split(".").pop().toLowerCase();
    /* La musique du Shop (Norman, 2026-10-03) vit dans le même dossier mais ne joue QUE dans le Shop : jamais tirée au hasard comme son d'ambiance d'Aventure. */
    if(String(key).toLowerCase()===IDLE_SHOP_MUSIQUE_R2_CLE_V1.toLowerCase())return false;
    if(String(key).toLowerCase()===IDLE_BLOOD_MUSIQUE_R2_CLE_V1.toLowerCase())return false;
    /* Le chant du coq (porte d'Yggdrasil, une fois par renaissance) vit dans le même dossier : jamais tiré au hasard comme son d'ambiance. */
    if(String(key).toLowerCase()===IDLE_COQ_R2_CLE_V1.toLowerCase())return false;
    if(String(key).toLowerCase()===IDLE_DING_R2_CLE_V1.toLowerCase())return false;
    return IDLE_AMBIANT_R2_EXTENSIONS.includes(ext);
  }).sort();

  idleAmbiantObjectsCache={at:now,value:objects};
  return objects;
}
function typeMediaAmbianceR2_(key){
  const ext=String(key||"").split(".").pop().toLowerCase();
  return {mp3:"audio/mpeg",ogg:"audio/ogg",m4a:"audio/mp4",wav:"audio/wav",opus:"audio/opus",aac:"audio/aac"}[ext]||"application/octet-stream";
}
/* Liste des sons d'ambiance disponibles (clés R2) : le client tire dedans au hasard, jamais un fichier codé en dur. */
async function ambianceListe_(request,env){
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.list!=="function"){
    return Response.json({ok:false,cles:[]},{status:503,headers:{"cache-control":"no-store"}});
  }
  const cles=await objetsAmbianceR2_(env);
  return Response.json({ok:true,cles},{headers:mediaHeaders_({},300)});
}
/* Un fichier d'ambiance donné : la clé doit être sous IDLE_AMBIANT_R2_PREFIX (jamais un accès R2 arbitraire via ce paramètre). */
async function ambianceFichier_(request,env,url){
  const cle=String(url.searchParams.get("key")||"").trim();
  if(!cle.startsWith(IDLE_AMBIANT_R2_PREFIX)||cle.includes("..")){
    return new Response("Clé invalide",{status:400,headers:{"cache-control":"no-store"}});
  }
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.get!=="function"){
    return new Response("Média d'ambiance indisponible",{status:503,headers:{"cache-control":"no-store"}});
  }
  const object=await env.SOREAL_R2.get(cle);
  if(!object)return new Response("Son d'ambiance introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
  const headers=new Headers();
  if(typeof object.writeHttpMetadata==="function")object.writeHttpMetadata(headers);
  if(!headers.has("content-type"))headers.set("content-type",typeMediaAmbianceR2_(cle));
  headers.set("x-soreal-idle-r2-key",String(cle));
  return new Response(request.method==="HEAD"?null:object.body,{status:200,headers:mediaHeaders_(headers,3600)});
}
/*
 * Detection automatique du dossier d'une zone (Norman, 2026-10-14) : les zones apres Chocolate World ne sont pas dans IDLE_ADVENTURE_MOB_FOLDERS, mais leurs images peuvent deja etre dans R2 sous
 * idle/aventure/<dossier>/. Le serveur liste les dossiers de idle/aventure/ (mis en cache 5 minutes) et prend celui dont le nom correspond a l'identifiant de la zone : meme texte sans majuscules,
 * accents ni separateurs et sans "the" devant (Nether_Regions <-> netherregions, The_Rad-Lands <-> radlands), ou contenant cet identifiant (Pretty_Pink_Princess_Land <-> pinkprincess), ou un
 * alias (That_70s_Zone <-> seventies), ou a une lettre pres (Aethereal_Sea <-> aethereansea). Une zone deja dans la table garde TOUJOURS son dossier de la table.
 */
const IDLE_ZONE_ALIAS_DOSSIER_V1=Object.freeze({seventies:["70s"],aethereansea:["aetherealsea","aethereal"]});
function normDossierZone_(v){return String(v||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"").replace(/^the/,"")}
function distanceTexte_(a,b){
  if(Math.abs(a.length-b.length)>1)return 2;
  const m=[];for(let x=0;x<=a.length;x++){m[x]=[x];}for(let y=0;y<=b.length;y++)m[0][y]=y;
  for(let x=1;x<=a.length;x++)for(let y=1;y<=b.length;y++)m[x][y]=Math.min(m[x-1][y]+1,m[x][y-1]+1,m[x-1][y-1]+(a[x-1]===b[y-1]?0:1));
  return m[a.length][b.length];
}
export function choisirDossierZoneR2_(dossiers,zone){
  const id=normDossierZone_(zone);
  if(!id||id==="safe")return "";
  const candidats=(Array.isArray(dossiers)?dossiers:[]).map(d=>String(d||"").replace(/\/+$/,"")).filter(Boolean).map(d=>({nom:d,norm:normDossierZone_(d)}));
  const alias=(IDLE_ZONE_ALIAS_DOSSIER_V1[String(zone||"").toLowerCase()]||[]).map(normDossierZone_);
  const parRang=[
    c=>c.norm===id,
    c=>alias.some(a=>c.norm===a||c.norm.startsWith(a)),
    c=>c.norm.includes(id),
    c=>alias.some(a=>c.norm.includes(a)),
    c=>distanceTexte_(c.norm,id)<=1
  ];
  for(const test of parRang){
    const trouves=candidats.filter(test).sort((a,b)=>a.nom.length-b.nom.length||a.nom.localeCompare(b.nom));
    if(trouves.length)return trouves[0].nom;
  }
  return "";
}
let idleDossiersZonesCacheV1=null;
async function dossiersAventureR2_(env){
  const now=Date.now();
  if(idleDossiersZonesCacheV1&&now-idleDossiersZonesCacheV1.at<300000)return idleDossiersZonesCacheV1.value;
  let dossiers=[],cursor=undefined;
  do{
    const opts={prefix:IDLE_ADVENTURE_MOBS_R2_PREFIX,delimiter:"/",limit:1000};
    if(cursor)opts.cursor=cursor;
    const listed=await env.SOREAL_R2.list(opts);
    if(listed&&Array.isArray(listed.delimitedPrefixes))dossiers=dossiers.concat(listed.delimitedPrefixes.map(x=>String(x).slice(IDLE_ADVENTURE_MOBS_R2_PREFIX.length).replace(/\/+$/,"")));
    cursor=listed&&listed.truncated&&listed.cursor?listed.cursor:undefined;
  }while(cursor&&dossiers.length<500);
  idleDossiersZonesCacheV1={at:now,value:dossiers};
  return dossiers;
}
async function dossierZoneAventureR2_(env,zone){
  const fixe=IDLE_ADVENTURE_MOB_FOLDERS[zone];
  if(fixe)return fixe;
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.list!=="function")return "";
  return choisirDossierZoneR2_(await dossiersAventureR2_(env),zone);
}
/*
 * Nom d'ORIGINE du monstre tir� (Norman, 2026-11-09 : � 743 poulets furieux et Un slime m�tallique n'apparaissent plus en Aventure, ils sont pourtant partout ailleurs ; avant ils apparaissaient �). Depuis le 2026-11-07 le nom d'un ennemi d'Aventure porte le nouveau nom
 * d'un boss RENOMM� par l'administrateur (� Un slime m�tallique �) : le client le renvoie dans ?name=, mais ce nom ne figure dans aucune table (mobs.json), donc aucune image de boss ne portait ce nom et le serveur retombait sur le choix par index, qui ne trouve rien
 * (R2 idle/aventure/ n'a plus ces images : elles sont celles des boss). Or le NUM�RO du monstre (?seed=) est son rang dans le bestiaire de la zone (monsterIndex, idle-adventure-combat.js) : le nom d'origine s'en d�duit sans d�pendre d'aucune traduction ni d'aucun renommage.
 */
export function nomOrigineMobV1_(zone,boss,seed){
  const def=IDLE_ADVENTURE_MOB_BESTIARY_V1[String(zone||"")];
  const n=Number(seed);
  if(!def||!Number.isFinite(n)||n<0)return "";
  const pool=boss?def.boss:def.normal;
  if(!pool||!pool.length)return "";
  const e=pool[Math.floor(n)%pool.length];
  return e&&typeof e==="object"?String(e.name||""):String(e||"");
}
async function adventureMob_(request,env,url){
  const zone=String(url.searchParams.get("zone")||"").trim().toLowerCase();
  const folder=await dossierZoneAventureR2_(env,zone);
  if(!folder)return new Response("Zone Adventure invalide",{status:400,headers:{"cache-control":"no-store"}});
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.list!=="function"||typeof env.SOREAL_R2.get!=="function"){
    return new Response("Média de monstre indisponible",{status:503,headers:{"cache-control":"no-store"}});
  }

  const nomDemande=url.searchParams.get("name");
  /* 1. L'image du BOSS de même nom (les mêmes images ne sont plus gardées en double). */
  const nomOrigine=nomOrigineMobV1_(zone,url.searchParams.get("boss")==="1",url.searchParams.get("seed"));
  let key=nomDemande?choisirCleBossR2ParNom_(await objetsBossR2_(env),nomDemande):"";
  /* nom demand� introuvable (boss RENOMM�) : le nom d'origine, d�duit du num�ro, retrouve l'image ; un nom qui trouve d�j� une image garde la priorit� (comportement d'avant, jamais chang�) */
  if(!key&&nomOrigine)key=choisirCleBossR2ParNom_(await objetsBossR2_(env),nomOrigine);
  if(!key){
    const keys=(await objetsDossierMobR2_(env,IDLE_ADVENTURE_MOBS_R2_PREFIX+folder+"/"))
      .filter(k=>!/_safe_zone\.[a-z0-9]+$/i.test(String(k)));
    key=choisirCleMobR2_(
      keys,
      url.searchParams.get("boss")==="1",
      url.searchParams.get("seed"),
      nomDemande
    );
    /* 2. Mob choisi par index : s'il existe un boss de même numéro, c'est son image. */
    const num=key&&String(key).split("/").pop().match(/^Adv_(\d+)_/i);
    if(num){
      const cleBoss=choisirCleBossR2_(await objetsBossR2_(env),num[1]);
      if(cleBoss)key=cleBoss;
    }
  }
  if(!key)return new Response("Image de monstre introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});

  /*
   * Thème Magic (Norman, 2026-10-30 : « le pack Magic n'agit pas sur le mode Aventure : les ennemis sont encore ceux de base ; il suffit de linker les images d'Aventure sur les boss correspondants ») : un ennemi d'Aventure EST le boss de même nom (étape 1 ci-dessus) ;
   * avec « &theme=magic », sa réponse renvoie vers l'image Magic de ce boss (fichiers statiques /magic/boss/<numéro>.webp). Sans image Magic pour ce boss (289 et 296), l'image de base est servie comme avant.
   */
  if(url.searchParams.get("theme")==="magic"){
    const numeroBoss=Number((String(key).split("/").pop().match(/^Boss_(\d+)_/i)||[])[1]);
    if(numeroBoss>=1&&numeroBoss<=301&&numeroBoss!==289&&numeroBoss!==296){
      return new Response(null,{status:302,headers:{location:"/magic/boss/"+numeroBoss+".webp","cache-control":"public, max-age=300","x-soreal-idle-r2-key":key}});
    }
  }

  const object=await env.SOREAL_R2.get(key);
  if(!object)return new Response("Image de monstre introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
  const headers=new Headers();
  if(typeof object.writeHttpMetadata==="function")object.writeHttpMetadata(headers);
  if(!headers.has("content-type"))headers.set("content-type",typeMediaAdventureR2(key));
  if(object.httpEtag)headers.set("etag",object.httpEtag);
  headers.set("x-soreal-idle-r2-key",key);
  return new Response(request.method==="HEAD"?null:object.body,{
    status:200,
    headers:mediaHeaders_(headers,300)
  });
}
/* Safe zones par difficulté (Norman, 2026-10-27) : Evil = 3D de film d'animation, Sadistic = photos. Dossiers voisins, un fichier <zone>.webp par zone ; absent = image normale. */
const IDLE_SAFE_ZONES_EVIL_R2_PREFIX="idle/safe-zones-evil/";
const IDLE_SAFE_ZONES_SADISTIC_R2_PREFIX="idle/safe-zones-sadistic/";
function prefixesSafeZoneParDifficulte_(url){
  const d=String(url.searchParams.get("difficulty")||"").trim().toLowerCase();
  const out=[];
  if(d==="extreme"||d==="sadistic")out.push(IDLE_SAFE_ZONES_SADISTIC_R2_PREFIX);
  if(d==="difficile"||d==="evil"||d==="extreme"||d==="sadistic")out.push(IDLE_SAFE_ZONES_EVIL_R2_PREFIX);
  return out;
}
async function adventureSafeZone_(request,env,url){
  const zone=String(url.searchParams.get("zone")||"tutorial").trim().toLowerCase();
  if(/^[a-z0-9]{1,24}$/.test(zone)&&env.SOREAL_R2&&typeof env.SOREAL_R2.get==="function"){
    for(const prefix of prefixesSafeZoneParDifficulte_(url)){
      const key=prefix+zone+".webp";
      if(await env.SOREAL_R2.get(key))return reponseObjetR2_(request,env,{key});
    }
  }
  const folder=await dossierZoneAventureR2_(env,zone);
  if(!folder)return new Response("Zone Adventure invalide",{status:400,headers:{"cache-control":"no-store"}});
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.get!=="function"){
    return new Response("Média Safe Zone indisponible",{status:503,headers:{"cache-control":"no-store"}});
  }

  const files=safeZoneFileNames_(zone);
  const prefixes=[
    IDLE_ADVENTURE_R2_PREFIX,
    IDLE_ADVENTURE_MOBS_R2_PREFIX,
    IDLE_ADVENTURE_MOBS_R2_PREFIX+folder+"/",
    "idle/"
  ];

  for(const prefix of prefixes){
    for(const file of files){
      const key=prefix+file;
      const object=await env.SOREAL_R2.get(key);
      if(object){
        return reponseObjetR2_(request,env,{key});
      }
    }
  }

  return new Response("Image Safe Zone introuvable",{
    status:404,
    headers:{"cache-control":"public, max-age=60"}
  });
}

const IDLE_PIPER_MODEL_ROUTE_V1="/api/idle/media/piper-model.onnx";
const IDLE_PIPER_MODEL_CONFIG_ROUTE_V1=IDLE_PIPER_MODEL_ROUTE_V1+".json";
/*
 * Demande utilisateur (2026-09-22) : une seule voix, sans choix. "Tom"
 * (fr_FR-tom-medium) choisi après écoute des voix officielles Piper via
 * https://rhasspy.github.io/piper-samples/ — c'est le plafond de qualité
 * réellement disponible côté français (aucune voix "high" n'existe dans
 * le catalogue officiel rhasspy/piper-voices).
 */
const IDLE_PIPER_MODEL_UPSTREAM_V1=
  "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/fr/fr_FR/tom/medium/fr_FR-tom-medium.onnx";

async function piperModelProxy_(request,url){
  const path=String(url.pathname||"");
  const isConfig=path===IDLE_PIPER_MODEL_CONFIG_ROUTE_V1;
  if(!isConfig&&path!==IDLE_PIPER_MODEL_ROUTE_V1){
    return new Response("Voix Piper inconnue",{status:404,headers:{"cache-control":"no-store"}});
  }

  const upstreamUrl=IDLE_PIPER_MODEL_UPSTREAM_V1+(isConfig?".json":"");
  const upstream=await fetch(upstreamUrl,{
    method:request.method==="HEAD"?"HEAD":"GET",
    headers:{
      accept:isConfig?"application/json,*/*":"application/octet-stream,*/*"
    },
    cf:{cacheEverything:true,cacheTtl:604800}
  });

  if(!upstream.ok){
    return new Response("Modèle vocal Piper indisponible",{
      status:502,
      headers:{"cache-control":"no-store"}
    });
  }

  const headers=new Headers();
  headers.set(
    "content-type",
    isConfig
      ?"application/json; charset=utf-8"
      :(upstream.headers.get("content-type")||"application/octet-stream")
  );
  headers.set("cache-control","public, max-age=604800, immutable");
  headers.set("access-control-allow-origin","*");

  for(const name of ["content-length","etag","last-modified"]){
    const value=upstream.headers.get(name);
    if(value)headers.set(name,value);
  }

  return new Response(request.method==="HEAD"?null:upstream.body,{
    status:200,
    headers
  });
}

async function avatarProxy_(request,url,env){
  /*
   * 2026-09-23 (audit) : proxy d'image ouvert au public, sans la
   * moindre authentification -- n'importe qui pouvait faire
   * télécharger/mettre en cache par le Worker (facturé sur le compte
   * Cloudflare) n'importe quel fichier Google Drive dont il connaît
   * l'id, en se faisant passer pour un usage légitime du jeu. Aucun
   * appelant frontend trouvé nulle part dans les 3 dépôts (recherche
   * exhaustive) -- même clé interne que idleCallV1
   * (idle-worker-entry-v1.js) et debug-list (corrigé le même jour) par
   * cohérence, plutôt qu'une suppression pure tant qu'un appelant
   * légitime n'est pas formellement exclu.
   */
  const internalKey=String(env.SOREAL_IDLE_INTERNAL_KEY||"");
  const suppliedKey=String(request.headers.get("x-soreal-idle-internal-key")||"");
  if(!internalKey||!cleInterneEgaleV1_(suppliedKey,internalKey)){
    return new Response("Non autorisé",{status:401,headers:{"cache-control":"no-store"}});
  }
  const id=String(url.searchParams.get("id")||"").trim();
  const width=Math.max(64,Math.min(1600,Math.floor(Number(url.searchParams.get("w"))||700)));
  if(!/^[A-Za-z0-9_-]{10,220}$/.test(id))return new Response("Image IDLE invalide",{status:400,headers:{"cache-control":"no-store"}});
  const upstream=await fetch("https://lh3.googleusercontent.com/d/"+encodeURIComponent(id)+"=w"+width,{
    method:request.method==="HEAD"?"HEAD":"GET",
    headers:{accept:"image/avif,image/webp,image/*,*/*;q=.8"},
    cf:{cacheEverything:true,cacheTtl:604800}
  });
  if(!upstream.ok)return new Response("Image IDLE indisponible",{status:404,headers:{"cache-control":"public, max-age=60"}});
  return new Response(request.method==="HEAD"?null:upstream.body,{status:200,headers:mediaHeaders_(upstream.headers,604800)});
}

let idleAdventureKeysCache={at:0,value:[]};
async function clesAdventureR2_(env){
  const now=Date.now();
  if(idleAdventureKeysCache.value.length&&now-idleAdventureKeysCache.at<300000){
    return idleAdventureKeysCache.value;
  }
  let objects=[],cursor=undefined;
  do{
    const opts={prefix:IDLE_ADVENTURE_R2_PREFIX,limit:1000};
    if(cursor)opts.cursor=cursor;
    const listed=await env.SOREAL_R2.list(opts);
    if(listed&&Array.isArray(listed.objects))objects=objects.concat(listed.objects.map(o=>o.key));
    cursor=listed&&listed.truncated&&listed.cursor?listed.cursor:undefined;
  }while(cursor&&objects.length<2000);
  objects=objects.filter(key=>{
    const ext=String(key).split(".").pop().toLowerCase();
    return IDLE_ADVENTURE_R2_EXTENSIONS.includes(ext);
  });
  idleAdventureKeysCache={at:now,value:objects};
  return objects;
}
function motsR2_(value){
  let s=String(value||"").trim();
  try{s=s.normalize("NFD").replace(/[\u0300-\u036f]/g,"");}catch(_){}
  return s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}
function scoreCleZoneR2_(key,name){
  const file=String(key).split("/").pop().replace(/\.[^.]+$/,"");
  const sansNumero=file.replace(/^Zone_\d+_/i,"");
  const norm=normaliserNomItemR2_(sansNumero);
  const cible=normaliserNomItemR2_(name);
  if(!norm||!cible)return 0;
  if(norm===cible)return 1000;
  if(norm.includes(cible)||cible.includes(norm))return 600;

  /*
   * Repli mot-a-mot : le nom de zone du jeu et le fichier R2 peuvent
   * diverger legerement (ex. "Safety Zone" vs "Safe_Zone"). Chaque mot
   * du nom demande doit avoir un mot correspondant (egal ou prefixe)
   * dans le fichier pour eviter les faux positifs.
   */
  const motsFichier=motsR2_(sansNumero);
  const motsCible=motsR2_(name);
  if(!motsFichier.length||!motsCible.length)return 0;
  const correspond=motsCible.every(mot=>
    motsFichier.some(mf=>
      mf===mot||
      (mot.length>=3&&mf.length>=3&&(mf.startsWith(mot)||mot.startsWith(mf)))
    )
  );
  return correspond?400:0;
}
async function adventureZone_(request,env,url){
  const name=nomZoneAdventureR2(url.searchParams.get("name"));
  if(!name)return new Response("Nom de zone invalide",{status:400,headers:{"cache-control":"no-store"}});
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.list!=="function"||typeof env.SOREAL_R2.get!=="function")return new Response("Média Adventure indisponible",{status:503,headers:{"cache-control":"no-store"}});
  /* Fonds par difficulté (Norman, 2026-10-27) : Evil = 3D de film d'animation, Sadistic = photos ; dossiers voisins (jamais dans idle/backgrounds/adventure/), <zone>.webp ; absent = fond normal. */
  const dz=String(url.searchParams.get("difficulty")||"").trim().toLowerCase();
  if(/^[a-z0-9]{1,24}$/.test(name)){
    const dossiers=[];
    if(dz==="extreme"||dz==="sadistic")dossiers.push("idle/backgrounds/adventure-sadistic/");
    if(dz==="difficile"||dz==="evil"||dz==="extreme"||dz==="sadistic")dossiers.push("idle/backgrounds/adventure-evil/");
    for(const d of dossiers){
      const cle=d+name+".webp";
      const o=await env.SOREAL_R2.get(cle);
      if(o){
        const h=new Headers();
        if(typeof o.writeHttpMetadata==="function")o.writeHttpMetadata(h);
        if(!h.has("content-type"))h.set("content-type","image/webp");
        if(o.httpEtag)h.set("etag",o.httpEtag);
        h.set("x-soreal-idle-r2-key",cle);
        return new Response(request.method==="HEAD"?null:o.body,{status:200,headers:mediaHeaders_(h,300)});
      }
    }
  }
  const keys=await clesAdventureR2_(env);
  let best="",score=0;
  for(const key of keys){
    const s=scoreCleZoneR2_(key,name);
    if(s>score){score=s;best=key;}
  }
  if(!best)return new Response("Image de zone introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
  const object=await env.SOREAL_R2.get(best);
  if(!object)return new Response("Image de zone introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
  const headers=new Headers();
  if(typeof object.writeHttpMetadata==="function")object.writeHttpMetadata(headers);
  if(!headers.has("content-type"))headers.set("content-type",typeMediaAdventureR2(best));
  if(object.httpEtag)headers.set("etag",object.httpEtag);
  return new Response(request.method==="HEAD"?null:object.body,{status:200,headers:mediaHeaders_(headers,300)});
}

async function itemSet_(request,env,url){
  const setId=paramItemR2_(url,"set",40).toLowerCase();
  const slot=paramItemR2_(url,"slot",40).toLowerCase();
  const itemName=paramItemR2_(url,"name",180);
  const definitionId=paramItemR2_(url,"definition",80);
  const wikiItemIdRaw=paramItemR2_(url,"wikiItemId",12);
  const wikiItemId=/^\d{1,6}$/.test(wikiItemIdRaw)?Number(wikiItemIdRaw):0;
  const tierRaw=paramItemR2_(url,"tier",3);
  const tier=/^\d{1,2}$/.test(tierRaw)?Number(tierRaw):null;
  const legacyDefinitionItemId=Number(IDLE_ITEM_R2_ID_BY_DEFINITION[definitionId])||0;
  const explicitItemId=wikiItemId||legacyDefinitionItemId;
  if((setId&&!/^[a-z0-9_-]+$/.test(setId))||(!setId&&!explicitItemId)){
    return new Response("Set IDLE invalide",{status:400,headers:{"cache-control":"no-store"}});
  }
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.list!=="function"||typeof env.SOREAL_R2.get!=="function"){
    return new Response("Média d'objet indisponible",{status:503,headers:{"cache-control":"no-store"}});
  }

  /*
   * Correctif 2026-09-18 : idle/items/ est plat, aucun sous-dossier par
   * set (voir IDLE_ITEM_SLOT_R2_NAME plus haut) — un seul pool, toujours
   * le même préfixe racine. IDLE_ITEM_SLOT_R2_NAME[setId][slot] fournit
   * le VRAI nom NGU de la pièce d'équipement quand il est connu (table
   * sourcée du wiki) ; à défaut (objet non répertorié, ex. un futur set
   * pas encore ajouté à la table), repli sur itemName tel qu'envoyé par
   * le client — suffisant pour les SPECIALS (dont le nom EST déjà le
   * vrai nom NGU), pas pour l'équipement générique mais jamais pire
   * qu'avant.
   */
  const objects=await objetsDossierItemR2_(env,IDLE_ITEMS_R2_PREFIX);
  const nomReel=itemR2NameOverride_(setId,slot)||itemName;
  const object=explicitItemId
    ?(tier!==null
      ?choisirObjetItemR2ParIdEtTier_(objects,explicitItemId,tier,nomReel,slot,setId)
      :choisirObjetItemR2ParId_(objects,explicitItemId,nomReel,slot,setId))
    :choisirObjetItemR2_(objects,nomReel,slot,setId);
  /*
   * Icone du jeu livree avec le frontend quand R2 n'a rien (cloudflare/public/items/) : les sept objets de la chaine de l'Exile (335 a 341) ont tous pour icone Items/Clue1 dans le jeu
   * (build 1260, table d'objets, champ path) : texture Clue1 46 x 46 de sharedassets0.assets, extraite telle quelle. Meme chemin d'image que les autres objets (wikiItemId).
   */
  if((!object||!object.key)&&IDLE_ITEM_ICONES_LIVREES_V1[explicitItemId]&&env.ASSETS&&typeof env.ASSETS.fetch==="function"){
    try{
      const r=await env.ASSETS.fetch(new Request(new URL("/items/"+IDLE_ITEM_ICONES_LIVREES_V1[explicitItemId]+".png",request.url)));
      if(r.ok&&/^image\//i.test(r.headers.get("content-type")||""))return new Response(r.body,{status:200,headers:{"content-type":"image/png","cache-control":"public, max-age=86400"}});
    }catch(_e){}
  }
  return reponseObjetR2_(request,env,object);
}

/*
 * Correctif 2026-09-18 : comme itemSet_ ci-dessus, idle/items/ est plat
 * (confirmé en direct via /api/idle/media/debug-list) — jamais de
 * dossier "SOREAL_IDLE_Boosts/" séparé, les 39 images de boost
 * (Item_0001-0039) vivent dans le MÊME pool que l'équipement. Repose
 * donc sur objetsDossierItemR2_(env,IDLE_ITEMS_R2_PREFIX), déjà réutilisé
 * par itemSet_ (même cache mémoire, un seul appel R2.list() pour les deux).
 *
 * Convention réelle des fichiers (vérifiée sur le listing live) :
 * "Item_<ID>_<Type>_Boost_<force>.ext" (ex. Item_0001_Power_Boost_1.png)
 * — après avoir retiré le préfixe "Item_<ID>_" (comme scoreObjetItemR2_),
 * ça normalise en "powerboost1". L'ancien code comparait par ÉGALITÉ DE
 * SET (fileBases.has(...)), ce qui aurait suffi UNE FOIS le préfixe
 * retiré ; gardé en égalité stricte (jamais un simple .includes()) car
 * une comparaison par sous-chaîne collisionnerait entre paliers de force
 * partageant un préfixe numérique (ex. cible "powerboost1" est une VRAIE
 * sous-chaîne de "powerboost100" et de "powerboost1000" — .includes()
 * matcherait n'importe lequel des trois pour une recherche de force "1").
 */
function strengthAliasesItemR2_(strength){
  const n=Number(strength);
  const aliases=[String(strength)];
  if(Number.isFinite(n)&&n>0&&n%1000===0)aliases.push((n/1000)+"k");
  return aliases;
}
async function boostImage_(request,env,url){
  const boostType=paramItemR2_(url,"boostType",20).toLowerCase();
  const strength=paramItemR2_(url,"strength",10);
  const wikiItemIdRaw=paramItemR2_(url,"wikiItemId",12);
  const wikiItemId=/^\d{1,6}$/.test(wikiItemIdRaw)?Number(wikiItemIdRaw):0;
  if(!["power","toughness","special"].includes(boostType)||!/^\d+$/.test(strength)){
    return new Response("Boost IDLE invalide",{status:400,headers:{"cache-control":"no-store"}});
  }
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.list!=="function"||typeof env.SOREAL_R2.get!=="function"){
    return new Response("Média de boost indisponible",{status:503,headers:{"cache-control":"no-store"}});
  }
  const objects=await objetsDossierItemR2_(env,IDLE_ITEMS_R2_PREFIX);
  const fileBases=new Set();
  for(const s of strengthAliasesItemR2_(strength)){
    fileBases.add(normaliserNomItemR2_("boost"+boostType+s));
    fileBases.add(normaliserNomItemR2_(boostType+"boost"+s));
  }
  const object=wikiItemId
    ?choisirObjetItemR2ParId_(objects,wikiItemId,boostType+" Boost "+strength,boostType,"")
    :(objects.find(o=>{
      const file=String(o&&o.key||"").split("/").pop().replace(/\.[^.]+$/,"").replace(/^Item_\d+_/i,"");
      return fileBases.has(normaliserNomItemR2_(file));
    })||null);
  return reponseObjetR2_(request,env,object);
}

/*
 * Résolution générale des images de boss (2026-09-13). Avant ce correctif,
 * le boss n'avait AUCUNE résolution R2 : uniquement un DriveFileID lu
 * depuis la feuille IDLE_BOSS, résolu côté SOREAL-TV via imageDriveParIdSorealIdle_
 * — qui s'appuie sur un DriveApp/Utilities STUB (idle-sqlite-runtime.js,
 * ~ligne 362) renvoyant systématiquement un blob VIDE dans l'environnement
 * Cloudflare Workers (DriveApp n'existe que dans Google Apps Script). Ce
 * n'était donc pas "boss 1-20 fonctionnent, 21+ non" : AUCUN boss n'a
 * jamais reçu de vraie image par ce chemin. Les fichiers R2 réels suivent
 * la convention boss_<id>_<nom>.webp (id sans zéro de tête pour 10+, avec
 * zéro de tête pour 1-9, ex. boss_01_la_palette_infernale.webp,
 * boss_54_le_camion_frigorifique_carnassier.webp) — le boss 21 doit être
 * résolu EXACTEMENT comme le boss 1, jamais par un mécanisme séparé.
 */
/*
 * Audit 2026-09-13 (Norman) : "Le joueur se trouve dans soreal/idle/player/
 * mais je vais en ajouter d'autres qui refléteront les sets équipés de
 * chaque zone + des trucs funs... le système pour les accueillir quand
 * elles seront là doit déjà être en place." Un seul fichier existe
 * aujourd'hui (renommé idle/player/player-default.webp, ex-player-1.webp)
 * — convention retenue : player-<zoneId>.<ext> pour une apparence propre
 * à une zone (ex. player-tutorial.webp), player-default.<ext> en repli
 * tant que l'image de la zone courante n'existe pas encore. Un nouveau
 * fichier posé sur R2 avec le bon nom est automatiquement servi, sans
 * modification de code — même principe que les boss.
 */
const IDLE_PLAYER_R2_PREFIX="idle/player/";
async function objetsPlayerR2_(env){
  return objetsDossierMobR2_(env,IDLE_PLAYER_R2_PREFIX);
}
/*
 * Correctif 2026-09-17 (Norman : "j'ai mis à jour le player portrait") :
 * le matching exigeait un préfixe EXACT "player-<zone>." (tiret précis,
 * jamais d'autre séparateur) — même piège déjà rencontré et corrigé sur
 * les boosts (2026-09-14, "un dossier renommé, même légèrement... faisait
 * échouer TOUTE recherche"). Renommer le fichier par défaut (n'importe
 * quel nom réel choisi par Norman, plus forcément "player-default")
 * cassait donc TOUTE résolution, y compris pour des zones jamais
 * concernées par le renommage. Normalisation tolérante (accents/casse/
 * séparateurs ignorés, comme normaliserNomItemR2_) + repli sur l'unique
 * fichier du dossier tant qu'un seul portrait existe (cas réel
 * aujourd'hui), avant d'exiger un vrai texte "default".
 */
/*
 * Correctif 2026-09-17 (suite, Norman : "on n'a pas la photo Player
 * prévue. C'est idle/player/Portrait_PlayerAPportrait16.png") : les ~29
 * fichiers réels ne contiennent aucun texte "default" (ce sont des
 * portraits nommés par set NGU — Rerednaw, Wanderer, Slimy... voir
 * l'idée de système de déblocage par trophée/set, pas encore construit).
 * En attendant ce système, Norman a désigné explicitement CE portrait
 * comme le défaut actuel — repli EXPLICITE dessus avant le repli
 * générique "un seul fichier dans le dossier" (qui ne s'applique plus,
 * vu qu'il y en a ~29).
 */
const IDLE_PLAYER_DEFAULT_R2_HINT_V1="playerapportrait16";
function choisirCleJoueurR2_(keys,zone){
  const base=k=>normaliserNomItemR2_(String(k).split("/").pop().replace(/\.[^.]+$/,""));
  const z=normaliserNomItemR2_(zone);
  if(z){
    const cible="player"+z;
    const trouve=keys.find(k=>{const b=base(k);return b===cible||b.startsWith(cible);});
    if(trouve)return trouve;
  }
  const parDefaut=keys.find(k=>{const b=base(k);return b.includes("default")&&b.includes("player");});
  if(parDefaut)return parDefaut;
  const designe=keys.find(k=>base(k).includes(IDLE_PLAYER_DEFAULT_R2_HINT_V1));
  if(designe)return designe;
  if(keys.length===1)return keys[0];
  return "";
}
async function playerImage_(request,env,url){
  const zone=String(url.searchParams.get("zone")||"").trim();
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.list!=="function"||typeof env.SOREAL_R2.get!=="function"){
    return new Response("Média de joueur indisponible",{status:503,headers:{"cache-control":"no-store"}});
  }
  const keys=await objetsPlayerR2_(env);
  /* Player Portraits (2026-09-24, idle-portraits-v1.js) : portrait choisi ; sans fichier correspondant, comportement inchangé. */
  const portrait=String(url.searchParams.get("portrait")||"").trim().slice(0,80);
  /* Repli (portrait automatique d'un set �quip� sans image dans R2) : le portrait choisi par le joueur, puis le d�faut. */
  const repli=String(url.searchParams.get("fallback")||"").trim().slice(0,80);
  /* Portraits du jeu livres avec le frontend (cloudflare/public/player/, textures de sharedassets0.assets, build 1260 : ChallengesNormal/Evil/Sadistic = portraits 63 a 65) quand R2 n'a pas le fichier. */
  const pr=portrait?idlePortraitPickR2KeyV1(keys,portrait):"";
  const prBase=portrait.toLowerCase().replace(/\.webp$/,"");
  if(portrait&&!pr&&/^portrait-defis-(normal|evil|sadistic)$/.test(prBase)&&env.ASSETS&&typeof env.ASSETS.fetch==="function"){
    try{
      const r=await env.ASSETS.fetch(new Request(new URL("/player/"+prBase+".webp",request.url)));
      if(r.ok&&/^image\//i.test(r.headers.get("content-type")||""))return new Response(r.body,{status:200,headers:{"content-type":"image/webp","cache-control":"public, max-age=86400"}});
    }catch(_e){}
  }
  const key=(portrait&&pr)||(repli&&idlePortraitPickR2KeyV1(keys,repli))||choisirCleJoueurR2_(keys,zone);
  if(!key)return new Response("Image de joueur introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
  return reponseObjetR2_(request,env,{key});
}
/*
 * Cinématiques d'histoire (2026-09-27, demande Norman : « Le Magicien et la Grotte », popup
 * plein écran avant le boss 18) : un dossier R2 par histoire, sous idle/story/<id>/ (ex.
 * idle/story/MagicienEtLaGrotte/), chaque image jouée dans l'ordre alphabétique de son nom
 * de fichier -- convention numérique attendue côté dépôt R2 (1_..., 2_..., ...) pour que le
 * tri lexicographique donne le bon ordre, comme les dossiers Adv_<id>_<nom> déjà en place.
 * Même lister/servir que les autres dossiers R2 à plat (objetsDossierMobR2_/reponseObjetR2_),
 * jamais une nouvelle logique de cache.
 */
const IDLE_STORY_R2_PREFIX="idle/story/";
async function objetsStoryR2_(env,id){
  return objetsDossierMobR2_(env,IDLE_STORY_R2_PREFIX+id+"/");
}
/*
 * Norman (2026-09-29) : « L'image 10 est lue trop tôt dans l'histoire et ça fausse tout les
 * textes. » Cause confirmée en sondant R2 en direct (MagicienEtLeGrotte2) : les fichiers
 * s'appellent 1.webp .. 10.webp (jamais zéro-remplis), et le tri alphabétique pur plaçait
 * "10.webp" juste après "1.webp" (ordre lexicographique de chaînes, pas numérique) -- décalant
 * TOUTES les images suivantes d'un cran. Sans incidence sur la première histoire (5 images, jamais
 * deux chiffres) : c'est la dixième image de la deuxième histoire qui a fait apparaître ce bug
 * latent. Tri désormais par la valeur NUMÉRIQUE du préfixe du nom de fichier (1, 2, ..., 10),
 * conforme à la convention documentée (AGENTS.md : "1_...", "2_..." -- jamais garantie
 * zéro-remplie) ; repli alphabétique si un nom ne commence pas par un nombre.
 */
function numeroPrefixeFichierR2_(cle){
  const base=String(cle).split("/").pop()||"";
  const m=/^(\d+)/.exec(base);
  return m?Number(m[1]):Infinity;
}
export function choisirCleStoryR2_(keys,index){
  const n=Math.floor(Number(index)||0);
  if(n<1||!Array.isArray(keys)||!keys.length)return "";
  const triees=keys.slice().sort((a,b)=>{
    const na=numeroPrefixeFichierR2_(a),nb=numeroPrefixeFichierR2_(b);
    return na!==nb?na-nb:String(a).localeCompare(String(b));
  });
  return triees[n-1]||"";
}
async function storyImage_(request,env,url){
  const id=String(url.searchParams.get("id")||"").trim();
  if(!/^[A-Za-z0-9_-]{1,80}$/.test(id)){
    return new Response("Histoire IDLE invalide",{status:400,headers:{"cache-control":"no-store"}});
  }
  const index=String(url.searchParams.get("index")||"").trim();
  if(!/^[1-9][0-9]?$/.test(index)){
    return new Response("Index d'histoire invalide",{status:400,headers:{"cache-control":"no-store"}});
  }
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.list!=="function"||typeof env.SOREAL_R2.get!=="function"){
    return new Response("Média d'histoire indisponible",{status:503,headers:{"cache-control":"no-store"}});
  }
  const keys=await objetsStoryR2_(env,id);
  const key=choisirCleStoryR2_(keys,index);
  if(!key)return new Response("Image d'histoire introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
  return reponseObjetR2_(request,env,{key});
}
/*
 * Images d'histoire téléversées depuis le menu Admin (2026-09-30) : servies par leur NOM exact (idle/story/<id>/<fichier>), jamais par
 * position dans un listing -- l'ordre des étapes est porté par l'histoire elle-même (idle-histoires-v1.js). Les deux premières histoires
 * gardent la route par index ci-dessus (leurs images historiques).
 */
export const IDLE_STORY_FILE_RE_V1=/^[A-Za-z0-9_.-]{1,90}$/;
export const IDLE_VOICE_HASH_RE_V1=/^[0-9a-f]{14}$/;
async function storyImageFichier_(request,env,url){
  const id=String(url.searchParams.get("id")||"").trim();
  const f=String(url.searchParams.get("f")||"").trim();
  if(!/^[A-Za-z0-9_-]{1,80}$/.test(id)||!IDLE_STORY_FILE_RE_V1.test(f)||f.includes("..")){
    return new Response("Image d'histoire invalide",{status:400,headers:{"cache-control":"no-store"}});
  }
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.get!=="function"){
    return new Response("Média d'histoire indisponible",{status:503,headers:{"cache-control":"no-store"}});
  }
  return reponseObjetR2_(request,env,{key:IDLE_STORY_R2_PREFIX+id+"/"+f});
}
/* Voix générées depuis le menu Admin : idle/voix/<empreinte>.m4a (l'empreinte est celle des fichiers de voix pré-générés du jeu). */
async function voixHistoire_(request,env,url){
  const h=String(url.searchParams.get("h")||"").trim();
  if(!IDLE_VOICE_HASH_RE_V1.test(h)){
    return new Response("Voix invalide",{status:400,headers:{"cache-control":"no-store"}});
  }
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.get!=="function"){
    return new Response("Voix indisponible",{status:503,headers:{"cache-control":"no-store"}});
  }
  const full=await env.SOREAL_R2.get("idle/voix/"+h+".m4a");
  if(!full)return new Response("Voix introuvable",{status:404,headers:{"cache-control":"no-store"}});
  const headers=new Headers();
  headers.set("content-type","audio/mp4");
  if(full.httpEtag)headers.set("etag",full.httpEtag);
  if(full.httpEtag&&request.headers.get("if-none-match")===full.httpEtag)return new Response(null,{status:304,headers:mediaHeaders_(headers,0)});
  /* Pas de cache sans revalidation (Norman, 2026-10-20 : « c'est toujours l'ancienne voix qui est lue ») : une voix régénérée sous la même empreinte doit être lue tout de suite ; l'etag rend la revalidation presque gratuite (304). */
  return new Response(request.method==="HEAD"?null:full.body,{status:200,headers:mediaHeaders_(headers,0)});
}
async function objetsBossR2_(env){
  return objetsDossierMobR2_(env,IDLE_BOSSES_R2_PREFIX);
}
/*
 * Correctif 2026-09-17 (Norman a remplacé les 301 images de boss) : les
 * boss 1-99 renvoyaient 404 alors que 100+ fonctionnaient — vérifié en
 * direct sur prod, coupure exactement à 99/100. Cause confirmée : la
 * nouvelle convention de nommage zéro-remplit sur 3 chiffres partout
 * (Boss_001_..., Boss_099_..., Boss_100_...), mais seuls le nombre brut
 * et le zéro-remplissage à 2 chiffres (ancienne convention 1-20) étaient
 * essayés. Ajout du zéro-remplissage à 3 chiffres comme troisième
 * candidat — n'importe laquelle des 3 conventions continue de résoudre.
 */
function choisirCleBossR2_(keys,id){
  const n=Math.max(0,Math.floor(Number(id)||0));
  if(!n)return "";
  const candidats=[String(n),String(n).padStart(2,"0"),String(n).padStart(3,"0")];
  for(const c of candidats){
    const prefixe="boss_"+c+"_";
    const trouve=meilleureCleParFormatR2_(keys.filter(k=>{
      const file=String(k).split("/").pop();
      return file.toLowerCase().startsWith(prefixe);
    }));
    if(trouve)return trouve;
  }
  return "";
}
async function bossImage_(request,env,url){
  const idParam=String(url.searchParams.get("id")||"").trim();
  if(!/^\d+$/.test(idParam)){
    return new Response("Boss IDLE invalide",{status:400,headers:{"cache-control":"no-store"}});
  }
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.get!=="function"){
    return new Response("M\u00e9dia de boss indisponible",{status:503,headers:{"cache-control":"no-store"}});
  }
  /* Audit 2026-11-09 : la cle vient d'abord de la table id -> fichier (idle-boss-cles-v1.js), lue par un simple get() ; plus de listing de tout le dossier a chaque demarrage d'isolate.
     Le navigateur revalide par etag (304 sans corps) au bout d'une heure : une image remplacee dans R2 sous le meme nom est visible dans l'heure (Norman, 2026-10-02 : pas de cache sans revalidation). */
  /* Difficulte (Norman, 2026-10-17 / 2026-11-09) : Evil (difficile) et Sadistic (extreme) ont leurs propres images dans R2 ; si l'image de la variante manque, l'image normale est servie. */
  const difficulte=String(url.searchParams.get("difficulty")||"");
  const varianteDemandee=idleBossVarianteDifficulteV1(difficulte);
  let cleTable=idleBossCleR2V1(idParam,difficulte);
  let varianteServie=cleTable?varianteDemandee:"normal";
  if(varianteDemandee!=="normal"){
    let objVariante=null;
    if(cleTable)objVariante=await env.SOREAL_R2.get(cleTable,{onlyIf:request.headers});
    if(objVariante){
      const headers=new Headers();
      if(typeof objVariante.writeHttpMetadata==="function")objVariante.writeHttpMetadata(headers);
      if(!headers.has("content-type"))headers.set("content-type",typeMediaAdventureR2(cleTable));
      if(objVariante.httpEtag)headers.set("etag",objVariante.httpEtag);
      headers.set("x-soreal-idle-r2-key",cleTable);
      headers.set("x-soreal-idle-boss-variante",varianteServie);
      const sansCorpsV=!("body" in objVariante)||!objVariante.body;
      if(sansCorpsV&&request.method!=="HEAD")return new Response(null,{status:304,headers:mediaHeaders_(headers,3600)});
      return new Response(request.method==="HEAD"?null:objVariante.body,{status:200,headers:mediaHeaders_(headers,3600)});
    }
    /* variante absente (id sans image Evil/Sadistic, ou cle retiree du seau) : on retombe sur l'image normale ci-dessous */
    cleTable=idleBossCleR2V1(idParam);
    varianteServie="normal";
  }
  if(cleTable){
    const obj=await env.SOREAL_R2.get(cleTable,{onlyIf:request.headers});
    if(obj){
      const headers=new Headers();
      if(typeof obj.writeHttpMetadata==="function")obj.writeHttpMetadata(headers);
      if(!headers.has("content-type"))headers.set("content-type",typeMediaAdventureR2(cleTable));
      if(obj.httpEtag)headers.set("etag",obj.httpEtag);
      headers.set("x-soreal-idle-r2-key",cleTable);
      headers.set("x-soreal-idle-boss-variante","normal");
      const sansCorps=!("body" in obj)||!obj.body;
      if(sansCorps&&request.method!=="HEAD")return new Response(null,{status:304,headers:mediaHeaders_(headers,3600)});
      return new Response(request.method==="HEAD"?null:obj.body,{status:200,headers:mediaHeaders_(headers,3600)});
    }
  }
  /* Repli (cle absente de la table ou du seau) : ancienne recherche par listing, signalee par l'en-tete x-soreal-idle-boss-repli pour qu'on la voie. */
  if(typeof env.SOREAL_R2.list!=="function")return new Response("Image de boss introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
  const keys=await objetsBossR2_(env);
  const key=choisirCleBossR2_(keys,idParam);
  if(!key)return new Response("Image de boss introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
  const rep=await reponseObjetR2_(request,env,{key});
  const h=new Headers(rep.headers);
  h.set("x-soreal-idle-boss-repli","1");
  return new Response(rep.body,{status:rep.status,headers:h});
}

/*
 * Image d'un titan (Norman, 2026-10-02 : « on doit voir son image ») : /api/idle/media/titan?id=t1&tier=hard&form=2. Les images vivent dans R2 sous
 * idle/Titans/ (T majuscule : les clés R2 sont sensibles à la casse), nommées <id>.png / <id>_<palier>.png / <id>_form<N>.png ; à défaut on cherche, parmi idle/Titans/, idle/bosses/ puis
 * idle/aventure/, celle dont le nom contient celui du titan (comparaison sans accents ni séparateurs). Palier (v1..v4) ou forme (Walderp 1..5)
 * départagent quand plusieurs images existent. 404 si rien : le jeu affiche alors un emoji.
 */
const IDLE_TITAN_IMAGES_JETONS_V1=Object.freeze({
  t1:["gordonramsaybolton","gordonramsay","grb"],t2:["grandcorruptedtree","gct"],t3:["jakefromaccounting","jake"],t4:["uugtheunmentionable","uug"],
  t5:["walderp"],t6:["thebeast","beast"],nerd:["greasynerd","nerd"],godmother:["thegodmother","godmother"],t7:["theexile","exile"],
  hungers:["ithungers","hungers"],lobster:["rocklobster","lobster"],amalgamate:["titangamation","amalgamate"],tippi:["tippithetutorialmouse","tippi"],
  traitor:["thetraitor","traitor"]
});
const IDLE_TITAN_PALIERS_V1=Object.freeze({easy:"v1",normal:"v2",hard:"v3",brutal:"v4"});
function normaliserNomR2_(v){return String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"")}
export function choisirCleTitanR2_(keys,id,tier,form,sprite){
  const jetons=IDLE_TITAN_IMAGES_JETONS_V1[String(id||"")];
  if(!jetons)return "";
  /*
   * sprite=menu (2026-11-13) : la petite image du titan affichée DANS un menu (wiki Walderp : « Walderp's sprite in menus », fichier WalderpFull.png ;
   * dans R2 : idle/Titans/Titan_WalderpFull.png, ou <id>_menu.png). Jamais une image de combat à la place : sans fichier, 404 et l'interface se replie.
   */
  if(sprite==="menu"){
    const noms=keys.map(k=>[k,normaliserNomR2_(String(k).split("/").pop().replace(/\.[^.]+$/,""))]);
    const exact=noms.find(([,n])=>n===normaliserNomR2_(String(id)+"_menu"));
    if(exact)return exact[0];
    const plein=noms.find(([,n])=>n.endsWith("full")&&jetons.some(j=>n.includes(j)));
    return plein?plein[0]:"";
  }
  /* Nom canonique (renommage R2 du 2026-10-02) : idle/Titans/<id>.png, <id>_<palier>.png (easy|normal|hard|brutal) ou <id>_form<N>.png (Walderp). */
  const suffixe=form>=0?"form"+(form+1):String(tier||"");
  const attendus=suffixe?[String(id)+"_"+suffixe,String(id)]:[String(id)];
  for(const attendu of attendus){
    const exacte=keys.find(k=>String(k).split("/").pop().replace(/\.[^.]+$/,"").toLowerCase()===attendu.toLowerCase());
    if(exacte)return exacte;
  }
  const marqueur=form>=0?String(form+1):(IDLE_TITAN_PALIERS_V1[tier]||"");
  let meilleure="",meilleurScore=-1;
  for(const key of keys){
    const fichier=normaliserNomR2_(String(key).split("/").pop().replace(/\.[^.]+$/,""));
    const rang=jetons.findIndex(j=>fichier.includes(j));
    if(rang<0)continue;
    let score=100-rang*10;
    if(/^idle\/titans\//i.test(String(key)))score+=50;
    else if(String(key).startsWith("idle/bosses/"))score+=10;
    if(marqueur&&fichier.endsWith(marqueur))score+=30;
    else if(marqueur&&/\d$/.test(fichier))score-=5;
    if(score>meilleurScore){meilleurScore=score;meilleure=key}
  }
  return meilleure;
}
async function titanImage_(request,env,url){
  const id=String(url.searchParams.get("id")||"").trim();
  if(!/^[a-z0-9]{1,16}$/i.test(id))return new Response("Titan IDLE invalide",{status:400,headers:{"cache-control":"no-store"}});
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.list!=="function"||typeof env.SOREAL_R2.get!=="function"){
    return new Response("Média de titan indisponible",{status:503,headers:{"cache-control":"no-store"}});
  }
  const tier=String(url.searchParams.get("tier")||"").trim().toLowerCase();
  const formBrut=String(url.searchParams.get("form")||"").trim();
  const form=/^\d{1,2}$/.test(formBrut)?Number(formBrut):-1;
  const sprite=String(url.searchParams.get("sprite")||"").trim().toLowerCase()==="menu"?"menu":"";
  for(const prefixe of ["idle/Titans/","idle/titans/",IDLE_BOSSES_R2_PREFIX,"idle/aventure/"]){
    const keys=await objetsDossierMobR2_(env,prefixe);
    const key=choisirCleTitanR2_(keys,id,tier,form,sprite);
    if(key)return reponseObjetR2_(request,env,{key});
  }
  /*
   * Image du jeu livree avec le frontend (cloudflare/public/titans/<id>.png) quand R2 n'a rien : le Pretre d'Exile (texture PriestOfTheExile, 184 x 184, de sharedassets0.assets du jeu,
   * build 1260, extraite telle quelle) n'a pas d'image dans R2. Meme chemin que les autres titans (/api/idle/media/titan?id=priest).
   */
  if(env.ASSETS&&typeof env.ASSETS.fetch==="function"){
    try{
      const r=await env.ASSETS.fetch(new Request(new URL("/titans/"+id.toLowerCase()+".png",request.url)));
      if(r.ok&&/^image\//i.test(r.headers.get("content-type")||""))return new Response(r.body,{status:200,headers:{"content-type":"image/png","cache-control":"public, max-age=86400"}});
    }catch(_e){}
  }
  return new Response("Image de titan introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
}

/*
 * Yggdrasil (page des fruits) : icones deposees par Norman dans R2, dossier idle/yggdrasil/ (ou idle/ygg/). Aucun nom de fichier impose : la cle est
 * trouvee en comparant des noms normalises (minuscules, sans tiret ni souligne, alpha/beta/delta pour les lettres grecques), par exemple
 * Fruit_of_Gold.png, fruit-of-gold.webp ou gold.png pour le fruit "gold". Image absente = 404 (la page garde son dessin de secours).
 */
const IDLE_YGG_ALIAS_V1={
  gold:["fruitofgold"],poweralpha:["fruitofpoweralpha","fruitofpowera"],adventure:["fruitofadventure"],knowledge:["fruitofknowledge"],pomegranate:[],
  luck:["fruitofluck"],powerbeta:["fruitofpowerbeta","fruitofpowerb"],arbitrariness:["fruitofarbitrariness"],numbers:["fruitofnumbers"],rage:["fruitofrage"],
  macguffinalpha:["fruitofmacguffinalpha"],powerdelta:["fruitofpowerdelta","fruitofpowerd"],watermelon:[],macguffinbeta:["fruitofmacguffinbeta"],quirks:["fruitofquirks"],
  seed:["seeds","graine","graines"],poop:["caca","fertilizer"]
};
/*
 * Images PARTAGÉES par plusieurs fruits (Norman, 2026-10-16 : « soreal/idle/yggdrasil/puissance/ pour le fruit de puissance, les 20 images comme pour le fruit gold ») : un dossier ou un nom de fichier
 * « puissance » sert aux trois Fruits de Puissance (α, β, δ) tant qu'un fruit n'a pas ses PROPRES images (dossier ou fichiers à son nom : elles passent toujours devant).
 */
const IDLE_YGG_PARTAGE_V1={poweralpha:["puissance"],powerbeta:["puissance"],powerdelta:["puissance"]};
function normaliserNomYggR2_(texte){
  return String(texte||"").toLowerCase().replace(/\.[a-z0-9]+$/,"").replace(/\u03b1/g,"alpha").replace(/\u03b2/g,"beta").replace(/\u03b4/g,"delta").replace(/[^a-z0-9]/g,"");
}
export function choisirCleYggR2_(keys,name){
  const id=normaliserNomYggR2_(name);
  if(!id)return "";
  const voulus=[id].concat(IDLE_YGG_ALIAS_V1[id]||[]);
  const images=(Array.isArray(keys)?keys:[]).filter(k=>/\.(webp|png|jpe?g)$/i.test(String(k)));
  for(const v of voulus){
    const trouve=images.find(k=>normaliserNomYggR2_(String(k).split("/").pop())===v);
    if(trouve)return trouve;
  }
  return "";
}
/*
 * Etapes de croissance d'un fruit (Norman, 2026-10-15 : 20 images pour le fruit d'or). Les images numerotees d'un fruit (Fruit_of_Gold_01.png ... _20, gold-1.webp, ou un dossier gold/ ou fruit-of-gold/
 * contenant des images numerotees) sont triees par numero ; l'image simple du fruit (sans numero) n'en fait jamais partie. Moins de deux images = pas d'etapes (image unique).
 */
export function choisirEtapesYggR2_(keys,name){
  const id=normaliserNomYggR2_(name);
  if(!id)return [];
  const propres=etapesYggPourNomsR2_(keys,[id].concat(IDLE_YGG_ALIAS_V1[id]||[]));
  if(propres.length>=2)return propres;
  const partages=IDLE_YGG_PARTAGE_V1[id];
  return partages?etapesYggPourNomsR2_(keys,partages):propres;
}
function etapesYggPourNomsR2_(keys,voulus){
  const trouves=[];
  for(const k of (Array.isArray(keys)?keys:[])){
    const cle=String(k);
    if(!/\.(webp|png|jpe?g)$/i.test(cle))continue;
    const morceaux=cle.split("/");
    const fichier=morceaux.pop();
    const dossier=normaliserNomYggR2_(morceaux[morceaux.length-1]||"");
    const stem=normaliserNomYggR2_(fichier);
    const num=stem.match(/(\d+)$/);
    let ok=false;
    if(voulus.includes(dossier)&&morceaux.length>=3)ok=true;
    else if(num){
      const debut=stem.slice(0,stem.length-num[1].length).replace(/(etape|stade|stage|step|frame|image|img)$/,"");
      ok=voulus.includes(debut);
    }
    if(ok)trouves.push({cle,n:num?parseInt(num[1],10):0,nom:fichier.toLowerCase()});
  }
  trouves.sort((a,b)=>(a.n-b.n)||(a.nom<b.nom?-1:a.nom>b.nom?1:0));
  return trouves.length>=2?trouves.map(t=>t.cle):[];
}
let yggCleCache_={at:0,keys:[]};
async function yggImage_(request,env,url){
  const nom=String(url.searchParams.get("name")||"").trim();
  if(!/^[A-Za-z0-9_.-]{1,80}$/.test(nom)||nom.includes("..")){
    return new Response("Image Yggdrasil invalide",{status:400,headers:{"cache-control":"no-store"}});
  }
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.list!=="function"){
    return new Response("Media Yggdrasil indisponible",{status:503,headers:{"cache-control":"no-store"}});
  }
  /* ?decor=1 : le décor peint du fruit (idle/ygg-decors/<id>.webp, dossier HORS de idle/yggdrasil/ pour ne jamais être pris pour une image du fruit). */
  if(url.searchParams.get("decor")==="1"){
    const cleDecor="idle/ygg-decors/"+nom.replace(/[^A-Za-z0-9_-]/g,"")+".webp";
    if(typeof env.SOREAL_R2.get!=="function")return new Response("Media Yggdrasil indisponible",{status:503,headers:{"cache-control":"no-store"}});
    const decor=await env.SOREAL_R2.get(cleDecor);
    if(!decor)return new Response("Décor Yggdrasil introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
    return reponseObjetR2_(request,env,{key:cleDecor});
  }
  /* ?porte=1 : la porte du fruit (idle/ygg-portes/<id>.webp, 1024 x 1024, fournie par Norman) ; 404 tant que le fruit n'a pas sa porte. */
  if(url.searchParams.get("porte")==="1"){
    const clePorte="idle/ygg-portes/"+nom.replace(/[^A-Za-z0-9_-]/g,"")+".webp";
    if(typeof env.SOREAL_R2.get!=="function")return new Response("Media Yggdrasil indisponible",{status:503,headers:{"cache-control":"no-store"}});
    if(!(await env.SOREAL_R2.get(clePorte)))return new Response("Porte Yggdrasil introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
    return reponseObjetR2_(request,env,{key:clePorte});
  }
  /* ?terre=1 : l'image de terre unique, la même sous tous les fruits (idle/ygg-terre/terre.webp). */
  if(url.searchParams.get("terre")==="1"){
    const cleTerre="idle/ygg-terre/terre.webp";
    if(typeof env.SOREAL_R2.get!=="function")return new Response("Media Yggdrasil indisponible",{status:503,headers:{"cache-control":"no-store"}});
    if(!(await env.SOREAL_R2.get(cleTerre)))return new Response("Terre Yggdrasil introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
    return reponseObjetR2_(request,env,{key:cleTerre});
  }
  /* Image du fruit SANS terre (idle/ygg-fruits/<fruit>.webp) : servie à la place de l'ancienne image fixe dès qu'elle existe (sans ?etape). */
  if(url.searchParams.get("etape")===null&&typeof env.SOREAL_R2.get==="function"){
    const cleFruit="idle/ygg-fruits/"+nom.replace(/[^A-Za-z0-9_-]/g,"")+".webp";
    if(await env.SOREAL_R2.get(cleFruit))return reponseObjetR2_(request,env,{key:cleFruit});
  }
  if(Date.now()-yggCleCache_.at>60000){
    let keys=[];
    for(const prefix of ["idle/yggdrasil/","idle/Yggdrasil/","idle/ygg/"]){
      const listed=await env.SOREAL_R2.list({prefix,limit:1000});
      if(listed&&Array.isArray(listed.objects))keys=keys.concat(listed.objects.map(o=>o.key));
    }
    yggCleCache_={at:Date.now(),keys};
  }
  /* ?etape=k (0 a sur-1) : la k-ieme image de croissance du fruit, mise a l'echelle si le dossier n'en contient pas exactement `sur` (20 par defaut ; 24 pour les fruits aux 24 images, une par heure). */
  const etapeBrute=url.searchParams.get("etape");
  const surBrut=url.searchParams.get("sur");
  const sur=surBrut!==null&&/^\d{1,3}$/.test(surBrut)?Math.max(2,Math.min(100,parseInt(surBrut,10))):20;
  let key="";
  if(etapeBrute!==null&&/^\d{1,3}$/.test(etapeBrute)){
    const etapes=choisirEtapesYggR2_(yggCleCache_.keys,nom);
    if(etapes.length>=2){
      const k=Math.min(sur-1,parseInt(etapeBrute,10));
      key=etapes[k>=sur-1?etapes.length-1:Math.min(etapes.length-1,Math.floor(k*(etapes.length-1)/(sur-1)))];
    }
  }
  if(!key)key=choisirCleYggR2_(yggCleCache_.keys,nom);
  if(!key)return new Response("Image Yggdrasil introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
  return reponseObjetR2_(request,env,{key});
}

async function bannerImage_(request,env,url){
  const nom=String(url.searchParams.get("name")||"").trim();
  if(!/^[A-Za-z0-9_.-]{1,120}$/.test(nom)||nom.includes("..")){
    return new Response("Bannière IDLE invalide",{status:400,headers:{"cache-control":"no-store"}});
  }
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.get!=="function"){
    return new Response("Média de bannière indisponible",{status:503,headers:{"cache-control":"no-store"}});
  }
  const key="idle/banners/"+nom;
  const object=await env.SOREAL_R2.get(key);
  if(!object){
    return new Response("Bannière IDLE introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
  }
  return reponseObjetR2_(request,env,{key,object});
}

/* Illustrations des cartes (Norman, 2026-10-14) : fichiers deposes dans R2 sous idle/cartes/<type>.<extension> (type = energyNgu, magicNgu, wandoos, augments, timeMachine, hacks, wishes, stats, adventure, drop, gold, daycare, pp, qp, theEnd). */
async function carteImage_(request,env,url){
  const type=String(url.searchParams.get("type")||"").trim();
  if(!/^[A-Za-z0-9_-]{1,40}$/.test(type)){
    return new Response("Carte IDLE invalide",{status:400,headers:{"cache-control":"no-store"}});
  }
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.get!=="function"){
    return new Response("Media de carte indisponible",{status:503,headers:{"cache-control":"no-store"}});
  }
  for(const ext of IDLE_ADVENTURE_R2_EXTENSIONS){
    const key="idle/cartes/"+type+"."+ext;
    const object=await env.SOREAL_R2.get(key);
    if(object)return reponseObjetR2_(request,env,{key,object});
  }
  return new Response("Illustration de carte introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
}

/* Illustrations de la page Magie du sang (Norman, 2026-10-11) : fichiers déposés dans R2 sous idle/bloodmagic/ (ex. BloodMagicSucon.webp) */
async function bloodMagicImage_(request,env,url){
  const nom=String(url.searchParams.get("name")||"").trim();
  if(!/^[A-Za-z0-9_.\/-]{1,120}$/.test(nom)||nom.includes("..")||nom.startsWith("/")||nom.includes("//")){
    return new Response("Image Magie du sang invalide",{status:400,headers:{"cache-control":"no-store"}});
  }
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.get!=="function"){
    return new Response("Média Magie du sang indisponible",{status:503,headers:{"cache-control":"no-store"}});
  }
  const key="idle/bloodmagic/"+nom;
  const object=await env.SOREAL_R2.get(key);
  if(!object){
    return new Response("Image Magie du sang introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
  }
  return reponseObjetR2_(request,env,{key,object});
}

async function debugListeR2_(request,env,url){
  /*
   * 2026-09-23 (audit) : accessible sans la moindre authentification --
   * n'importe qui pouvait énumérer toute l'arborescence du stockage R2
   * (jusqu'à 5000 clés). Outil de diagnostic manuel uniquement (aucun
   * appelant frontend, confirmé par recherche exhaustive) : même clé
   * interne que idleCallV1 (idle-worker-entry-v1.js), déjà provisionnée
   * comme secret Cloudflare réel.
   */
  const internalKey=String(env.SOREAL_IDLE_INTERNAL_KEY||"");
  const suppliedKey=String(request.headers.get("x-soreal-idle-internal-key")||"");
  if(!internalKey||!cleInterneEgaleV1_(suppliedKey,internalKey)){
    return new Response("Non autorisé",{status:401,headers:{"cache-control":"no-store"}});
  }
  const prefix=String(url.searchParams.get("prefix")||"").trim();
  if(!prefix.startsWith("idle/"))return new Response("Prefix invalide",{status:400,headers:{"cache-control":"no-store"}});
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.list!=="function"){
    return new Response("R2 indisponible",{status:503,headers:{"cache-control":"no-store"}});
  }
  let objects=[],cursor=undefined;
  do{
    const opts={prefix,limit:1000};
    if(cursor)opts.cursor=cursor;
    const listed=await env.SOREAL_R2.list(opts);
    if(listed&&Array.isArray(listed.objects))objects=objects.concat(listed.objects.map(o=>({key:o.key,size:o.size})));
    cursor=listed&&listed.truncated&&listed.cursor?listed.cursor:undefined;
  }while(cursor&&objects.length<5000);
  return Response.json({ok:true,count:objects.length,objects:objects.sort((a,b)=>a.key.localeCompare(b.key))},{headers:{"cache-control":"no-store"}});
}

/* Dos des cartes de boss (Norman, 2026-10-28) : UNE seule image pour toutes les cartes, idle/backgrounds/MagicCardBack.webp (dossier hors de idle/backgrounds/adventure/, jamais pris pour un fond de zone). */
async function carteDos_(request,env){
  const cle="idle/backgrounds/MagicCardBack.webp";
  if(typeof env.SOREAL_R2.get!=="function")return new Response("Dos de carte indisponible",{status:503,headers:{"cache-control":"no-store"}});
  if(!(await env.SOREAL_R2.get(cle)))return new Response("Dos de carte introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
  return reponseObjetR2_(request,env,{key:cle});
}

/* Apparences du chat de la Garderie (2026-10-31) : idle/garderie-skins/<id>.webp, id en liste blanche (idle-daycare-skins-v1.js). Cosm�tique : la possession n'est pas v�rifi�e ici, comme les autres m�dias. */
async function garderieSkin_(request,env,url){
  const id=String(url.searchParams.get("id")||"").trim();
  if(!IDLE_DAYCARE_SKIN_IDS_V1.includes(id))return new Response("Apparence introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
  const cle="idle/garderie-skins/"+id+".webp";
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.get!=="function")return new Response("Apparence indisponible",{status:503,headers:{"cache-control":"no-store"}});
  if(!(await env.SOREAL_R2.get(cle)))return new Response("Apparence introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
  return reponseObjetR2_(request,env,{key:cle});
}

/* Chats du Troll Challenge (Norman, 2026-11-02) : le troll du chaton montre les images de idle/garderie-skins/TrollChallenge/ (R2). Liste JSON des noms, puis une image par nom ; noms plats uniquement, extensions d'image seulement : jamais un acces R2 arbitraire. */
const TROLL_CHATS_DOSSIER_V1="idle/garderie-skins/TrollChallenge/";
const TROLL_CHATS_EXTENSIONS_V1=/\.(webp|png|jpe?g|gif|avif)$/i;
async function trollChatsListe_(request,env){
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.list!=="function"){
    return Response.json({ok:false,noms:[]},{status:503,headers:{"cache-control":"no-store"}});
  }
  const liste=await env.SOREAL_R2.list({prefix:TROLL_CHATS_DOSSIER_V1,limit:200});
  const noms=(liste.objects||[]).map(o=>String(o.key||"").slice(TROLL_CHATS_DOSSIER_V1.length)).filter(n=>n&&!n.includes("/")&&TROLL_CHATS_EXTENSIONS_V1.test(n)).sort();
  return Response.json({ok:true,noms},{headers:mediaHeaders_({},300)});
}
async function trollChatImage_(request,env,url){
  const nom=String(url.searchParams.get("f")||"");
  if(!nom||nom.includes("/")||nom.includes("\\")||nom.includes("..")||!TROLL_CHATS_EXTENSIONS_V1.test(nom))return new Response("Chat introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
  const cle=TROLL_CHATS_DOSSIER_V1+nom;
  if(!env.SOREAL_R2||typeof env.SOREAL_R2.get!=="function")return new Response("Chat indisponible",{status:503,headers:{"cache-control":"no-store"}});
  if(!(await env.SOREAL_R2.get(cle)))return new Response("Chat introuvable",{status:404,headers:{"cache-control":"public, max-age=60"}});
  return reponseObjetR2_(request,env,{key:cle});
}

export async function traiterRequeteIdleMedia(request,env){
  const url=new URL(request.url);
  const routes=new Set([
    "/api/idle/media/adventure-zone",
    "/api/idle/media/ambient-list",
    "/api/idle/media/ambient",
    "/api/idle/media/avatar",
    "/api/idle/media/item",
    "/api/idle/media/mob",
    "/api/idle/media/safe-zone",
    "/api/idle/media/boost",
    "/api/idle/media/boss",
    "/api/idle/media/titan",
    "/api/idle/media/player",
    "/api/idle/media/banner",
    "/api/idle/media/bloodmagic",
    "/api/idle/media/card",
    "/api/idle/media/card-back",
    "/api/idle/media/garderie-skin",
    "/api/idle/media/troll-chats",
    "/api/idle/media/troll-chat",
    "/api/idle/media/ygg",
    "/api/idle/media/roster",
    "/api/idle/media/shared",
    "/api/idle/media/story",
    "/api/idle/media/story-image",
    "/api/idle/media/voice",
    "/api/idle/media/piper-model.onnx",
    "/api/idle/media/piper-model.onnx.json",
    "/api/idle/media/debug-list"
  ]);
  if(!routes.has(url.pathname))return null;
  if(request.method!=="GET"&&request.method!=="HEAD"){
    return new Response("Méthode non autorisée",{status:405,headers:{allow:"GET, HEAD","cache-control":"no-store"}});
  }
  if(url.pathname==="/api/idle/media/debug-list")return debugListeR2_(request,env,url);
  if(url.pathname==="/api/idle/media/ambient-list")return ambianceListe_(request,env);
  if(url.pathname==="/api/idle/media/ambient")return ambianceFichier_(request,env,url);
  if(url.pathname===IDLE_PIPER_MODEL_ROUTE_V1||url.pathname===IDLE_PIPER_MODEL_CONFIG_ROUTE_V1)return piperModelProxy_(request,url);
  if(url.pathname==="/api/idle/media/avatar")return avatarProxy_(request,url,env);
  if(url.pathname==="/api/idle/media/item")return itemSet_(request,env,url);
  if(url.pathname==="/api/idle/media/mob")return adventureMob_(request,env,url);
  if(url.pathname==="/api/idle/media/safe-zone")return adventureSafeZone_(request,env,url);
  if(url.pathname==="/api/idle/media/boost")return boostImage_(request,env,url);
  if(url.pathname==="/api/idle/media/boss")return bossImage_(request,env,url);
  if(url.pathname==="/api/idle/media/titan")return titanImage_(request,env,url);
  if(url.pathname==="/api/idle/media/player")return playerImage_(request,env,url);
  if(url.pathname==="/api/idle/media/banner")return bannerImage_(request,env,url);
  if(url.pathname==="/api/idle/media/bloodmagic")return bloodMagicImage_(request,env,url);
  if(url.pathname==="/api/idle/media/card")return carteImage_(request,env,url);
  if(url.pathname==="/api/idle/media/card-back")return carteDos_(request,env);
  if(url.pathname==="/api/idle/media/garderie-skin")return garderieSkin_(request,env,url);
  if(url.pathname==="/api/idle/media/troll-chats")return trollChatsListe_(request,env);
  if(url.pathname==="/api/idle/media/troll-chat")return trollChatImage_(request,env,url);
  if(url.pathname==="/api/idle/media/ygg")return yggImage_(request,env,url);
  if(url.pathname==="/api/idle/media/story")return storyImage_(request,env,url);
  if(url.pathname==="/api/idle/media/story-image")return storyImageFichier_(request,env,url);
  if(url.pathname==="/api/idle/media/voice")return voixHistoire_(request,env,url);
  if(url.pathname==="/api/idle/media/roster")return idleItopodRosterReponseV1(request,env);
  if(url.pathname==="/api/idle/media/shared")return idleItopodImagePartageeV1(request,env,url);
  return adventureZone_(request,env,url);
}

/* Audit 2026-11-14 : comparaison de la cle interne en temps constant (pas de fuite de la longueur du prefixe commun). */
function cleInterneEgaleV1_(a,b){const x=String(a||""),y=String(b||"");let d=x.length^y.length;const n=Math.max(x.length,y.length);for(let i=0;i<n;i++)d|=(x.charCodeAt(i)||0)^(y.charCodeAt(i)||0);return d===0;}
