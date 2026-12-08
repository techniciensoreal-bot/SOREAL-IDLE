/*
 * SOREAL IDLE — BASIC TRAINING V41.1
 *
 * Boucle d'entraînement inspirée du modèle NGU :
 * - l'énergie est allouée, jamais consommée ;
 * - une barre plafonne à 50 niveaux/s ;
 * - Energy Power n'affecte PAS Basic Training ;
 * - le cap reste fixe pendant le run ;
 * - les niveaux du run préparent le prochain cap ;
 * - la réduction n'est appliquée qu'à la Renaissance ;
 * - maximum 10 % de réduction de cap par Renaissance ;
 * - les niveaux repartent à zéro à la Renaissance.
 */

import { PLAFOND_HORS_LIGNE_SECONDES_V1 } from "./idle-hors-ligne-v1.js";

/* baseValue : tableau _trainFactor du constructeur de Training (build 1260, lu dans le code du jeu) : 150, 1000, 5000, 20000, 80000, 250000 (une sauvegarde très ancienne garde 2000, 10000, 50000, 200000). */
export const BASIC_TRAINING_V411=Object.freeze({
  version:411,
  maxLevelsPerSecond:50,
  naturalAttack:100,
  naturalDefense:100,
  skills:Object.freeze([
    Object.freeze({
      id:"attaque_passive",
      group:"attack",
      name:"Attaque passive",
      baseCap:2500,
      baseValue:150,
      prerequisite:null,
      prerequisiteLevel:0
    }),
    Object.freeze({
      id:"attaque_reguliere",
      group:"attack",
      name:"Attaque régulière",
      baseCap:15000,
      baseValue:1000,
      prerequisite:"attaque_passive",
      prerequisiteLevel:5000
    }),
    Object.freeze({
      id:"attaque_renforcee",
      group:"attack",
      name:"Attaque puissante",
      baseCap:30000,
      baseValue:5000,
      prerequisite:"attaque_reguliere",
      prerequisiteLevel:10000
    }),
    Object.freeze({
      id:"contre_palette",
      group:"attack",
      name:"Parade",
      baseCap:50000,
      baseValue:20000,
      prerequisite:"attaque_renforcee",
      prerequisiteLevel:15000
    }),
    Object.freeze({
      id:"percee_quai",
      group:"attack",
      name:"Attaque perçante",
      baseCap:70000,
      baseValue:80000,
      prerequisite:"contre_palette",
      prerequisiteLevel:20000
    }),
    Object.freeze({
      id:"ultime_soreal",
      group:"attack",
      name:"Attaque ultime",
      baseCap:100000,
      baseValue:250000,
      prerequisite:"percee_quai",
      prerequisiteLevel:25000
    }),

    Object.freeze({
      id:"blocage",
      group:"defense",
      name:"Blocage",
      baseCap:2500,
      baseValue:150,
      prerequisite:null,
      prerequisiteLevel:0
    }),
    Object.freeze({
      id:"defense_renforcee",
      group:"defense",
      name:"Bonus défensif",
      baseCap:15000,
      baseValue:1000,
      prerequisite:"blocage",
      prerequisiteLevel:5000
    }),
    Object.freeze({
      id:"recuperation",
      group:"defense",
      name:"Soin",
      baseCap:30000,
      baseValue:5000,
      prerequisite:"defense_renforcee",
      prerequisiteLevel:10000
    }),
    Object.freeze({
      id:"boost_offensif",
      group:"defense",
      name:"Bonus offensif",
      baseCap:50000,
      baseValue:20000,
      prerequisite:"recuperation",
      prerequisiteLevel:15000
    }),
    Object.freeze({
      id:"charge_logistique",
      group:"defense",
      name:"Charge",
      baseCap:70000,
      baseValue:80000,
      prerequisite:"boost_offensif",
      prerequisiteLevel:20000
    }),
    Object.freeze({
      id:"ultime_logistique",
      group:"defense",
      name:"Bonus ultime",
      baseCap:100000,
      baseValue:250000,
      prerequisite:"charge_logistique",
      prerequisiteLevel:25000
    })
  ])
});

function num(v,d=0){
  const n=Number(v);
  return Number.isFinite(n)?n:Number(d||0);
}

