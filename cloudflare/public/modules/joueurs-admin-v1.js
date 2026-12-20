/*
 * SOREAL IDLE — « Joueurs » (administrateur seul, menu Admin) : qui a joué au jeu, en trois catégories (Norman, 2026-12-20) :
 *   Ouvriers de Soreal ; joueurs qui ont relié leur compte Google (pseudo + adresse) ; joueurs sans adresse (pseudo seulement).
 * Lecture seule : GET /api/v1/admin/joueurs (jeton de session, vérifié administrateur par le serveur ; un autre joueur reçoit 403 et ne télécharge même pas ce module, groupe « admin »).
 * Fenêtre à part (hors de #app), comme « EXP des joueurs » : le rendu complet du jeu remplace #app en continu.
 */
(function(){
'use strict';
if(window.__SOREAL_IDLE_JOUEURS_ADMIN_V1__)return;

var ID='soreal-idle-joueurs-admin-v1';

function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function acces(){var a=window.__SOREAL_IDLE_APK_CONNEXION_V1__;try{return a&&a.acces?a.acces():null;}catch(e){return null;}}
function jeton(){
  var a=acces();if(a&&a.jeton)return String(a.jeton);
  try{var s=sessionStorage.getItem('soreal_idle_session_v1');if(s)return String(s);}catch(e){}
  try{var g=JSON.parse(localStorage.getItem('soreal_idle_google_session_v1')||'null');if(g&&g.token)return String(g.token);}catch(e){}
  try{return String(localStorage.getItem('horsligne_soreal_jeton_v1')||'');}catch(e){return '';}
}
function lire(){
  var a=acces(),t=jeton();
  if(!t)return Promise.resolve({ok:false,message:'Session introuvable : rouvre le jeu.'});
  return fetch((a?a.base:'')+'/api/v1/admin/joueurs',{headers:{authorization:'Bearer '+t}})
    .then(function(r){return r.json().catch(function(){return {ok:false,message:'Réponse illisible.'};});})
    .catch(function(){return {ok:false,message:'Pas de connexion au serveur : réessaie plus tard.'};});
}

/* Pas de feuille injectée (audit d'architecture) : la fenêtre porte ses styles en attributs. */
var S_FOND="position:fixed;inset:0;z-index:100002;background:rgba(4,8,18,.78);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box";
var S_BOITE="width:min(560px,100%);max-height:100%;overflow:auto;background:#182236;border:1px solid rgba(166,188,229,.25);border-radius:16px;padding:16px;color:#eef4fc;font:15px/1.4 system-ui,sans-serif";
var S_LIGNE="padding:6px 8px;border-radius:8px;background:#0e1626;margin:3px 0;word-break:break-word";
var S_PETIT="color:#8fa3c9";
var S_BOUTON="padding:10px 16px;border-radius:10px;border:1px solid rgba(166,188,229,.3);background:#22314d;color:#eef4fc;font:600 14px system-ui,sans-serif;cursor:pointer";

function groupe(titre,lignes,rendre){
  return '<h4 style="margin:14px 0 6px;font-size:15px;color:#9ec3ff">'+esc(titre)+' ('+lignes.length+')</h4>'+(lignes.length?lignes.map(function(x){return '<div style="'+S_LIGNE+'">'+rendre(x)+'</div>';}).join(''):'<div style="'+S_PETIT+'">Personne pour l’instant.</div>');
}
function contenu(res){
  if(!(res&&res.ok))return '<div style="'+S_PETIT+'">'+esc((res&&res.message)||'Lecture impossible.')+'</div>';
  return groupe('Ouvriers de Soreal',res.ouvriers||[],function(x){return esc(x.nom)+(x.pseudo?' <small style="'+S_PETIT+'">· pseudo '+esc(x.pseudo)+'</small>':'');})+
    groupe('Compte Google relié',res.google||[],function(x){return esc(x.nom)+' <small style="'+S_PETIT+'">— '+esc(x.email)+'</small>';})+
    groupe('Sans adresse (pseudo seulement)',res.invites||[],function(x){return esc(x.nom);});
}

function ouvrir(){
  var ancien=document.getElementById(ID);if(ancien)ancien.remove();
  var f=document.createElement('div');
  f.id=ID;
  f.style.cssText=S_FOND;
  f.innerHTML='<div style="'+S_BOITE+'"><h3 style="margin:0 0 6px;font-size:18px">👥 Joueurs</h3><div id="'+ID+'-liste" style="'+S_PETIT+'">Lecture…</div><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button type="button" style="'+S_BOUTON+'" id="'+ID+'-maj">Actualiser</button><button type="button" style="'+S_BOUTON+'" id="'+ID+'-fermer">Fermer</button></div></div>';
  document.body.appendChild(f);
  var liste=document.getElementById(ID+'-liste');
  function charger(){liste.textContent='Lecture…';lire().then(function(res){liste.innerHTML=contenu(res);});}
  document.getElementById(ID+'-fermer').addEventListener('click',function(){f.remove();});
  document.getElementById(ID+'-maj').addEventListener('click',charger);
  f.addEventListener('click',function(e){if(e.target===f)f.remove();});
  charger();
}

/* Carte du menu Admin. */
function pageHtml(){
  return '<div class="soreal-idle-section-v8">'+
    '<div class="soreal-idle-window-title-v31">👥 Joueurs</div>'+
    '<div style="font-size:14px;color:#8b93ab;margin-bottom:10px">Qui a joué : ouvriers de Soreal, joueurs au compte Google relié (pseudo et adresse), joueurs sans adresse (pseudo seul).</div>'+
    '<button type="button" class="soreal-idle-expand-button-v25" onclick="window.__SOREAL_IDLE_JOUEURS_ADMIN_V1__.ouvrir()">👥 Voir les joueurs</button>'+
  '</div>';
}

window.__SOREAL_IDLE_JOUEURS_ADMIN_V1__={ouvrir:ouvrir,pageHtml:pageHtml,contenu:contenu};
})();
