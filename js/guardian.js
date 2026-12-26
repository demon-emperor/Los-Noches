/* ============================================================
   js/guardian.js — Cyber Guardian companion: SVG skins, cursor eye/head tracking, gestures, expressions, speech, guide tour, modes.
   Plain JavaScript, no build step. Load order is set in index.html.
   ============================================================ */
/* =====================================================================
   6. Cyber Guardian — interactive character companion
   Modules: CharacterSettings · CharacterRenderer · CursorTracker
            ExpressionManager · AnimationManager · DialogueManager
            ContextAwareness · CharacterController (public: Guardian)
   Original SVG character with articulated joints (head, pupils,
   shoulders, elbows). Three skins share one rig. No external AI:
   dialogue is a built-in educational guidance system.
   ===================================================================== */
var Guardian = (function(){
"use strict";

/* ---------- CharacterSettings (persisted on this device) ---------- */
var SETTINGS_KEY = "cybershield_guardian_v1";
var settings = { seen:false, skin:"ghost", mode:"active", muted:false,
                 calm:false, hidden:false, minimized:false, pos:null };
try{
  var savedSettings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
  for(var sk in settings) if(savedSettings[sk] !== undefined) settings[sk] = savedSettings[sk];
}catch(e){}
function saveSettings(){
  try{ localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }catch(e){}
}
function isCalm(){ return settings.calm || reducedMotion; }
function canInterrupt(){ /* automatic dialogue allowed? */
  return settings.mode !== "quiet" && !settings.muted && !settings.hidden && !settings.minimized;
}

/* ---------- CharacterRenderer: builds the articulated SVG ---------- */
function skinLayers(){
  /* Body + head artwork per skin. Face (eyes/brows/mouth) and arms are
     shared overlays, so every skin uses the same animation rig. */
  return ''+
  '<g class="g-skin" data-skin="ghost">'+
    '<ellipse cx="100" cy="112" rx="62" ry="82" fill="rgba(56,189,248,.10)"/>'+
    '<path d="M100 24 C56 24 40 62 42 106 L45 172 q9 -15 18 0 q9 15 18 0 q9 -15 18 0 q9 15 18 0 q9 -15 18 0 q9 15 18 0 L158 106 C160 62 144 24 100 24 Z" '+
      'fill="rgba(56,189,248,.15)" stroke="#22d3ee" stroke-width="2.6" stroke-linejoin="round"/>'+
    '<path d="M62 58 C70 40 86 32 100 32" fill="none" stroke="rgba(186,230,253,.75)" stroke-width="4" stroke-linecap="round"/>'+
    '<ellipse cx="64" cy="96" rx="9" ry="5.5" fill="rgba(251,113,133,.38)"/>'+
    '<ellipse cx="136" cy="96" rx="9" ry="5.5" fill="rgba(251,113,133,.38)"/>'+
    '<path d="M100 128 l13 4.6 v8.4 c0 7.4 -5.4 12.4 -13 15.4 c-7.6 -3 -13 -8 -13 -15.4 v-8.4 Z" fill="rgba(34,211,238,.16)" stroke="#22d3ee" stroke-width="1.8" stroke-linejoin="round"/>'+
    '<path d="m93.5 141.5 4.6 4.6 8 -8.4" fill="none" stroke="#34d399" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'+
  '</g>'+
  '<g class="g-skin" data-skin="skeleton" style="display:none">'+
    '<path d="M58 66 C58 40 76 26 100 26 C124 26 142 40 142 66 C142 84 134 94 126 100 L126 116 L74 116 L74 100 C66 94 58 84 58 66 Z" '+
      'fill="rgba(191,219,254,.20)" stroke="#bae6fd" stroke-width="2.6" stroke-linejoin="round"/>'+
    '<path d="M84 104 v12 M94 106 v12 M104 106 v12 M114 104 v12" stroke="#bae6fd" stroke-width="2.2" stroke-linecap="round"/>'+
    '<path d="M100 84 l6 11 h-12 Z" fill="rgba(4,16,31,.85)" stroke="#7dd3fc" stroke-width="1.4" stroke-linejoin="round"/>'+
    '<path d="M100 122 v58" stroke="#bae6fd" stroke-width="4" stroke-linecap="round"/>'+
    '<path d="M66 132 q34 16 68 0 M62 148 q38 18 76 0 M66 164 q34 16 68 0" fill="none" stroke="#bae6fd" stroke-width="4" stroke-linecap="round"/>'+
    '<path d="M74 190 q26 -12 52 0 l-5 14 q-21 -9 -42 0 Z" fill="rgba(191,219,254,.18)" stroke="#bae6fd" stroke-width="2.4" stroke-linejoin="round"/>'+
    '<path d="M48 124 q14 -10 26 -4 M152 124 q-14 -10 -26 -4" fill="none" stroke="#22d3ee" stroke-width="3.4" stroke-linecap="round"/>'+
    '<circle cx="100" cy="140" r="7" fill="rgba(34,211,238,.25)" stroke="#22d3ee" stroke-width="1.8"/>'+
  '</g>'+
  '<g class="g-skin" data-skin="robot" style="display:none">'+
    '<path d="M100 34 V16" stroke="#7dd3fc" stroke-width="3.4" stroke-linecap="round"/>'+
    '<circle id="gAntennaTip" cx="100" cy="12" r="6" fill="#22d3ee"/>'+
    '<rect x="42" y="62" width="13" height="30" rx="6" fill="rgba(30,45,80,.9)" stroke="#38bdf8" stroke-width="2"/>'+
    '<rect x="145" y="62" width="13" height="30" rx="6" fill="rgba(30,45,80,.9)" stroke="#38bdf8" stroke-width="2"/>'+
    '<rect x="54" y="32" width="92" height="76" rx="22" fill="rgba(23,37,70,.92)" stroke="#22d3ee" stroke-width="2.6"/>'+
    '<rect x="64" y="44" width="72" height="52" rx="15" fill="#04101f" stroke="rgba(96,200,255,.5)" stroke-width="1.6"/>'+
    '<path d="M92 112 h16 v10 h-16 Z" fill="rgba(30,45,80,.9)" stroke="#38bdf8" stroke-width="1.8"/>'+
    '<rect x="64" y="122" width="72" height="62" rx="17" fill="rgba(23,37,70,.92)" stroke="#22d3ee" stroke-width="2.6"/>'+
    '<path d="M100 134 l12 4.2 v7.8 c0 6.8 -5 11.4 -12 14.2 c-7 -2.8 -12 -7.4 -12 -14.2 v-7.8 Z" fill="rgba(34,211,238,.18)" stroke="#22d3ee" stroke-width="1.8" stroke-linejoin="round"/>'+
    '<path d="m94 147 4.2 4.2 7.4 -7.8" fill="none" stroke="#34d399" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'+
    '<circle cx="78" cy="172" r="3.4" fill="#34d399"/><circle cx="100" cy="172" r="3.4" fill="#fbbf24"/><circle cx="122" cy="172" r="3.4" fill="#38bdf8"/>'+
    '<path d="M78 196 q22 12 44 0" fill="none" stroke="rgba(96,200,255,.65)" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 7"/>'+
  '</g>';
}
function armArtwork(side){ /* side: -1 left, +1 right; arm hangs downward from shoulder */
  var sx = side < 0 ? 54 : 146, ex = side < 0 ? 44 : 156, hx = side < 0 ? 40 : 160;
  var finger = function(dx,dy){ return 'M'+hx+' 190 l'+dx+' '+dy+' '; };
  return ''+
  '<g class="g-arm-skin" data-skin="ghost">'+
    '<path d="M'+sx+' 128 Q'+ex+' 148 '+(side<0?46:154)+' 162" fill="none" stroke="rgba(56,189,248,.55)" stroke-width="15" stroke-linecap="round"/>'+
    '<path d="M'+sx+' 128 Q'+ex+' 148 '+(side<0?46:154)+' 162" fill="none" stroke="#22d3ee" stroke-width="2.4" stroke-linecap="round" opacity=".8"/></g>'+
  '<g class="g-arm-skin" data-skin="skeleton" style="display:none">'+
    '<path d="M'+sx+' 126 L'+ex+' 158" stroke="#dbeafe" stroke-width="7" stroke-linecap="round"/>'+
    '<circle cx="'+sx+'" cy="126" r="7" fill="rgba(219,234,254,.9)"/><circle cx="'+ex+'" cy="158" r="6" fill="rgba(219,234,254,.9)"/></g>'+
  '<g class="g-arm-skin" data-skin="robot" style="display:none">'+
    '<path d="M'+sx+' 128 L'+ex+' 156" stroke="#334e7d" stroke-width="13" stroke-linecap="round"/>'+
    '<path d="M'+sx+' 128 L'+ex+' 156" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round"/>'+
    '<circle cx="'+sx+'" cy="128" r="8" fill="#16264a" stroke="#22d3ee" stroke-width="2"/></g>';
}
function forearmArtwork(side){
  var ex = side < 0 ? 44 : 156, hx = side < 0 ? 40 : 160;
  var f1 = side<0 ? -7 : 7;
  return ''+
  '<g class="g-arm-skin" data-skin="ghost">'+
    '<path d="M'+ex+' 158 Q'+(side<0?42:158)+' 176 '+hx+' 188" fill="none" stroke="rgba(56,189,248,.55)" stroke-width="13" stroke-linecap="round"/>'+
    '<circle cx="'+hx+'" cy="190" r="9" fill="rgba(125,211,252,.5)" stroke="#22d3ee" stroke-width="2"/>'+
    '<path d="M'+(hx+f1)+' 196 l'+f1+' 5 M'+hx+' 199 v6 M'+(hx-f1)+' 196 l'+(-f1)+' 5" stroke="#7dd3fc" stroke-width="2.6" stroke-linecap="round"/></g>'+
  '<g class="g-arm-skin" data-skin="skeleton" style="display:none">'+
    '<path d="M'+ex+' 158 L'+hx+' 186" stroke="#dbeafe" stroke-width="6" stroke-linecap="round"/>'+
    '<circle cx="'+hx+'" cy="189" r="7.5" fill="rgba(219,234,254,.92)"/>'+
    '<path d="M'+(hx+f1)+' 194 l'+f1+' 7 M'+hx+' 196 v8 M'+(hx-f1)+' 194 l'+(-f1)+' 7" stroke="#dbeafe" stroke-width="3" stroke-linecap="round"/></g>'+
  '<g class="g-arm-skin" data-skin="robot" style="display:none">'+
    '<path d="M'+ex+' 156 L'+hx+' 184" stroke="#334e7d" stroke-width="11" stroke-linecap="round"/>'+
    '<circle cx="'+ex+'" cy="156" r="6.5" fill="#16264a" stroke="#22d3ee" stroke-width="2"/>'+
    '<circle cx="'+hx+'" cy="188" r="8.5" fill="#16264a" stroke="#22d3ee" stroke-width="2.2"/>'+
    '<path d="M'+(hx+f1)+' 194 l'+f1+' 6 M'+hx+' 196 v7 M'+(hx-f1)+' 194 l'+(-f1)+' 6" stroke="#7dd3fc" stroke-width="2.8" stroke-linecap="round"/></g>';
}
function buildCharacterSvg(){
  return '<svg id="guardianSvg" viewBox="0 0 200 238" role="img" aria-label="Cyber Guardian, your animated cybersecurity companion">'+
    '<ellipse cx="100" cy="220" rx="54" ry="10" fill="none" stroke="rgba(96,200,255,.5)" stroke-width="1.8" stroke-dasharray="5 7"/>'+
    '<ellipse cx="100" cy="220" rx="34" ry="6" fill="rgba(34,211,238,.13)"/>'+
    '<g id="gBody">'+
      '<g id="gArmL">'+ armArtwork(-1) +'<g id="gForeL">'+ forearmArtwork(-1) +'</g></g>'+
      '<g id="gArmR">'+ armArtwork(1) +'<g id="gForeR">'+ forearmArtwork(1) +'</g></g>'+
      skinLayers()+
      '<g id="gHead">'+
        '<path id="gBrowL" d="M70 58 Q82 52 94 58" fill="none" stroke="#7dd3fc" stroke-width="3.4" stroke-linecap="round"/>'+
        '<path id="gBrowR" d="M106 58 Q118 52 130 58" fill="none" stroke="#7dd3fc" stroke-width="3.4" stroke-linecap="round"/>'+
        '<g id="gEyes">'+
          '<ellipse cx="82" cy="76" rx="13" ry="15" fill="rgba(4,16,31,.72)" stroke="rgba(125,211,252,.75)" stroke-width="1.8"/>'+
          '<ellipse cx="118" cy="76" rx="13" ry="15" fill="rgba(4,16,31,.72)" stroke="rgba(125,211,252,.75)" stroke-width="1.8"/>'+
          '<g id="gPupils">'+
            '<circle class="g-pupil" cx="82" cy="76" r="6" fill="#22d3ee"/>'+
            '<circle class="g-pupil" cx="118" cy="76" r="6" fill="#22d3ee"/>'+
            '<circle cx="84" cy="73" r="2" fill="#ffffff"/><circle cx="120" cy="73" r="2" fill="#ffffff"/>'+
          '</g>'+
        '</g>'+
        '<g id="gMouthWrap"><path id="gMouth" d="M90 102 Q100 108 110 102" fill="none" stroke="#a5f3fc" stroke-width="3.4" stroke-linecap="round"/>'+
        '<ellipse id="gMouthO" cx="100" cy="104" rx="6" ry="8" fill="rgba(4,16,31,.85)" stroke="#a5f3fc" stroke-width="2.6" style="display:none"/></g>'+
      '</g>'+
    '</g></svg>';
}
function applySkin(){
  document.querySelectorAll(".g-skin,.g-arm-skin").forEach(function(el){
    el.style.display = el.getAttribute("data-skin") === settings.skin ? "" : "none";
  });
  document.querySelectorAll("#gSkinSeg button").forEach(function(b){
    b.classList.toggle("on", b.getAttribute("data-skin") === settings.skin);
  });
}

/* ---------- ExpressionManager ---------- */
var EXPRESSIONS = {
  neutral:    { glow:"#22d3ee", mouth:"M90 102 Q100 108 110 102", eye:1,    pupil:6,   brow:0,   tilt:0 },
  happy:      { glow:"#34d399", mouth:"M86 100 Q100 115 114 100", eye:.82,  pupil:6.4, brow:-4,  tilt:-2 },
  curious:    { glow:"#38bdf8", mouth:"M90 103 Q103 109 112 100", eye:1.05, pupil:6.2, brow:-7,  tilt:7 },
  surprised:  { glow:"#fbbf24", mouth:"o",                          eye:1.28, pupil:4.6, brow:-11, tilt:0 },
  thinking:   { glow:"#a78bfa", mouth:"M92 105 Q102 101 112 105", eye:.72,  pupil:5.6, brow:5,   tilt:-6 },
  warning:    { glow:"#fb923c", mouth:"M87 106 L94 100 L101 106 L108 100 L114 105", eye:.9, pupil:5.4, brow:11, tilt:0 },
  excited:    { glow:"#22d3ee", mouth:"M85 99 Q100 118 115 99 Q100 107 85 99 Z", eye:1.1, pupil:7, brow:-8, tilt:3 },
  confused:   { glow:"#fbbf24", mouth:"M90 106 Q96 101 102 106 Q108 111 112 105", eye:.9, pupil:5.4, brow:7, tilt:-9 },
  celebratory:{ glow:"#34d399", mouth:"M84 98 Q100 120 116 98 Q100 108 84 98 Z", eye:.95, pupil:7, brow:-9, tilt:0 },
  sleeping:   { glow:"#38bdf8", mouth:"M93 104 Q100 107 107 104", eye:.06,  pupil:5,   brow:2,   tilt:5 }
};
var expression = { name:"neutral", until:0 };
function setExpression(name, holdMs){
  if(!document.getElementById("gMouth")) return; /* before Guardian.init() */
  var def = EXPRESSIONS[name] || EXPRESSIONS.neutral;
  expression.name = name;
  expression.until = holdMs ? Date.now() + holdMs : 0;
  var root = document.getElementById("guardianRoot");
  root.className = root.className.replace(/\bg-expr-\S+/g, "").trim();
  root.classList.add("g-expr-" + name);
  root.style.setProperty("--g-glow", def.glow);
  var mouth = document.getElementById("gMouth"), mouthO = document.getElementById("gMouthO");
  if(def.mouth === "o"){ mouth.style.display = "none"; mouthO.style.display = ""; }
  else{
    mouthO.style.display = "none"; mouth.style.display = "";
    mouth.setAttribute("d", def.mouth);
    mouth.setAttribute("fill", def.mouth.indexOf("Z") > -1 ? "rgba(34,211,238,.35)" : "none");
  }
  document.querySelectorAll(".g-pupil").forEach(function(p){
    p.setAttribute("fill", def.glow); p.setAttribute("r", def.pupil);
  });
  var tip = document.getElementById("gAntennaTip");
  if(tip) tip.setAttribute("fill", def.glow);
  document.getElementById("gBrowL").setAttribute("transform", "rotate(" + def.brow + " 82 58)");
  document.getElementById("gBrowR").setAttribute("transform", "rotate(" + (-def.brow) + " 118 58)");
}

/* ---------- CursorTracker ---------- */
var cursor = { x: innerWidth/2, y: innerHeight/3, lastMove: Date.now(),
               lookX:null, lookY:null, lookUntil:0, wanderX:0, wanderY:0, wanderNext:0 };
function lookAtPoint(x, y, ms){
  cursor.lookX = x; cursor.lookY = y; cursor.lookUntil = Date.now() + (ms || 1600);
}

/* ---------- AnimationManager: gestures + joint interpolation ---------- */
var GESTURES = {
  rest:      { armL:16,  armR:-16,  foreL:6,   foreR:-6 },
  wave:      { armL:16,  armR:-152, foreL:6,   foreR:-18, wave:true },
  point:     { armL:16,  armR:-90,  foreL:6,   foreR:0 },
  introduce: { armL:64,  armR:-64,  foreL:10,  foreR:-10 },
  think:     { armL:20,  armR:-34,  foreL:8,   foreR:-122 },
  thumbsup:  { armL:16,  armR:-58,  foreL:6,   foreR:-96 },
  warning:   { armL:58,  armR:-58,  foreL:26,  foreR:-26 },
  surprised: { armL:74,  armR:-74,  foreL:18,  foreR:-18 },
  celebrate: { armL:148, armR:-148, foreL:14,  foreR:-14 },
  laugh:     { armL:52,  armR:-52,  foreL:30,  foreR:-30 },
  sleep:     { armL:8,   armR:-8,   foreL:4,   foreR:-4 }
};
var anim = { head:0, pupilX:0, pupilY:0, armL:16, armR:-16, foreL:6, foreR:-6,
             gesture:"rest", gestureUntil:0, pointAngle:null, talking:false, sleeping:false };
function playGesture(name, ms){
  anim.gesture = GESTURES[name] ? name : "rest";
  anim.gestureUntil = Date.now() + (ms || 1800);
  if(name !== "point") anim.pointAngle = null;
}
function pointToward(el, ms){
  if(!el || settings.hidden) return;
  var stage = document.getElementById("guardianStage").getBoundingClientRect();
  var r = el.getBoundingClientRect();
  var dx = (r.left + r.width/2) - (stage.left + stage.width/2);
  var dy = (r.top + r.height/2) - (stage.top + stage.height/3);
  /* Arm is drawn hanging down; convert direction to a shoulder rotation. */
  anim.pointAngle = -Math.atan2(dx, dy) * 180 / Math.PI;
  playGesture("point", ms || 1600);
  anim.pointAngle = -Math.atan2(dx, dy) * 180 / Math.PI;
  lookAtPoint(r.left + r.width/2, r.top + r.height/2, ms || 1600);
}
function bodyBounce(kind){
  var root = document.getElementById("guardianRoot");
  root.classList.remove("g-anim-bounce", "g-anim-celebrate");
  void root.offsetWidth; /* restart the CSS animation */
  if(!isCalm()) root.classList.add(kind === "celebrate" ? "g-anim-celebrate" : "g-anim-bounce");
}

/* Ambient particles + celebration bursts on a small canvas */
var particles = [], bursts = [];
function initParticles(){
  particles = [];
  for(var i=0;i<18;i++) particles.push({
    a: Math.random()*Math.PI*2, r: 52+Math.random()*34,
    speed: .002+Math.random()*.005, size: 1+Math.random()*2.2, drift: Math.random()*Math.PI*2 });
}
function burstParticles(){
  if(isCalm()) return;
  for(var i=0;i<30;i++){
    var a = Math.random()*Math.PI*2, v = 1.2+Math.random()*2.6;
    bursts.push({ x:89, y:96, vx:Math.cos(a)*v, vy:Math.sin(a)*v-1.4,
                  life:1, size:1.6+Math.random()*2.6,
                  color:["#22d3ee","#34d399","#fbbf24","#a78bfa"][i%4] });
  }
}
function drawParticles(now){
  var canvas = document.getElementById("guardianParticles");
  if(!canvas) return;
  var ctx = canvas.getContext("2d");
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(isCalm() || settings.hidden) return;
  particles.forEach(function(p){
    p.a += p.speed;
    var x = 89 + Math.cos(p.a)*p.r;
    var y = 104 + Math.sin(p.a)*p.r*.92 + Math.sin(now/700+p.drift)*5;
    ctx.beginPath(); ctx.arc(x,y,p.size,0,Math.PI*2);
    ctx.fillStyle = "rgba(56,189,248,.65)"; ctx.fill();
  });
  bursts = bursts.filter(function(b){ return b.life > 0; });
  bursts.forEach(function(b){
    b.x += b.vx; b.y += b.vy; b.vy += .045; b.life -= .016;
    ctx.globalAlpha = Math.max(b.life,0);
    ctx.beginPath(); ctx.arc(b.x,b.y,b.size,0,Math.PI*2);
    ctx.fillStyle = b.color; ctx.fill(); ctx.globalAlpha = 1;
  });
}

/* Blink + idle behaviour timers */
var blink = { next: Date.now()+2600, phaseUntil:0 };
var idle = { nextAct: Date.now()+11000, sleepAt: Date.now()+52000 };
function wake(){
  idle.nextAct = Date.now()+11000; idle.sleepAt = Date.now()+52000;
  if(anim.sleeping){
    anim.sleeping = false;
    document.getElementById("guardianRoot").classList.remove("g-sleeping");
    setExpression("surprised", 900); playGesture("surprised", 800);
  }
}
function runIdleBehaviour(now){
  if(settings.hidden || settings.minimized) return;
  if(now > idle.sleepAt && !anim.sleeping && !Dialogue.isOpen()){
    anim.sleeping = true;
    document.getElementById("guardianRoot").classList.add("g-sleeping");
    setExpression("sleeping"); playGesture("sleep", 60000);
    return;
  }
  if(anim.sleeping || now < idle.nextAct || Dialogue.isOpen()) return;
  idle.nextAct = now + 12000 + Math.random()*9000;
  if(settings.mode === "quiet" || isCalm()) return;
  var acts = [
    function(){ setExpression("curious",1600); playGesture("introduce",1500); },
    function(){ setExpression("thinking",2200); playGesture("think",2200); },
    function(){ setExpression("happy",1600); playGesture("wave",1900); },
    function(){ setExpression("happy",1400); playGesture("laugh",1300); bodyBounce(); }
  ];
  acts[Math.floor(Math.random()*acts.length)]();
}

/* Single rAF loop: lerp every joint toward its target (natural delay) */
function lerp(a,b,t){ return a + (b-a)*t; }
function animationFrame(now){
  requestAnimationFrame(animationFrame);
  if(document.hidden || settings.hidden) return;
  var stage = document.getElementById("guardianStage");
  if(!stage) return;
  var rect = stage.getBoundingClientRect();
  var cx = rect.left + rect.width/2, cy = rect.top + rect.height*.36;

  /* Where should the Guardian look? */
  var tx, ty;
  if(cursor.lookUntil > now){ tx = cursor.lookX; ty = cursor.lookY; }
  else if(now - cursor.lastMove > 3400){ /* idle eye wander */
    if(now > cursor.wanderNext){
      cursor.wanderNext = now + 2400 + Math.random()*1800;
      cursor.wanderX = (Math.random()-.5)*innerWidth*.7;
      cursor.wanderY = (Math.random()-.5)*innerHeight*.5;
    }
    tx = cx + cursor.wanderX; ty = cy + cursor.wanderY;
  } else { tx = cursor.x; ty = cursor.y; }
  var dx = tx-cx, dy = ty-cy, dist = Math.max(Math.hypot(dx,dy),1);
  var pupilTargetX = anim.sleeping ? 0 : Math.max(-5.5, Math.min(5.5, dx/dist*6));
  var pupilTargetY = anim.sleeping ? 0 : Math.max(-4.5, Math.min(4.5, dy/dist*5));
  var exprDef = EXPRESSIONS[expression.name] || EXPRESSIONS.neutral;
  var headTarget = anim.sleeping ? 5 :
    Math.max(-11, Math.min(11, dx/innerWidth*26)) + exprDef.tilt;
  if(expression.until && now > expression.until && !anim.sleeping){
    expression.until = 0; setExpression("neutral");
  }

  /* Gesture targets, or rest pose with a subtle arm-follow */
  var g = (now < anim.gestureUntil) ? GESTURES[anim.gesture] : GESTURES.rest;
  var armL = g.armL, armR = g.armR, foreL = g.foreL, foreR = g.foreR;
  if(anim.gesture === "point" && anim.pointAngle !== null && now < anim.gestureUntil){
    armR = anim.pointAngle;
  } else if(now >= anim.gestureUntil && !anim.sleeping && !isCalm()){
    armL += Math.max(-9, Math.min(9, dx/innerWidth*16));
    armR += Math.max(-9, Math.min(9, dx/innerWidth*16));
  }
  if(g.wave && now < anim.gestureUntil) foreR += Math.sin(now/130)*24;
  if(anim.talking){ foreL += Math.sin(now/150)*7; foreR += Math.cos(now/150)*7; }

  var ease = isCalm() ? .3 : .085; /* lower = dreamier follow */
  anim.head = lerp(anim.head, headTarget, ease);
  anim.pupilX = lerp(anim.pupilX, pupilTargetX, isCalm() ? .35 : .16);
  anim.pupilY = lerp(anim.pupilY, pupilTargetY, isCalm() ? .35 : .16);
  anim.armL = lerp(anim.armL, armL, ease+.03);
  anim.armR = lerp(anim.armR, armR, ease+.03);
  anim.foreL = lerp(anim.foreL, foreL, ease+.05);
  anim.foreR = lerp(anim.foreR, foreR, ease+.05);

  /* Blinking */
  if(now > blink.next){ blink.phaseUntil = now+150; blink.next = now+2500+Math.random()*2600; }
  var eyeScale = exprDef.eye * (now < blink.phaseUntil ? .08 : 1);

  /* Floating + breathing */
  var floatAmp = isCalm() ? 0 : (settings.skin === "ghost" ? 5.5 : 2.6);
  var floatY = Math.sin(now/880)*floatAmp;
  var breathe = isCalm() ? 1 : 1 + Math.sin(now/1150)*.011;

  document.getElementById("gBody").setAttribute("transform",
    "translate(0 "+floatY.toFixed(2)+") translate(100 132) scale("+breathe.toFixed(4)+") translate(-100 -132)");
  document.getElementById("gHead").setAttribute("transform",
    "rotate("+anim.head.toFixed(2)+" 100 88)");
  document.getElementById("gEyes").setAttribute("transform",
    "translate(100 76) scale(1 "+eyeScale.toFixed(3)+") translate(-100 -76)");
  document.getElementById("gPupils").setAttribute("transform",
    "translate("+anim.pupilX.toFixed(2)+" "+anim.pupilY.toFixed(2)+")");
  document.getElementById("gArmL").setAttribute("transform", "rotate("+anim.armL.toFixed(2)+" 54 128)");
  document.getElementById("gArmR").setAttribute("transform", "rotate("+anim.armR.toFixed(2)+" 146 128)");
  document.getElementById("gForeL").setAttribute("transform", "rotate("+anim.foreL.toFixed(2)+" 44 158)");
  document.getElementById("gForeR").setAttribute("transform", "rotate("+anim.foreR.toFixed(2)+" 156 158)");
  var mouthScale = anim.talking && !isCalm() ? 1 + Math.abs(Math.sin(now/95))*.55 : 1;
  document.getElementById("gMouthWrap").setAttribute("transform",
    "translate(100 103) scale(1 "+mouthScale.toFixed(3)+") translate(-100 -103)");

  runIdleBehaviour(now);
  drawParticles(now);
}

/* ---------- DialogueManager: holographic speech bubble ---------- */
var Dialogue = (function(){
  var typeTimer = null, hideTimer = null, last = null, open = false, userBusy = false;
  function els(){ return { bubble:document.getElementById("guardianBubble"),
                          text:document.getElementById("guardianText"),
                          actions:document.getElementById("guardianActions") }; }
  function hide(){
    var e = els(); open = false; userBusy = false; anim.talking = false;
    clearInterval(typeTimer); clearTimeout(hideTimer);
    e.bubble.classList.remove("show");
  }
  /* say(text, {buttons:[{label,primary,fn}], expression, gesture,
                auto:true for unsolicited lines, sticky:keep until dismissed}) */
  function say(text, opts){
    opts = opts || {};
    if(settings.hidden) return false;
    if(opts.auto && !canInterrupt()) return false;
    if(opts.auto && userBusy) return false;
    if(!opts.keepPanels) closePanels();
    if(settings.minimized && !opts.auto) setMinimized(false);
    last = { text:text, opts:opts };
    var e = els();
    open = true; userBusy = !opts.auto || !!(opts.buttons && opts.buttons.length);
    clearInterval(typeTimer); clearTimeout(hideTimer);
    if(opts.expression) setExpression(opts.expression, opts.expressionMs || 4200);
    if(opts.gesture) playGesture(opts.gesture, opts.gestureMs || 2400);
    e.actions.innerHTML = "";
    (opts.buttons || []).forEach(function(b){
      var btn = document.createElement("button");
      btn.type = "button"; btn.className = "g-act" + (b.primary ? " primary" : "");
      btn.textContent = b.label;
      btn.addEventListener("click", function(){ if(b.fn) b.fn(); });
      e.actions.appendChild(btn);
    });
    e.bubble.classList.add("show");
    document.getElementById("guardianSr").textContent = "Cyber Guardian says: " + text;
    if(isCalm()){
      e.text.textContent = text; anim.talking = false;
    } else {
      var i = 0; anim.talking = true;
      e.text.innerHTML = '<span class="g-caret"></span>';
      typeTimer = setInterval(function(){
        i += 2;
        e.text.textContent = text.slice(0, i);
        if(i >= text.length){
          clearInterval(typeTimer); anim.talking = false;
          e.text.textContent = text;
        }
      }, 24);
    }
    if(!opts.sticky && !(opts.buttons && opts.buttons.length)){
      hideTimer = setTimeout(hide, Math.max(5200, text.length*62));
    }
    return true;
  }
  function replay(){ if(last) say(last.text, last.opts); }
  return { say:say, hide:hide, replay:replay,
           isOpen:function(){ return open; },
           isUserBusy:function(){ return userBusy && open; } };
})();

/* ---------- Built-in knowledge: tips + Ask topics (no external AI) ---------- */
var TIPS = [
  "Did you know? A suspicious message can look completely legitimate. Check the sender and the real domain before you tap anything.",
  "Your password is your first line of defence. A long passphrase plus 2FA makes a stolen password almost useless.",
  "Never share an OTP, PIN or password — no bank, wallet or company will ever ask for one. Anyone who does is the scammer.",
  "Scanning a QR code should only ever SEND money from you. If someone says scanning will receive a refund, stop — that is a scam.",
  "Use a different password for email and banking. If one site leaks, attackers try that password everywhere else first.",
  "Public Wi-Fi at cafés and airports can be watched. Avoid banking there, or use your mobile data instead.",
  "A cloned voice can sound exactly like family. Agree on a secret family code word for real emergencies.",
  "Turn on automatic updates. Most malware walks through doors that a free update already locked.",
  "Before paying an online shop, search its name plus the word 'scam' and check reviews outside its own page.",
  "Back up photos and documents somewhere separate. Backups turn ransomware from a disaster into an inconvenience.",
  "Check app permissions: a torch app does not need your contacts, microphone or location.",
  "Urgency is the scammer's favourite tool. 'Account closes in 1 hour' means slow down, not hurry up.",
  "Lock your phone with a PIN or fingerprint and turn on Find My Device. A lost phone should not mean a lost identity.",
  "If a prize needs a fee to claim it, it is not a prize. Real winnings never ask you to pay first."
];
var lastTip = -1;
function randomTip(){
  var i; do{ i = Math.floor(Math.random()*TIPS.length); }while(i === lastTip);
  lastTip = i; return TIPS[i];
}
var ASK_TOPICS = [
  ["🎣 Phishing", "Phishing is a fake message pretending to be your bank, eSewa, Khalti or a delivery company. Warning signs: urgency, a link to a strange domain, and any request for OTP, PIN or password. Safest move: ignore the link, open the official app yourself, and check there. Practise in the Phishing Simulator under Simulations."],
  ["🔑 Passwords", "Use a long passphrase you can picture — three or four random words beat a short complex password. Make email and banking unique, store the rest in a password manager, and turn on two-factor authentication everywhere it is offered. Never tell me or any tool your real password; the Password Checker here runs only in your browser."],
  ["🕵️ Scams", "Most scams share one recipe: a surprise (prize, problem or profit), pressure to act fast, and a request for money, codes or secrecy. Break any one ingredient — pause, verify through an official number you find yourself, and talk to family — and the scam collapses. Try the Scam Simulator for practice stories."],
  ["👁️ Privacy", "Your digital footprint is everything you post, like and share, plus location and app permissions. Review privacy settings, limit who sees posts, turn off location for apps that do not need it, and think before posting school, home or travel details. The Online Privacy lessons go deeper."],
  ["🦠 Malware", "Malware usually arrives through fake downloads, cracked apps, attachments and too-good offers. Protect yourself with updates, official app stores only, and backups. If a device acts strangely, disconnect from Wi-Fi, run a trusted antivirus scan, and change important passwords from a clean device."],
  ["📱 2FA & accounts", "Two-factor authentication (2FA) adds a second lock: even with your password, an attacker still needs your phone. Turn it on first for email — email resets everything else — then banking, wallets and social accounts. Prefer an authenticator app over SMS where possible, and keep recovery codes somewhere safe offline."],
  ["🚨 I got scammed", "Act fast and do not be ashamed — it happens to careful people. 1) Call your bank or wallet and freeze what you can. 2) Change passwords from a clean device and enable 2FA. 3) Save screenshots, numbers and transaction IDs as evidence. 4) Report to the Nepal Police Cyber Bureau. The Digital Safety section has full emergency guides."]
];

/* ---------- ContextAwareness: react to routes, tabs and events ---------- */
var context = { view:"home", seenViews:{}, seenTabs:{}, lastReactLine:0, welcomed:false };
var VIEW_LINES = {
  home:      ["Welcome to CyberShield. I will watch over your learning — tap me any time for a tip, a tour, or answers.", "happy", "wave"],
  learn:     ["The Learn Center has 61 lessons in 8 categories. Start with phishing and passwords — they stop most real attacks.", "curious", "introduce"],
  threats:   ["This is the Threat Library. Search any threat, filter by risk, and open one to see its warning signs and prevention.", "thinking", "point"],
  safety:    ["Digital Safety is your emergency corner: a 14-item checklist, golden rules, and what to do if something goes wrong.", "neutral", "introduce"],
  quiz:      ["Quiz Center — I am your host. Ten questions, instant explanations. No pressure: wrong answers teach the most.", "excited", "wave"],
  about:     ["This explains what CyberShield is and how your progress stays only on this device. Questions? Tap me and choose Ask.", "curious", "introduce"]
};
var TAB_LINES = {
  phishing:  ["Investigator mode. Look carefully at the sender, the domain and the urgency. Does this message seem trustworthy?", "thinking", "think"],
  scam:     ["I will be your fraud-awareness guide. Read each story and choose what you would really do.", "curious", "introduce"],
  assessment:["Fourteen honest questions about your habits. This is an educational self-check, not a real security audit.", "neutral", "introduce"],
  password: ["Test strength and generate strong passwords here. Everything runs in your browser — never type a real account password into any training tool, including this one.", "warning", "warning"],
  daily:    ["One challenge a day keeps your instincts sharp and your streak alive. You have got this.", "excited", "thumbsup"]
};
function dashboardLine(){
  var name = (typeof profile !== "undefined" && profile.name) ? profile.name : "Cyber Learner";
  var done = profile.completed.length, total = ALL_LESSONS.length;
  var next = ALL_LESSONS.filter(function(l){ return profile.completed.indexOf(l.id) === -1; })[0];
  var text = "Welcome back, " + name + ". You have " + profile.xp + " XP (Level " + levelOf(profile.xp) +
    ") and " + done + " of " + total + " lessons complete.";
  if(next) text += " Next up, I recommend: " + next.title + ".";
  else text += " Every lesson complete — you are a true Shield Legend in training.";
  return text;
}
function onRoute(route){
  context.view = route.view;
  wake();
  if(settings.mode === "guide" && guide.active) return; /* tour drives dialogue */
  if(!context.welcomed) return; /* first-visit / greeting flow speaks first */
  if(context.seenViews[route.view]) return;
  context.seenViews[route.view] = true;
  setTimeout(function(){
    if(route.view === "dashboard"){
      Dialogue.say(dashboardLine(), { auto:true, expression:"happy", gesture:"wave" });
    } else if(route.view === "lesson"){
      Dialogue.say("Good choice. Read the example and warning signs, then try the knowledge check at the end — I will cheer you on.",
        { auto:true, expression:"curious", gesture:"introduce" });
    } else if(route.view === "simulations"){
      /* tab line speaks via onSimTab */
    } else if(VIEW_LINES[route.view]){
      var line = VIEW_LINES[route.view];
      Dialogue.say(line[0], { auto:true, expression:line[1], gesture:line[2] });
      if(line[2] === "point"){
        var h = document.querySelector("#app h1");
        if(h) pointToward(h, 1800);
      }
    }
  }, 750);
}
function onSimTab(tab){
  context.view = "simulations:" + tab;
  if(!context.welcomed || context.seenTabs[tab]) return;
  context.seenTabs[tab] = true;
  var line = TAB_LINES[tab];
  if(line) setTimeout(function(){
    Dialogue.say(line[0], { auto:true, expression:line[1], gesture:line[2] });
  }, 650);
}

/* Reactions to learning events (wired into the app's own handlers) */
var PRAISE = ["Excellent work — that is exactly the safe instinct.",
              "Correct. You spotted what scammers hope you will miss.",
              "Sharp eyes. That decision protects real money and accounts.",
              "Yes. Keep that habit and you are hard to fool."];
var ENCOURAGE = ["Not quite — and that is why we practise here, where mistakes are free. Read the explanation; it is the real lesson.",
                 "That one was designed to trick you. Check the sender, domain and urgency next time.",
                 "Close. Scammers count on hurry; slowing down is your superpower."];
function reactAnswer(correct, kind){
  wake();
  var now = Date.now(), speakLine = now - context.lastReactLine > 7000;
  if(correct){
    setExpression("happy", 2200); playGesture("thumbsup", 1900); bodyBounce();
    if(speakLine){ context.lastReactLine = now;
      Dialogue.say(PRAISE[Math.floor(Math.random()*PRAISE.length)],
        { auto:true, expression:"happy", gesture:"thumbsup" }); }
  } else {
    setExpression(kind === "phishing" ? "warning" : "confused", 2600);
    playGesture(kind === "phishing" ? "warning" : "think", 2100);
    if(speakLine){ context.lastReactLine = now;
      Dialogue.say(ENCOURAGE[Math.floor(Math.random()*ENCOURAGE.length)],
        { auto:true, expression:"confused", gesture:"think" }); }
  }
}
function celebrate(text){
  wake();
  setExpression("celebratory", 3600); playGesture("celebrate", 2600);
  bodyBounce("celebrate"); burstParticles();
  Dialogue.say(text, { auto:true, expression:"celebratory", gesture:"celebrate" });
}

/* ---------- Guide Mode: structured tour ---------- */
var guide = { active:false, step:0 };
var GUIDE_STEPS = [
  ["home", "Welcome to CyberShield — Learn. Detect. Protect. I am your Cyber Guardian, and this short tour shows you around."],
  ["learn", "First, the Learn Center: 61 lessons across threats, privacy, passwords, money safety and AI scams. Each ends with a knowledge check and earns XP."],
  ["threats", "The Threat Library is your searchable field guide. Filter by category or risk and open any threat for warning signs and prevention."],
  ["simulations", "Simulations are where you practise safely: judge phishing messages, survive scam stories, check password strength, and take the safety assessment."],
  ["quiz", "The Quiz Center tests your instincts at three levels, with an explanation after every answer."],
  ["safety", "Digital Safety holds your checklist, golden rules and emergency guides — including how to report cybercrime in Nepal."],
  ["dashboard", "Your Dashboard tracks XP, levels, badges, streaks and history, all saved only on this device. Tour complete — tap me any time you need a tip."]
];
function showGuideStep(){
  var step = GUIDE_STEPS[guide.step];
  if(location.hash !== "#/" + step[0]) go(step[0]);
  setTimeout(function(){
    var h = document.querySelector("#app h1");
    if(h) pointToward(h, 2200);
  }, 420);
  var buttons = [];
  if(guide.step > 0) buttons.push({ label:"← Back", fn:function(){ guide.step--; showGuideStep(); } });
  if(guide.step < GUIDE_STEPS.length - 1){
    buttons.push({ label:"Next →", primary:true, fn:function(){ guide.step++; showGuideStep(); } });
  } else {
    buttons.push({ label:"Start learning", primary:true, fn:function(){ endGuide(); go("learn"); } });
  }
  buttons.push({ label:"End tour", fn:endGuide });
  Dialogue.say(step[1], { sticky:true, buttons:buttons,
    expression: guide.step === GUIDE_STEPS.length-1 ? "celebratory" : "curious",
    gesture: guide.step === 0 ? "wave" : "introduce" });
}
function startGuide(){
  guide.active = true; guide.step = 0;
  settings.mode = "guide"; saveSettings(); syncSettingsUi();
  showGuideStep();
}
function endGuide(){
  guide.active = false;
  if(settings.mode === "guide"){ settings.mode = "active"; saveSettings(); syncSettingsUi(); }
  Dialogue.say("Tour ended. I will stay nearby — tap me whenever you want a tip or another tour.",
    { expression:"happy", gesture:"wave" });
}

/* ---------- Panels, menu, settings UI ---------- */
function closePanels(){
  document.querySelectorAll(".g-panel").forEach(function(p){ p.classList.remove("show"); });
}
function openPanel(id){
  Dialogue.hide(); closePanels();
  document.getElementById(id).classList.add("show");
  setExpression("curious", 1800);
}
function setMinimized(min){
  settings.minimized = min; saveSettings();
  document.getElementById("guardianRoot").classList.toggle("g-min", min);
  if(min){ Dialogue.hide(); closePanels(); }
}
function setHidden(hidden){
  settings.hidden = hidden; saveSettings(); syncSettingsUi();
  document.getElementById("guardianRoot").classList.toggle("g-hidden", hidden);
  document.getElementById("guardianRestore").classList.toggle("show", hidden);
  if(hidden){ Dialogue.hide(); closePanels(); }
}
function syncSettingsUi(){
  document.querySelectorAll("#gModeSeg button").forEach(function(b){
    b.classList.toggle("on", b.getAttribute("data-mode") === settings.mode);
  });
  document.getElementById("gMuteSwitch").setAttribute("aria-checked", settings.muted);
  document.getElementById("gCalmSwitch").setAttribute("aria-checked", settings.calm);
  document.getElementById("gHideSwitch").setAttribute("aria-checked", settings.hidden);
  applySkin();
}
function setMode(mode){
  settings.mode = mode; saveSettings(); syncSettingsUi();
  if(mode === "guide"){ closePanels(); startGuide(); }
  else if(mode === "quiet"){
    guide.active = false; Dialogue.hide();
    setExpression("neutral"); playGesture("rest", 600);
  } else {
    guide.active = false;
    setExpression("happy", 1800); playGesture("wave", 1600);
  }
}

/* ---------- CharacterController: events, drag, boot ---------- */
var hoverCooldown = 0, clickCooldown = 0;
function bindEvents(){
  var root = document.getElementById("guardianRoot");
  var btn = document.getElementById("guardianBtn");

  document.addEventListener("pointermove", function(e){
    cursor.x = e.clientX; cursor.y = e.clientY; cursor.lastMove = Date.now();
    wake();
    /* Cursor approaches the Guardian: look at it, get curious. */
    var r = btn.getBoundingClientRect();
    var d = Math.hypot(e.clientX-(r.left+r.width/2), e.clientY-(r.top+r.height/2));
    if(d < 150 && !anim.sleeping && expression.name === "neutral" && !Dialogue.isOpen()){
      setExpression("curious", 1300);
    }
  }, { passive:true });

  /* Hover: point at buttons, look toward cards (Active mode only). */
  document.addEventListener("pointerover", function(e){
    if(settings.mode !== "active" || settings.hidden || settings.minimized || isCalm()) return;
    if(!window.matchMedia("(pointer:fine)").matches) return;
    var t = e.target;
    if(!t.closest || root.contains(t)) return;
    var now = Date.now();
    var button = t.closest("a.btn, button.chip, .choice-btns button, .opt-btn");
    var card = t.closest(".card, .lesson-row, .cat-card, .road-step");
    if(button && now > hoverCooldown && !Dialogue.isUserBusy()){
      hoverCooldown = now + 4200;
      pointToward(button, 1500);
      setExpression("curious", 1400);
    } else if(card){
      var r = card.getBoundingClientRect();
      lookAtPoint(r.left+r.width/2, r.top+r.height/2, 1400);
    }
  }, { passive:true });

  document.addEventListener("click", function(e){
    if(settings.hidden || root.contains(e.target)) return;
    var t = e.target.closest ? e.target.closest("a.btn, button") : null;
    var now = Date.now();
    if(t && now > clickCooldown && settings.mode !== "quiet"){
      clickCooldown = now + 2600;
      if(expression.name === "neutral") setExpression("happy", 1100);
      bodyBounce();
    }
  });

  /* Drag to reposition; a plain tap/click opens the menu. */
  var drag = null, suppressClick = false;
  btn.addEventListener("pointerdown", function(e){
    drag = { startX:e.clientX, startY:e.clientY, moved:false,
             rootX:root.getBoundingClientRect().left, rootY:root.getBoundingClientRect().top };
    btn.setPointerCapture(e.pointerId);
  });
  btn.addEventListener("pointermove", function(e){
    if(!drag) return;
    var dx = e.clientX-drag.startX, dy = e.clientY-drag.startY;
    if(!drag.moved && Math.hypot(dx,dy) > 7) drag.moved = true;
    if(drag.moved){
      var x = Math.max(4, Math.min(innerWidth-root.offsetWidth-4, drag.rootX+dx));
      var y = Math.max(4, Math.min(innerHeight-120, drag.rootY+dy));
      root.style.left = x+"px"; root.style.top = y+"px";
      root.style.right = "auto"; root.style.bottom = "auto";
      root.classList.toggle("g-flip", x < 340);
      settings.pos = { x:x, y:y };
    }
  });
  btn.addEventListener("pointerup", function(){
    if(drag && drag.moved){ suppressClick = true; saveSettings(); }
    drag = null;
  });
  btn.addEventListener("click", function(){
    if(suppressClick){ suppressClick = false; return; }
    wake();
    if(settings.minimized){ setMinimized(false); setExpression("happy",1500); playGesture("wave",1600); return; }
    var menu = document.getElementById("guardianMenu");
    if(menu.classList.contains("show")){ closePanels(); return; }
    playGesture("wave", 1500); setExpression("happy", 1600);
    openPanel("guardianMenu");
  });

  document.getElementById("guardianDismiss").addEventListener("click", function(){
    Dialogue.hide(); setExpression("neutral");
  });
  document.getElementById("guardianReplay").addEventListener("click", Dialogue.replay);
  document.querySelectorAll("[data-g-close]").forEach(function(b){
    b.addEventListener("click", closePanels);
  });
  document.addEventListener("keydown", function(e){
    if(e.key === "Escape"){ Dialogue.hide(); closePanels(); }
  });

  document.getElementById("gMenuTip").addEventListener("click", function(){
    Dialogue.say(randomTip(), { expression:"curious", gesture:"introduce",
      buttons:[{ label:"Another tip", fn:function(){
        Dialogue.say(randomTip(), { expression:"happy", gesture:"thumbsup" }); } },
               { label:"Got it", primary:true, fn:Dialogue.hide }] });
  });
  document.getElementById("gMenuGuide").addEventListener("click", function(){ closePanels(); startGuide(); });
  document.getElementById("gMenuAsk").addEventListener("click", function(){ openPanel("guardianAsk"); });
  document.getElementById("gMenuSettings").addEventListener("click", function(){ openPanel("guardianSettings"); });
  document.getElementById("gMenuMin").addEventListener("click", function(){ setMinimized(true); });

  var topicsBox = document.getElementById("guardianTopics");
  ASK_TOPICS.forEach(function(topic){
    var b = document.createElement("button");
    b.type = "button"; b.className = "g-menu-btn"; b.textContent = topic[0];
    b.addEventListener("click", function(){
      Dialogue.say(topic[1], { expression:"thinking", gesture:"think",
        buttons:[{ label:"Ask another", fn:function(){ openPanel("guardianAsk"); } },
                 { label:"Thanks!", primary:true, fn:function(){
                     Dialogue.say("Any time. Stay curious, stay shielded.", { expression:"happy", gesture:"wave" }); } }] });
    });
    topicsBox.appendChild(b);
  });

  document.querySelectorAll("#gSkinSeg button").forEach(function(b){
    b.addEventListener("click", function(){
      settings.skin = b.getAttribute("data-skin"); saveSettings(); applySkin();
      setExpression("excited", 2000); playGesture("celebrate", 1500); burstParticles();
      /* Visual change is the feedback; no bubble over the settings panel. */
    });
  });
  document.querySelectorAll("#gModeSeg button").forEach(function(b){
    b.addEventListener("click", function(){ setMode(b.getAttribute("data-mode")); });
  });
  document.getElementById("gMuteSwitch").addEventListener("click", function(){
    settings.muted = !settings.muted; saveSettings(); syncSettingsUi();
    if(settings.muted) Dialogue.hide();
  });
  document.getElementById("gCalmSwitch").addEventListener("click", function(){
    settings.calm = !settings.calm; saveSettings(); syncSettingsUi();
  });
  document.getElementById("gHideSwitch").addEventListener("click", function(){
    setHidden(!settings.hidden);
  });
  document.getElementById("guardianRestore").addEventListener("click", function(){
    setHidden(false);
    Dialogue.say("Back on duty. Tap me for tips, a tour, or answers.", { expression:"happy", gesture:"wave" });
  });
  window.addEventListener("resize", function(){
    if(settings.pos){
      settings.pos.x = Math.min(settings.pos.x, innerWidth-120);
      settings.pos.y = Math.min(settings.pos.y, innerHeight-140);
      root.style.left = settings.pos.x+"px"; root.style.top = settings.pos.y+"px";
    }
  });
}

function welcomeFlow(){
  if(settings.hidden || settings.minimized || settings.mode === "quiet" || settings.muted){
    context.welcomed = true; return;
  }
  setTimeout(function(){ context.welcomed = true; }, 2200);
  if(!settings.seen){
    settings.seen = true; saveSettings();
    setTimeout(function(){
      Dialogue.say("Hey there! Welcome to CyberShield. I'm your digital guardian. I'll help you explore the world of cybersecurity. Ready to become smarter and safer online?",
        { sticky:true, expression:"excited", gesture:"wave", gestureMs:2800,
          buttons:[
            { label:"Let's Explore!", primary:true, fn:startGuide },
            { label:"Tell Me More", fn:function(){
                Dialogue.say("CyberShield teaches you to spot phishing, build strong passwords, guard privacy and money, and understand AI scams. Learn has 61 lessons, Simulations let you practise safely, the Quiz Center tests you, and your Dashboard tracks XP and badges. Where shall we start?",
                  { sticky:true, expression:"curious", gesture:"introduce",
                    buttons:[
                      { label:"Start Learning", primary:true, fn:function(){ Dialogue.hide(); go("learn"); } },
                      { label:"Try a Simulator", fn:function(){ Dialogue.hide(); go("simulations"); } },
                      { label:"Just explore", fn:Dialogue.hide }
                    ] });
              } }
          ] });
    }, window.innerWidth < 640 ? 2800 : 1000);
  } else if(parseRoute().view === "home"){
    setTimeout(function(){
      var name = profile.name ? ", " + profile.name : "";
      Dialogue.say("Welcome back" + name + ". " + randomTip(),
        { auto:true, expression:"happy", gesture:"wave" });
    }, 1400);
  }
}

function init(){
  if(settings.mode === "guide") settings.mode = "active";
  var btn = document.getElementById("guardianBtn");
  btn.innerHTML = buildCharacterSvg();
  var root = document.getElementById("guardianRoot");
  if(settings.pos){
    root.style.left = settings.pos.x+"px"; root.style.top = settings.pos.y+"px";
    root.style.right = "auto"; root.style.bottom = "auto";
    root.classList.toggle("g-flip", settings.pos.x < 340);
  }
  var canvas = document.getElementById("guardianParticles");
  canvas.width = 178; canvas.height = 216;
  initParticles();
  syncSettingsUi();
  root.classList.toggle("g-min", settings.minimized);
  root.classList.toggle("g-hidden", settings.hidden);
  document.getElementById("guardianRestore").classList.toggle("show", settings.hidden);
  setExpression("neutral");
  bindEvents();
  requestAnimationFrame(animationFrame);
  welcomeFlow();
  /* Occasional rotating tip while the visitor reads (Active mode only). */
  setInterval(function(){
    if(!canInterrupt() || Dialogue.isOpen() || document.hidden || anim.sleeping) return;
    if(Date.now() - cursor.lastMove < 25000) return;
    Dialogue.say(randomTip(), { auto:true, expression:"curious", gesture:"introduce" });
  }, 90000);
}

/* Public API used by the app's router and learning-event handlers */
return {
  init:init,
  onRoute:onRoute,
  onSimTab:onSimTab,
  reactAnswer:reactAnswer,
  onLessonComplete:function(title){
    celebrate("Excellent work! You've completed another cybersecurity lesson: " + title + ". +20 XP — your shield grows stronger.");
  },
  onKnowledgeCheck:function(correct){ reactAnswer(correct, "lesson"); },
  onQuizComplete:function(pct){
    if(pct >= 80) celebrate("Quiz complete at " + pct + "% — Quiz Master level! Thumbs up from your Guardian.");
    else if(pct >= 50){ setExpression("happy",3000); playGesture("thumbsup",2200);
      Dialogue.say("Quiz complete at " + pct + "%. Solid shield. The explanations you missed are your fastest upgrades.",
        { auto:true, expression:"happy", gesture:"thumbsup" }); }
    else { setExpression("curious",3000); playGesture("think",2200);
      Dialogue.say("Quiz complete at " + pct + "%. Every expert started here — a few lessons in the Learn Center and you will feel the difference.",
        { auto:true, expression:"curious", gesture:"introduce" }); }
  },
  onAssessmentComplete:function(pct){
    celebrate("Assessment complete — your educational safety score is " + pct + "%. Follow the improvement plan below; I recommend starting with your weakest area.");
  },
  onDailyComplete:function(correct){ reactAnswer(correct, "daily"); },
  onAchievement:function(name){
    celebrate("Achievement unlocked: " + name + "! Your consistency is exactly how real digital safety is built.");
  },
  say:function(text){ Dialogue.say(text, { expression:"curious", gesture:"introduce" }); }
};
})();