function int(v,d=0){
  return Math.max(0,Math.floor(num(v,d)));
}

export function createBasicTrainingStateV411(now=Date.now()){
  const skills={};

  for(const def of BASIC_TRAINING_V411.skills){
    skills[def.id]={
      level:0,
      progress:0,
      allocation:0,
      cap:def.baseCap
    };
  }

  return {
    version:BASIC_TRAINING_V411.version,
    lastUpdateMs:Math.max(0,num(now,Date.now())),
    skills
  };
}

export function normalizeBasicTrainingStateV411(raw,now=Date.now()){
  if(
    !raw ||
    typeof raw!=="object" ||
    Number(raw.version)!==BASIC_TRAINING_V411.version
  ){
    return createBasicTrainingStateV411(now);
  }

  const out=createBasicTrainingStateV411(now);
  out.lastUpdateMs=Math.max(0,num(raw.lastUpdateMs,now));

  const src=
    raw.skills&&
    typeof raw.skills==="object"
      ?raw.skills
      :{};

  for(const def of BASIC_TRAINING_V411.skills){
    const x=
      src[def.id]&&
      typeof src[def.id]==="object"
        ?src[def.id]
        :{};

    out.skills[def.id]={
      level:int(x.level,0),
      progress:Math.max(
        0,
        Math.min(
          0.999999999,
          num(x.progress,0)
        )
      ),
      allocation:int(x.allocation,0),
      cap:Math.max(
        1,
        int(x.cap,def.baseCap)
      )
    };
  }

  return out;
}

export function isBasicTrainingSkillUnlockedV411(
  state,
  defOrId
){
  const def=
    typeof defOrId==="string"
      ?BASIC_TRAINING_V411.skills.find(
          x=>x.id===defOrId
        )
      :defOrId;

  if(!def)return false;
  if(!def.prerequisite)return true;

  const previous=
    state&&
    state.skills
      ?state.skills[def.prerequisite]
      :null;

  return Boolean(
    previous&&
    /* Lu dans le jeu (OffenseTraining::locked 4349 : verrouillé tant que niveau précédent <= id x 5000) : il faut STRICTEMENT plus (audit IL 2026-11-20). */
    int(previous.level,0)>
      int(def.prerequisiteLevel,0)
  );
}

/*
 * 2026-09-23 (audit NGU) : wiki "Basic Training" / "Advanced Training" --
 * Double Basic Training (perk ITOPOD), Super Advanced Beast Training!
 * (quirk) et "I wish Basic Training was EVEN FASTER >:)" (souhait) ajoutent
 * CHACUN un niveau à chaque remplissage de barre : niveaux par barre = 1 + les
 * trois bonus (jusqu'à 4).
 */
export function levelsPerFillBasicTrainingV411(bonuses){
  const b=bonuses&&typeof bonuses==="object"?bonuses:{};
  return 1+
    (b.doubleBasicTraining?1:0)+
    Math.max(0,int(b.quirkExtraLevels,0))+
    Math.max(0,int(b.wishExtraLevels,0));
}

export function levelsPerSecondForBasicTrainingSkillV411(
  allocation,
  cap,
  levelsPerFill=1
){
  const a=Math.max(0,num(allocation,0));
  const c=Math.max(1,num(cap,1));

  /*
   * Lu dans le code du jeu (OffenseTraining::updateOffenseTraining, build 1260, 2026-11-15) : à chaque tick la barre gagne énergie / cap ; à 1 elle donne UN remplissage (levelsPerFill niveaux) et repart de 0 ; avec
   * une énergie >= cap : un remplissage par tick. Un remplissage tous les ceil(cap / énergie) ticks : 50 / ceil(cap / énergie) remplissages par seconde.
   */
  if(a<=0)return 0;
  const ticksParRemplissage=a>=c?1:Math.max(1,Math.ceil(c/a-1e-9));
  return Math.max(1,num(levelsPerFill,1))*
    BASIC_TRAINING_V411.maxLevelsPerSecond/
    ticksParRemplissage;
}

