/* ============================================================
   js/profile.js — Helpers + local profile: XP, levels, badges, streak, saving to this device (localStorage). Not an online account.
   Plain JavaScript, no build step. Load order is set in index.html.
   ============================================================ */
"use strict";
/* =====================================================================
   CyberShield — single-file learning platform
   Sections: 1) profile/storage  2) content data  3) router + views
             4) interactive tools  5) effects (particles, reveal, tilt)
   ===================================================================== */
var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function esc(s){ return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
function shuffle(arr){ var a=arr.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i];a[i]=a[j];a[j]=t; } return a; }
function todayKey(){ var d=new Date(); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); }

/* ---------- 1. Local profile (this device only — not an online account) ---------- */
var STORE_KEY = "cybershield_v1";
var profile = loadProfile();
function defaultProfile(){
  return { name:"", xp:0, completed:[], quizHistory:[], assessment:null,
           achievements:[], streak:0, lastDaily:"", checklist:[], simBest:{} };
}
function loadProfile(){
  try{
    var raw = localStorage.getItem(STORE_KEY);
    if(!raw) return defaultProfile();
    var p = JSON.parse(raw), d = defaultProfile();
    for(var k in d) if(p[k]===undefined) p[k]=d[k];
    return p;
  }catch(e){ return defaultProfile(); }
}
function saveProfile(){
  try{ localStorage.setItem(STORE_KEY, JSON.stringify(profile)); }catch(e){}
  document.getElementById("xpChip").textContent = "⚡ " + profile.xp + " XP";
}
function levelOf(xp){ return Math.floor(xp/200)+1; }
function levelProgress(xp){ return (xp%200)/200; }
var ACHIEVEMENTS = [
  ["first-lesson","🌱","First Step","Complete your first lesson"],
  ["five-lessons","📚","Bookworm","Complete 5 lessons"],
  ["fifteen-lessons","🎓","Cyber Scholar","Complete 15 lessons"],
  ["quiz-starter","🧠","Quiz Starter","Finish your first quiz"],
  ["quiz-master","🏆","Quiz Master","Score 80% or more in a quiz"],
  ["phishing-pro","🎣","Phishing Pro","Score 80% or more in the phishing simulator"],
  ["scam-spotter","🕵️","Scam Spotter","Finish the scam simulator with 6+ safe choices"],
  ["assessed","🛡️","Safety Assessed","Complete the Digital Safety Assessment"],
  ["daily","🔥","Daily Defender","Complete a daily challenge"],
  ["xp-500","⚡","500 XP Club","Earn 500 XP"],
  ["xp-1500","👑","Shield Legend","Earn 1,500 XP"]
];
function awardXp(amount, reason){
  profile.xp += amount;
  saveProfile();
  if(reason) toast("+"+amount+" XP", reason);
  checkAchievements();
}
function unlock(id){
  if(profile.achievements.indexOf(id) !== -1) return;
  profile.achievements.push(id); saveProfile();
  var a = ACHIEVEMENTS.filter(function(x){return x[0]===id;})[0];
  if(a){ toast(a[1]+" Achievement unlocked: "+a[2], a[3]);
    if(typeof Guardian !== "undefined") Guardian.onAchievement(a[2]); }
}
function checkAchievements(){
  if(profile.completed.length>=1) unlock("first-lesson");
  if(profile.completed.length>=5) unlock("five-lessons");
  if(profile.completed.length>=15) unlock("fifteen-lessons");
  if(profile.quizHistory.length>=1) unlock("quiz-starter");
  if(profile.quizHistory.some(function(q){return q.total && q.score/q.total>=0.8;})) unlock("quiz-master");
  if(profile.assessment) unlock("assessed");
  if(profile.xp>=500) unlock("xp-500");
  if(profile.xp>=1500) unlock("xp-1500");
}
function toast(title, body){
  var zone = document.getElementById("toastZone");
  var el = document.createElement("div");
  el.className = "toast";
  el.innerHTML = "<b>"+esc(title)+"</b><span>"+esc(body||"")+"</span>";
  zone.appendChild(el);
  setTimeout(function(){ el.classList.add("leaving"); setTimeout(function(){ el.remove(); },450); }, 4200);
}