/*
 * La réduction est préparée par les niveaux du run.
 * 10 000 niveaux = réduction maximale de 10 %.
 * Elle est seulement appliquée à la Renaissance.
 *
 * Le -1 lorsque la compétence a réellement progressé permet aux caps très
 * bas d'atteindre 1 proprement sans asymptote d'arrondi.
 */
/* Rang de la compétence dans son groupe (attaque ou défense) : 0 à 5, comme l'indice du jeu. */
function rangDansGroupeV411(def){
  return BASIC_TRAINING_V411.skills.filter(x=>x.group===def.group).findIndex(x=>x.id===def.id);
}

export function nextBasicTrainingCapV411(
  currentCap,
  levelsThisRun,
  skillIndex=0
){
  /*
   * Lu dans le code du jeu (Rebirth::resetTraining, build 1260, 2026-11-15) : pour la compétence de rang i (0 à 5, attaque comme défense) et son niveau ENTIER n :
   * r = (long)(1 + (n - 500 x i)^1,2 / 500 x (cap / 1000)) ; r >= 1 ; r <= cap / 10 + 1 (division entière) ; nouveau cap = cap - r s'il reste plus de 1, sinon 1. (n < 500 x i : la puissance
   * est NaN, donc r = 1.)
   */
  const cap=Math.max(1,int(currentCap,1));
  const n=Math.max(0,Math.floor(num(levelsThisRun,0)));
  const i=Math.max(0,int(skillIndex,0));
  let r=n>500*i?Math.trunc(1+Math.pow(n-500*i,1.2)/500*(cap/1000)):1;
  if(!(r>=1))r=1;
  r=Math.min(r,Math.trunc(cap/10)+1);
  return cap-r>1?cap-r:1;
}

export function advanceBasicTrainingSkillV411(
  skill,
  seconds,
  levelsPerFill=1
){
  const source=
    skill&&
    typeof skill==="object"
      ?skill
      :{};

  const allocation=int(source.allocation,0);
  const cap=Math.max(1,int(source.cap,1));
  const secondsSafe=Math.max(0,num(seconds,0));
  const lpf=Math.max(1,num(levelsPerFill,1));

  /* `progress` = fraction du REMPLISSAGE en cours ; un remplissage donne `levelsPerFill` niveaux d'un coup (lu dans le jeu). */
  const remplissagesParSeconde=levelsPerSecondForBasicTrainingSkillV411(allocation,cap,lpf)/lpf;
  const total=
    Math.max(
      0,
      Math.min(
        0.999999999,
        num(source.progress,0)
      )
    )+
    remplissagesParSeconde*secondsSafe;
  const remplissages=Math.floor(total+1e-9);

  return {
    level:Math.max(0,int(source.level,0)+remplissages*lpf),
    progress:Math.max(
      0,
      Math.min(
        0.999999999,
        total-remplissages
      )
    ),
    allocation,
    cap
  };
}

/*
 * Training Auto Advance (wiki « Experience » > Misc, 300 EXP, et « Basic
 * Training » > Related Purchases) : « Automatically allocates energy each
 * time a skill is unlocked while leaving the necessary cap for each skill. »
 *
 * Relu dans le jeu (2026-12-08 : updateOffenseTraining 4352, autoAdvance 4361) : tant que la suivante est ouverte, TOUT surplus de la
 * prérequise au-delà de son cap lui passe, à chaque tick (pas seulement à l'instant du déblocage) ; la prérequise garde exactement son cap,
 * donc sa vitesse reste maximale. L'énergie inactive n'est jamais prise : le total alloué ne change pas. Le transfert se fait en cascade.
 * La nouvelle compétence ne progresse qu'à partir de l'instant de son
 * déblocage (calculé à partir de la vitesse constante de sa prérequise).
 */
export function advanceBasicTrainingStateV411(
  raw,
  now,
  /* Valeur de repli seulement (Norman, 2026-09-27, correctif docs/HORS-LIGNE.md point 3) : le vrai plafond vient
     toujours de l'appelant (CONFIG_SOREAL_IDLE.PROGRESSION_HORS_LIGNE_MAX_SECONDES, 30 jours, comme le reste du
     jeu) ; alignée sur la même valeur pour ne jamais réintroduire silencieusement l'ancien plafond de 12 h. */
  maxOfflineSeconds=PLAFOND_HORS_LIGNE_SECONDES_V1,
  levelsPerFill=1,
  options={}
){
  if(options&&options.autoAdvance){
    return advanceBasicTrainingStateAutoV411_(
      raw,
      now,
      maxOfflineSeconds,
      levelsPerFill
    );
  }

  const current=Math.max(0,num(now,Date.now()));
  const state=normalizeBasicTrainingStateV411(raw,current);

  const elapsedMs=
    Math.max(
      0,
      current-
      Math.max(
        0,
        num(state.lastUpdateMs,current)
      )
    );

  const seconds=
    Math.min(
      Math.max(0,num(maxOfflineSeconds,0)),
      elapsedMs/1000
    );

  for(const def of BASIC_TRAINING_V411.skills){
    if(
      !isBasicTrainingSkillUnlockedV411(
        state,
        def
      )
    ){
      state.skills[def.id].allocation=0;
      continue;
    }

    state.skills[def.id]=
      advanceBasicTrainingSkillV411(
        state.skills[def.id],
        seconds,
        levelsPerFill
      );
  }

  state.lastUpdateMs=current;

  return {
    state,
    elapsedSeconds:seconds
  };
}

/* Training Auto Advance (jeu 4361) : l'énergie de la prérequise au-delà de son cap passe à la compétence suivante. */
function transfererSurplusBasicTrainingV1_(prev,skill){
  const surplus=Math.max(0,int(prev.allocation,0)-Math.max(1,int(prev.cap,1)));
  if(surplus<=0)return;
  prev.allocation=int(prev.allocation,0)-surplus;
  skill.allocation=int(skill.allocation,0)+surplus;
}

function advanceBasicTrainingStateAutoV411_(
  raw,
  now,
  maxOfflineSeconds,
  levelsPerFill
){
  const current=Math.max(0,num(now,Date.now()));
  const state=normalizeBasicTrainingStateV411(raw,current);

  const elapsedMs=
    Math.max(
      0,
      current-
      Math.max(
        0,
        num(state.lastUpdateMs,current)
      )
    );

  const seconds=
    Math.min(
      Math.max(0,num(maxOfflineSeconds,0)),
      elapsedMs/1000
    );

  /* id -> { start (s dans la fenêtre), x0 (niveau au départ), rate (niv/s) } */
  const timeline={};

  for(const def of BASIC_TRAINING_V411.skills){
    const skill=state.skills[def.id];
    let start=0;

    if(def.prerequisite){
      const p=timeline[def.prerequisite];
      const prev=state.skills[def.prerequisite];
      const needed=int(def.prerequisiteLevel,0);

      if(!p||int(prev.level,0)<=needed){
        skill.allocation=0;
        continue;
      }

      /* Le déblocage est STRICT (OffenseTraining::locked, méthode 4349 : verrouillé tant que niveau <= id x 5000) : la compétence s'ouvre au niveau needed + 1. */
      const ouverture=needed+1;
      if(p.x0<ouverture){
        /* Déblocage pendant la fenêtre : la compétence ne progresse qu'à partir de cet instant. */
        start=Math.min(
          seconds,
          p.start+(p.rate>0?(ouverture-p.x0)/p.rate:0)
        );
      }
      transfererSurplusBasicTrainingV1_(prev,skill);
    }

    timeline[def.id]={
      start,
      x0:int(skill.level,0)+Math.max(0,Math.min(0.999999999,num(skill.progress,0))),
      rate:levelsPerSecondForBasicTrainingSkillV411(
        skill.allocation,
        skill.cap,
        levelsPerFill
      )
    };

    state.skills[def.id]=
      advanceBasicTrainingSkillV411(
        skill,
        Math.max(0,seconds-start),
        levelsPerFill
      );
  }

  state.lastUpdateMs=current;

  return {
    state,
    elapsedSeconds:seconds
  };
}

export function rebirthBasicTrainingStateV411(
  raw,
  now=Date.now()
){
  const before=
    normalizeBasicTrainingStateV411(
      raw,
      now
    );

  const after=
    createBasicTrainingStateV411(
      now
    );

  for(const def of BASIC_TRAINING_V411.skills){
    const oldSkill=before.skills[def.id];

    after.skills[def.id].cap=
      nextBasicTrainingCapV411(
        oldSkill.cap,
        oldSkill.level,
        rangDansGroupeV411(def)
      );
  }

  return after;
}

/* Défi Troll (Character::removeAllEnergy) : l'énergie placée dans l'Entraînement de base est prise aussi. Le moteur NGU compte les reprises ; chaque nouvelle reprise vide les placements ici. */
export function repriseEnergieTrollBasicV1(stats){
  if(!stats||!stats.metaNgu)return;
  const n=int(stats.metaNgu.challenge&&stats.metaNgu.challenge.troll&&stats.metaNgu.challenge.troll.reprises,0);
  if(n>int(stats.trollReprisesVues,0)&&stats.entrainementBase&&stats.entrainementBase.skills){
    for(const skill of Object.values(stats.entrainementBase.skills))if(skill)skill.allocation=0;
  }
  if(n>0||stats.trollReprisesVues)stats.trollReprisesVues=n;
}

export function totalBasicTrainingAllocationV411(raw){
  const state=
    normalizeBasicTrainingStateV411(
      raw,
      Date.now()
    );

  return BASIC_TRAINING_V411.skills.reduce(
    (sum,def)=>
      sum+
      (
        isBasicTrainingSkillUnlockedV411(
          state,
          def
        )
          ?int(
              state.skills[def.id].allocation,
              0
            )
          :0
      ),
    0
  );
}

export function deriveBasicTrainingStatsV411(raw){
  const state=
    normalizeBasicTrainingStateV411(
      raw,
      Date.now()
    );

  let attack=
    BASIC_TRAINING_V411.naturalAttack;

  let defense=
    BASIC_TRAINING_V411.naturalDefense;

  let attackLevels=0;
  let defenseLevels=0;

  for(const def of BASIC_TRAINING_V411.skills){
    const skill=state.skills[def.id];

    /*
     * 2026-09-23 (audit NGU) : la formule du wiki ("Basic Training" :
     * "bonus equal to Level^1.3 x BaseValue") s'applique au niveau ENTIER,
     * comme dans le vrai jeu. La fraction de barre (skill.progress) ne
     * sert qu'à l'affichage de la barre : l'ajouter ici gonflait chaque
     * statistique de ~0,5 niveau par entraînement, donc deux parties
     * identiques ne donnaient jamais les mêmes chiffres.
     */
    const level=Math.max(0,int(skill.level,0));

    const contribution=
      Math.pow(
        level,
        1.3
      )*
      Math.max(
        0,
        num(def.baseValue,0)
      );

    if(def.group==="attack"){
      attackLevels+=level;
      attack+=contribution;
    }else{
      defenseLevels+=level;
      defense+=contribution;
    }
  }

  return {
    attackLevels,
    defenseLevels,
    attack:Math.max(100,attack),
    defense:Math.max(100,defense)
  };
}

export function applyBasicTrainingAllocationsV411(
  raw,
  desired,
  idleEnergy,
  totalEnergyCap,
  options={}
){
  const state=
    normalizeBasicTrainingStateV411(
      raw,
      Date.now()
    );

  const before=
    totalBasicTrainingAllocationV411(
      state
    );

  const budget=
    Math.max(
      0,
      Math.min(
        int(totalEnergyCap,0),
        int(idleEnergy,0)+before
      )
    );

  const req=
    desired&&
    typeof desired==="object"
      ?Object.assign({},desired)
      :{};

  let remaining=budget;

  /*
   * Training Auto Advance : l'écran déplace le surplus vers la compétence qu'il vient de débloquer quelques dixièmes de seconde AVANT le serveur. Le serveur la jugeait encore verrouillée,
   * remettait son énergie à zéro (l'énergie « avançait » à l'écran puis revenait dans l'énergie libre : Norman, 2026-10-05 « les points en trop n'avancent pas toujours à la ligne suivante »).
   * Tant que le serveur ne l'a pas débloquée, cette énergie reste sur la compétence PRÉREQUISE (le total alloué est le même) ; au vrai déblocage, le surplus au-delà du cap passe tout seul.
   */
  if(options&&options.autoAdvance){
    for(const def of BASIC_TRAINING_V411.skills){
      if(!def.prerequisite)continue;
      if(isBasicTrainingSkillUnlockedV411(state,def))continue;
      const voulu=Math.max(0,int(req[def.id],0));
      if(voulu<=0)continue;
      const prerequis=BASIC_TRAINING_V411.skills.find(x=>x.id===def.prerequisite);
      if(!prerequis||!isBasicTrainingSkillUnlockedV411(state,prerequis))continue;
      const base=Object.prototype.hasOwnProperty.call(req,def.prerequisite)?Math.max(0,int(req[def.prerequisite],0)):int(state.skills[def.prerequisite].allocation,0);
      req[def.prerequisite]=base+voulu;
      req[def.id]=0;
    }
  }

  for(const def of BASIC_TRAINING_V411.skills){
    const skill=state.skills[def.id];

    if(
      !isBasicTrainingSkillUnlockedV411(
        state,
        def
      )
    ){
      skill.allocation=0;
      continue;
    }

    const wanted=
      Math.max(
        0,
        int(
          req[def.id],
          skill.allocation
        )
      );

    const assigned=
      Math.min(
        wanted,
        remaining
      );

    skill.allocation=assigned;
    remaining-=assigned;
  }

  /* Le surplus posé à la main avance lui aussi tout de suite (jeu 4352 : examiné à chaque tick). */
  if(options&&options.autoAdvance){
    for(const def of BASIC_TRAINING_V411.skills){
      if(!def.prerequisite||!isBasicTrainingSkillUnlockedV411(state,def))continue;
      transfererSurplusBasicTrainingV1_(state.skills[def.prerequisite],state.skills[def.id]);
    }
  }

  const after=
    totalBasicTrainingAllocationV411(
      state
    );

  return {
    state,
    idleEnergy:
      Math.max(
        0,
        budget-after
      ),
    allocated:after,
    budget
  };
}

export function basicTrainingSnapshotV411(
  raw,
  totalEnergyCap=0,
  idleEnergy=0,
  levelsPerFill=1
){
  const state=
    normalizeBasicTrainingStateV411(
      raw,
      Date.now()
    );

  const skills=
    BASIC_TRAINING_V411.skills.map(
      def=>{
        const skill=
          state.skills[def.id];

        const unlocked=
          isBasicTrainingSkillUnlockedV411(
            state,
            def
          );

        return {
          id:def.id,
          group:def.group,
          name:def.name,
          level:skill.level,
          progress:skill.progress,
          allocation:skill.allocation,
          cap:skill.cap,
          nextCap:
            nextBasicTrainingCapV411(
              skill.cap,
              skill.level,
              rangDansGroupeV411(def)
            ),
          maxReductionReached:
            nextBasicTrainingCapV411(
              skill.cap,
              skill.level,
              rangDansGroupeV411(def)
            )<=
            skill.cap-(Math.trunc(skill.cap/10)+1),
          levelsPerSecond:
            unlocked
              ?levelsPerSecondForBasicTrainingSkillV411(
                  skill.allocation,
                  skill.cap,
                  levelsPerFill
                )
              :0,
          unlocked,
          prerequisite:def.prerequisite,
          prerequisiteLevel:def.prerequisiteLevel,
          baseCap:def.baseCap,
          baseValue:def.baseValue
        };
      }
    );

  const allocated=
    totalBasicTrainingAllocationV411(
      state
    );

  const derived=
    deriveBasicTrainingStatsV411(
      state
    );

  return {
    version:BASIC_TRAINING_V411.version,
    maxLevelsPerSecond:
      BASIC_TRAINING_V411.maxLevelsPerSecond*
      Math.max(1,num(levelsPerFill,1)),
    levelsPerFill:Math.max(1,num(levelsPerFill,1)),
    energyPowerAffectsTraining:false,
    attack:derived.attack,
    defense:derived.defense,
    attackLevels:derived.attackLevels,
    defenseLevels:derived.defenseLevels,
    energy:{
      idle:Math.max(0,int(idleEnergy,0)),
      allocated,
      cap:Math.max(0,int(totalEnergyCap,0))
    },
    skills
  };
}
