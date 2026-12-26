/* ============================================================
   js/app.js — Navigation, hash router and the main views: Home, Learn, Lesson, Threat Library, Digital Safety.
   Plain JavaScript, no build step. Load order is set in index.html.
   ============================================================ */
"use strict";
/* ---------- 3. Navigation + router ---------- */
/* Desktop: five calm links. Mobile menu keeps every destination. */
var NAV = [["home","Overview"],["learn","Learn"],["simulations","Safety Tools"],
           ["safety","Resources"],["dashboard","Dashboard"]];
var NAV_MOBILE = [["home","Overview"],["learn","Learn"],["threats","Threat Library"],
           ["simulations","Safety Tools"],["quiz","Quiz Center"],["safety","Resources & Help"],
           ["dashboard","Dashboard"],["about","About & FAQ"]];
document.getElementById("navLinks").innerHTML = NAV.map(function(n){
  return '<a href="#/'+n[0]+'" data-route="'+n[0]+'">'+n[1]+'</a>'; }).join("");
document.getElementById("mobileMenu").innerHTML = NAV_MOBILE.map(function(n){
  return '<a href="#/'+n[0]+'" data-route="'+n[0]+'">'+n[1]+'</a>'; }).join("");
var burger = document.getElementById("burger"), mobileMenu = document.getElementById("mobileMenu");
burger.addEventListener("click", function(){
  var open = mobileMenu.classList.toggle("show");
  burger.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});
mobileMenu.addEventListener("click", function(e){
  if(e.target.tagName==="A"){ mobileMenu.classList.remove("show"); burger.classList.remove("open");
    burger.setAttribute("aria-expanded","false"); burger.setAttribute("aria-label","Open menu"); }
});

function parseRoute(){
  var h = location.hash.replace(/^#\/?/, "");
  var parts = h.split("/").filter(Boolean);
  return { view: parts[0] || "home", param: parts[1] || "" };
}
function go(route){ location.hash = "#/" + route; }
window.addEventListener("hashchange", render);
function render(){
  var r = parseRoute();
  var app = document.getElementById("app");
  var views = { home:viewHome, learn:viewLearn, lesson:viewLesson, threats:viewThreats,
                safety:viewSafety, simulations:viewSimulations, quiz:viewQuiz,
                dashboard:viewDashboard, about:viewAbout };
  var fn = views[r.view] || viewHome;
  app.innerHTML = '<div class="view active">' + fn(r.param) + '</div>';
  var navKey = {lesson:"learn", threats:"learn", quiz:"simulations", about:"safety"}[r.view] || r.view;
  document.querySelectorAll("[data-route]").forEach(function(a){
    a.classList.toggle("active", a.getAttribute("data-route")===navKey);
  });
  window.scrollTo(0,0);
  afterRender(r);
  if(typeof Guardian !== "undefined") Guardian.onRoute(r);
}
function afterRender(r){
  observeReveals();
  attachTilt();
  if(r.view==="home"){ startParticles(); initAccordions(); initHomeGuardian(); }
  if(r.view==="learn") initLearn();
  if(r.view==="lesson") initLesson(r.param);
  if(r.view==="threats") initThreats();
  if(r.view==="safety"){ initChecklist(); initAccordions(); }
  if(r.view==="simulations") initSimulations();
  if(r.view==="quiz") initQuizCenter();
  if(r.view==="dashboard") initDashboard();
  if(r.view==="about"){ initAccordions(); initFeedback(); }
}

/* ---------- shared bits ---------- */
function secHead(kicker, title, text){
  return '<div class="sec-head reveal"><span class="kicker">'+kicker+'</span><h2>'+title+'</h2><p>'+text+'</p></div>';
}
function shieldSvg(size){
  return '<svg class="big-shield" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" aria-hidden="true">'+
    '<defs><linearGradient id="bigGrad" x1="0" y1="0" x2="24" y2="24"><stop stop-color="#22d3ee"/><stop offset=".55" stop-color="#38bdf8"/><stop offset="1" stop-color="#2563eb"/></linearGradient></defs>'+
    '<path d="M12 1.8 3.8 4.6v6.6c0 5.3 3.5 9.3 8.2 11.8 4.7-2.5 8.2-6.5 8.2-11.8V4.6L12 1.8Z" fill="rgba(34,211,238,.10)" stroke="url(#bigGrad)" stroke-width="1.1" stroke-linejoin="round"/>'+
    '<path d="M12 4.4 6.2 6.4v4.9c0 3.9 2.5 6.9 5.8 8.8 3.3-1.9 5.8-4.9 5.8-8.8V6.4L12 4.4Z" fill="rgba(139,92,246,.10)" stroke="rgba(96,200,255,.45)" stroke-width=".6" stroke-linejoin="round"/>'+
    '<path d="m8.6 12.1 2.4 2.4 4.5-4.8" stroke="#34d399" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}
function ringSvg(pct, label){
  var c = 2*Math.PI*56;
  return '<div class="ring-wrap"><svg width="132" height="132" viewBox="0 0 132 132" aria-hidden="true">'+
    '<defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#22d3ee"/><stop offset="1" stop-color="#2563eb"/></linearGradient></defs>'+
    '<circle class="ring-bg" cx="66" cy="66" r="56"/>'+
    '<circle class="ring-fg" cx="66" cy="66" r="56" stroke-dasharray="'+c+'" stroke-dashoffset="'+(c*(1-pct/100))+'"/></svg>'+
    '<div class="ring-center"><b>'+pct+'%</b><span>'+label+'</span></div></div>';
}

/* ---------- HOME ---------- */
function viewHome(){
  var tools = [
    ["🔐","Password Checker","See how strong a password really is — checked privately on your device.","password","Check a password"],
    ["🎣","Phishing Simulator","Read real-style messages and decide: safe, or a scam?","phishing","Spot the scam"],
    ["🛡️","Safety Assessment","Answer a few habit questions and get your personal safety score.","assessment","Check my safety"]
  ];
  var topics = [
    ["👁️","Online Privacy","Control what the internet knows about you.","privacy"],
    ["🔑","Password Security","Strong passwords and 2FA, made simple.","passwords"],
    ["🤖","AI & Deepfakes","Cloned voices and fake videos, explained clearly.","ai"]
  ];
  var steps = [
    ["Learn the tricks","Short, simple lessons on scams, passwords, privacy and AI fakes."],
    ["Practise safely","Try simulators and quizzes where mistakes cost nothing."],
    ["Build the habit","Daily challenges, XP and badges keep you sharp."]
  ];
  return ''+
  '<header class="hero"><div class="wrap hero-grid">'+
    '<div><span class="pill"><span class="dot"></span> CYBERSECURITY MADE SIMPLE</span>'+
    '<h1><span class="line word">Your Digital World.</span>'+
    '<span class="line word grad" style="animation-delay:.14s">Your Responsibility.</span></h1>'+
    '<p class="sub">Learn to spot scams, protect your accounts and money, and use the internet with confidence — in simple steps anyone can follow.</p>'+
    '<div class="cta-row"><a class="btn btn-primary" href="#/learn">▶ Start Learning</a>'+
    '<a class="btn btn-ghost" href="#/simulations">Explore Safety Tools</a></div>'+
    '<p class="hero-note"><b>'+ALL_LESSONS.length+' lessons</b> · <b>'+THREATS.length+' threats</b> explained · <b>'+QUIZ_BANK.length+' quiz questions</b> · free, no account</p></div>'+
    '<div class="globe-stage"><div class="globe-glow" aria-hidden="true"></div>'+
      '<canvas id="particles" aria-hidden="true"></canvas>'+
      '<button type="button" class="globe-pause" id="globePause" aria-pressed="false">⏸ Pause animation</button></div>'+
  '</div></header>'+

  '<section><div class="wrap">'+
    secHead("Safety tools","Start with one simple check","Pick a tool. Each one takes about two minutes.") +
    '<div class="grid g3">'+ tools.map(function(t,i){
      return '<a class="card card-link reveal" href="#/simulations" data-open-tab="'+t[3]+'" style="transition-delay:'+(i*0.07)+'s">'+
        '<div class="icon"><span style="font-size:24px">'+t[0]+'</span></div><h3>'+t[1]+'</h3><p>'+t[2]+'</p>'+
        '<span class="go">'+t[4]+' →</span></a>';
    }).join("") +'</div></div></section>'+

  '<section class="alt"><div class="wrap split">'+
    '<div>'+ secHead("Why it matters","Scammers trick people, not computers","Most attacks start with one convincing message. If you can recognise the trick, the attack fails — no expensive software needed.") +
    '<a class="text-link" href="#/threats">See the common threats →</a></div>'+
    '<div class="mini-rows reveal">'+
      [["🎯","They use urgency","“Your account closes today!” Pressure stops you thinking. Slow down and verify."],
       ["💸","One tap can cost savings","Sharing one OTP or scanning one QR code can empty a wallet in minutes."],
       ["🛡️","Simple habits stop most attacks","Unique passwords, 2FA and a pause before clicking block the majority."]]
      .map(function(r){ return '<div class="mini-row"><div class="icon"><span style="font-size:21px">'+r[0]+'</span></div>'+
        '<div><h3>'+r[1]+'</h3><p>'+r[2]+'</p></div></div>'; }).join("") +
    '</div></div></section>'+

  '<section><div class="wrap">'+
    secHead("Learn","Three topics that protect you most","Short lessons with real-life examples and a quick check at the end.") +
    '<div class="grid g3">'+ topics.map(function(f,i){
      return '<a class="card card-link reveal" href="#/learn" data-open-cat="'+f[3]+'" style="transition-delay:'+(i*0.07)+'s">'+
        '<div class="icon"><span style="font-size:24px">'+f[0]+'</span></div><h3>'+f[1]+'</h3><p>'+f[2]+'</p>'+
        '<span class="go">Open lessons →</span></a>';
    }).join("") +'</div>'+
    '<a class="text-link" href="#/learn">See all 8 topics and '+ALL_LESSONS.length+' lessons →</a>'+
  '</div></section>'+

  '<section class="alt"><div class="wrap">'+
    secHead("How it works","From beginner to shielded, in three steps","Follow the steps in order, or jump straight to what you need.") +
    '<div class="journey">'+ steps.map(function(s,i){
      return '<div class="road-step reveal" style="transition-delay:'+(i*0.07)+'s"><div class="n">'+(i+1)+'</div><h3>'+s[0]+'</h3><p>'+s[1]+'</p></div>';
    }).join("") +'</div>'+
    '<a class="text-link" href="#/simulations" data-open-tab="daily">Try today’s daily challenge →</a>'+
  '</div></section>'+

  '<section><div class="wrap"><div class="guardian-strip reveal">'+
    '<div class="g-face" aria-hidden="true">👻</div>'+
    '<div><span class="kicker">Meet your guide</span>'+
    '<h2>The Cyber Guardian watches with you</h2>'+
    '<p>He follows your cursor, explains each section, reacts to your quiz answers and celebrates your progress. Tap him any time for a tip or a tour.</p></div>'+
    '<button type="button" class="btn btn-primary" id="guardianHello">Say hello</button>'+
  '</div></div></section>'+

  '<section class="alt"><div class="wrap">'+
    secHead("Questions","Good questions, simple answers","The three things new visitors ask most.") +
    '<div class="faq-wrap">'+ FAQS.slice(0,3).map(function(f){
      return '<div class="faq-item reveal"><button type="button" aria-expanded="false">'+esc(f[0])+'<span class="chev">+</span></button>'+
             '<div class="faq-body">'+esc(f[1])+'</div></div>';
    }).join("") +'</div>'+
    '<a class="text-link" href="#/about">Read all questions →</a>'+
  '</div></section>'+

  '<section><div class="wrap"><div class="cta-band reveal">'+
    '<h2>Your first step to a safer digital world starts here.</h2>'+
    '<p>Take one lesson, judge one scam message, and turn on 2FA today.</p>'+
    '<div class="cta-row" style="justify-content:center;animation:none"><a class="btn btn-primary" href="#/learn">Start Learning</a>'+
    '<a class="btn btn-ghost" href="#/dashboard">View My Dashboard</a></div>'+
  '</div></div></section>';
}
function initHomeGuardian(){
  var btn = document.getElementById("guardianHello");
  if(!btn) return;
  btn.addEventListener("click", function(){
    if(typeof Guardian !== "undefined"){
      Guardian.say("Hello! I am your Cyber Guardian. Start with one lesson, or try a safety tool — I will guide you and cheer your progress.");
    }
  });
}

/* ---------- LEARN ---------- */
var learnState = { cat:"", query:"" };
function viewLearn(){
  return '<div class="wrap page-head"><span class="kicker">Learn Center</span>'+
    '<h1>Learn cybersecurity, <span class="grad">step by step</span></h1>'+
    '<p>'+ALL_LESSONS.length+' short lessons in 8 topics. Pick one topic to begin.</p></div>'+
    '<section style="padding-top:30px"><div class="wrap">'+
    '<div class="toolbar"><div class="search-box"><span aria-hidden="true">🔎</span>'+
    '<input id="lessonSearch" type="search" placeholder="Search lessons — try “OTP”, “deepfake”, “QR”…" aria-label="Search lessons"></div>'+
    '<span class="tag" id="learnProgressTag"></span></div>'+
    '<div id="learnBody"></div></div></section>';
}
function initLearn(){
  var search = document.getElementById("lessonSearch");
  search.value = learnState.query;
  search.addEventListener("input", function(){ learnState.query = search.value; renderLearnBody(); });
  renderLearnBody();
}
function renderLearnBody(){
  var body = document.getElementById("learnBody");
  var done = profile.completed.length;
  document.getElementById("learnProgressTag").textContent = done+" / "+ALL_LESSONS.length+" lessons completed";
  var q = learnState.query.trim().toLowerCase();
  if(q){
    var hits = ALL_LESSONS.filter(function(l){
      return (l.title+" "+l.catName+" "+l.what).toLowerCase().indexOf(q) !== -1;
    });
    body.innerHTML = hits.length
      ? '<div class="grid" style="gap:12px">'+hits.map(lessonRow).join("")+'</div>'
      : '<div class="empty">No lessons match “'+esc(learnState.query)+'”. Try “password”, “scam” or “privacy”.</div>';
    return;
  }
  if(learnState.cat){
    var cat = categoryById(learnState.cat);
    var prog = catProgress(cat);
    body.innerHTML =
      '<button class="chip" id="backToCats" type="button">← All categories</button>'+
      '<div class="card" style="margin:18px 0 22px;display:flex;gap:20px;flex-wrap:wrap;align-items:center">'+
        '<div class="icon '+cat.color+'" style="margin:0"><span style="font-size:24px">'+cat.icon+'</span></div>'+
        '<div style="flex:1;min-width:220px"><h3 style="font-size:21px">'+cat.name+'</h3><p>'+cat.blurb+'</p></div>'+
        '<div style="min-width:180px;flex:0 1 240px"><div class="bar"><i style="width:'+prog.pct+'%"></i></div>'+
        '<p class="small muted" style="margin-top:7px">'+prog.done+' of '+prog.total+' completed · '+prog.pct+'%</p></div></div>'+
      '<div class="grid" style="gap:12px">'+
        cat.lessons.map(function(_,i){ return lessonRow(lessonById(cat.id+"-"+i)); }).join("")+
      '</div>';
    document.getElementById("backToCats").addEventListener("click", function(){
      learnState.cat=""; renderLearnBody(); observeReveals();
    });
    return;
  }
  body.innerHTML = '<div class="grid g2">' + CATEGORIES.map(function(cat,i){
    var prog = catProgress(cat);
    return '<button type="button" class="card cat-card reveal" data-cat="'+cat.id+'" style="transition-delay:'+(i%2*0.07)+'s">'+
      '<div class="icon '+cat.color+'"><span style="font-size:24px">'+cat.icon+'</span></div>'+
      '<h3>'+cat.name+'</h3><p>'+cat.blurb+'</p>'+
      '<div class="meta"><span class="tag">'+cat.lessons.length+' lessons</span>'+
      '<span class="tag">'+prog.done+' completed</span>'+
      (prog.pct===100?'<span class="risk low">CATEGORY COMPLETE ✓</span>':'')+'</div>'+
      '<div class="bar" style="margin-top:14px"><i style="width:'+prog.pct+'%"></i></div></button>';
  }).join("") + '</div>';
  body.querySelectorAll("[data-cat]").forEach(function(btn){
    btn.addEventListener("click", function(){ learnState.cat = btn.getAttribute("data-cat"); renderLearnBody(); observeReveals(); window.scrollTo(0,0); });
  });
  observeReveals();
}
function lessonRow(l){
  var done = profile.completed.indexOf(l.id) !== -1;
  return '<button type="button" class="lesson-row'+(done?" done":"")+'" data-lesson="'+l.id+'">'+
    '<span class="tick">✓</span><span style="flex:1"><b>'+esc(l.title)+'</b>'+
    '<span>'+esc(l.catName)+' · '+l.minutes+' min read'+(done?' · Completed (+20 XP earned)':' · +20 XP')+'</span></span>'+
    '<span aria-hidden="true" style="color:var(--cyan);font-weight:800">→</span></button>';
}
document.addEventListener("click", function(e){
  var row = e.target.closest ? e.target.closest("[data-lesson]") : null;
  if(row){ go("lesson/"+row.getAttribute("data-lesson")); return; }
  var catLink = e.target.closest ? e.target.closest("[data-open-cat]") : null;
  if(catLink){ learnState.cat = catLink.getAttribute("data-open-cat"); learnState.query=""; }
  var tabLink = e.target.closest ? e.target.closest("[data-open-tab]") : null;
  if(tabLink){ simState.tab = tabLink.getAttribute("data-open-tab"); }
});

/* ---------- LESSON DETAIL ---------- */
function viewLesson(id){
  var l = lessonById(id);
  if(!l) return '<section><div class="wrap"><div class="empty">Lesson not found. <a href="#/learn">Back to Learn Center</a></div></div></section>';
  var cat = categoryById(l.catId);
  var related = cat.lessons.map(function(_,i){ return lessonById(l.catId+"-"+i); })
    .filter(function(x){ return x.id!==l.id; }).slice(0,3);
  var done = profile.completed.indexOf(l.id) !== -1;
  function block(icon, title, inner){
    return '<div class="lesson-block reveal"><h3><span aria-hidden="true">'+icon+'</span> '+title+'</h3>'+inner+'</div>';
  }
  return '<div class="wrap page-head">'+
    '<button class="chip" type="button" onclick="location.hash=\'#/learn\'">← '+esc(l.catName)+'</button>'+
    '<h1 style="margin-top:18px">'+esc(l.title)+'</h1>'+
    '<p>'+esc(l.what)+'</p>'+
    '<p style="margin-top:14px;display:flex;gap:9px;flex-wrap:wrap"><span class="tag">⏱ '+l.minutes+' min</span>'+
    '<span class="tag">⚡ +20 XP on completion</span>'+(done?'<span class="risk low">COMPLETED ✓</span>':'')+'</p></div>'+
    '<section style="padding-top:28px"><div class="wrap lesson-body">'+
    block("⚙️","How it works","<p>"+esc(l.how)+"</p>")+
    block("🎭","Realistic example (fictional)",'<div class="example-box">'+esc(l.example)+'</div>')+
    block("⚠️","Warning signs",'<div class="warn-box"><ul>'+l.signs.map(function(s){return "<li>"+esc(s)+"</li>";}).join("")+'</ul></div>')+
    block("🛡️","How to prevent it",'<div class="good-box"><ul>'+l.prevent.map(function(s){return "<li>"+esc(s)+"</li>";}).join("")+'</ul></div>')+
    block("🚨","If you are affected","<p>"+esc(l.ifAffected)+"</p>")+
    block("💡","Key takeaway","<p><b style='color:var(--ink)'>"+esc(l.takeaway)+"</b></p>")+
    '<div class="lesson-block reveal" id="knowledgeCheck"><h3><span aria-hidden="true">🧠</span> Knowledge check</h3>'+
      '<p style="color:var(--ink);font-weight:600">'+esc(l.checkQ)+'</p><div id="kcOptions">'+
      l.options.map(function(o,i){ return '<button type="button" class="opt-btn" data-kc="'+i+'">'+esc(o)+'</button>'; }).join("")+
      '</div><div class="feedback" id="kcFeedback" aria-live="polite"><b id="kcVerdict"></b><p id="kcWhy"></p></div></div>'+
    '<div class="lesson-block reveal" style="text-align:center">'+
      (done
        ? '<h3 style="justify-content:center">✓ Lesson completed</h3><p>You earned 20 XP for this lesson. Re-read anytime to refresh.</p>'
        : '<h3 style="justify-content:center">Finished reading?</h3><p>Mark this lesson complete to earn 20 XP and update your dashboard.</p>')+
      '<div class="cta-row" style="justify-content:center;animation:none">'+
      (done?'':'<button class="btn btn-primary" id="completeLesson" type="button">✓ Mark complete (+20 XP)</button>')+
      '<a class="btn btn-ghost" href="#/learn">More lessons</a></div></div>'+
    '<div class="reveal"><h3 style="margin-bottom:14px">Related lessons</h3><div class="grid" style="gap:12px">'+
      related.map(lessonRow).join("")+'</div></div>'+
    '</div></section>';
}
function initLesson(id){
  var l = lessonById(id);
  if(!l) return;
  learnState.cat = l.catId;
  var answered = false;
  document.querySelectorAll("[data-kc]").forEach(function(btn){
    btn.addEventListener("click", function(){
      if(answered) return;
      answered = true;
      var pick = +btn.getAttribute("data-kc"), right = pick===l.answer;
      document.querySelectorAll("[data-kc]").forEach(function(b,i){
        b.disabled = true;
        if(i===l.answer) b.classList.add("right");
        else if(i===pick) b.classList.add("wrong");
      });
      var fb = document.getElementById("kcFeedback");
      fb.className = "feedback show " + (right?"right":"wrong");
      document.getElementById("kcVerdict").textContent = right ? "✓ Correct!" : "✕ Not quite — the highlighted answer is right.";
      document.getElementById("kcWhy").textContent = l.checkWhy;
      if(right) awardXp(5, "Knowledge check correct: "+l.title);
      if(typeof Guardian !== "undefined") Guardian.onKnowledgeCheck(right);
    });
  });
  var completeBtn = document.getElementById("completeLesson");
  if(completeBtn) completeBtn.addEventListener("click", function(){
    if(profile.completed.indexOf(l.id)===-1){
      profile.completed.push(l.id); saveProfile();
      awardXp(20, "Lesson completed: "+l.title);
      checkAchievements();
      if(typeof Guardian !== "undefined") Guardian.onLessonComplete(l.title);
    }
    render();
  });
}

/* ---------- THREAT LIBRARY ---------- */
var threatState = { q:"", cat:"all", risk:"all", sort:"risk" };
function viewThreats(){
  var cats = ["all"].concat(THREATS.map(function(t){return t[1];}).filter(function(v,i,a){return a.indexOf(v)===i;}));
  return '<div class="wrap page-head"><span class="kicker">Threat Library</span>'+
    '<h1>Know every <span class="grad">threat by name</span></h1>'+
    '<p>'+THREATS.length+' common threats, explained simply. Tap any card for warning signs and what to do.</p></div>'+
    '<section style="padding-top:30px"><div class="wrap">'+
    '<div class="toolbar"><div class="search-box"><span aria-hidden="true">🔎</span>'+
    '<input id="threatSearch" type="search" placeholder="Search threats — try “OTP”, “QR”, “deepfake”…" aria-label="Search threats"></div>'+
    '<label class="small muted" for="threatCat">Category</label><select class="sel" id="threatCat">'+
      cats.map(function(c){return '<option value="'+c+'">'+(c==="all"?"All categories":c)+'</option>';}).join("")+'</select>'+
    '<label class="small muted" for="threatRisk">Risk</label><select class="sel" id="threatRisk">'+
      ["all","critical","high","medium"].map(function(r){return '<option value="'+r+'">'+(r==="all"?"All risk levels":r.charAt(0).toUpperCase()+r.slice(1))+'</option>';}).join("")+'</select>'+
    '<label class="small muted" for="threatSort">Sort</label><select class="sel" id="threatSort">'+
      '<option value="risk">Highest risk first</option><option value="name">Name A–Z</option><option value="cat">Category</option></select></div>'+
    '<p class="muted small" id="threatCount" style="margin-bottom:16px"></p>'+
    '<div id="threatGrid"></div></div></section>';
}
function initThreats(){
  ["threatSearch","threatCat","threatRisk","threatSort"].forEach(function(id){
    document.getElementById(id).addEventListener("input", function(e){
      if(id==="threatSearch") threatState.q = e.target.value;
      if(id==="threatCat") threatState.cat = e.target.value;
      if(id==="threatRisk") threatState.risk = e.target.value;
      if(id==="threatSort") threatState.sort = e.target.value;
      renderThreats();
    });
  });
  renderThreats();
}
function renderThreats(){
  var riskRank = {critical:0, high:1, medium:2, low:3};
  var q = threatState.q.trim().toLowerCase();
  var list = THREATS.filter(function(t){
    return (threatState.cat==="all" || t[1]===threatState.cat) &&
           (threatState.risk==="all" || t[2]===threatState.risk) &&
           (!q || (t[0]+" "+t[1]+" "+t[3]).toLowerCase().indexOf(q)!==-1);
  });
  list.sort(function(a,b){
    if(threatState.sort==="name") return a[0].localeCompare(b[0]);
    if(threatState.sort==="cat") return a[1].localeCompare(b[1]) || riskRank[a[2]]-riskRank[b[2]];
    return riskRank[a[2]]-riskRank[b[2]] || a[0].localeCompare(b[0]);
  });
  document.getElementById("threatCount").textContent = "Showing "+list.length+" of "+THREATS.length+" threats";
  var grid = document.getElementById("threatGrid");
  grid.innerHTML = list.length
    ? '<div class="grid g3">'+list.map(function(t){
        var idx = THREATS.indexOf(t);
        return '<article class="card reveal in"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">'+
          '<span class="risk '+t[2]+'">'+t[2].toUpperCase()+' RISK</span><span class="tag">'+esc(t[1])+'</span></div>'+
          '<h3>'+esc(t[0])+'</h3><p>'+esc(t[3])+'</p>'+
          '<p style="margin-top:12px;color:var(--amber);font-size:13.5px;font-weight:600">⚠ '+esc(t[4].split("|")[0])+'</p>'+
          '<button class="btn btn-ghost" type="button" data-threat="'+idx+'" style="margin-top:16px;padding:10px 18px">Full briefing →</button></article>';
      }).join("")+'</div>'
    : '<div class="empty">No threats match those filters. Try clearing the search.</div>';
  grid.querySelectorAll("[data-threat]").forEach(function(btn){
    btn.addEventListener("click", function(){ openThreat(+btn.getAttribute("data-threat")); });
  });
}
function openThreat(idx){
  var t = THREATS[idx], lesson = lessonById(t[9]);
  openModal(
    '<span class="risk '+t[2]+'">'+t[2].toUpperCase()+' RISK</span> <span class="tag">'+esc(t[1])+'</span>'+
    '<h3 id="modalTitle">'+esc(t[0])+'</h3><p>'+esc(t[3])+'</p>'+
    '<h4>⚠️ Warning signs</h4><ul>'+t[4].split("|").map(function(s){return "<li>"+esc(s)+"</li>";}).join("")+'</ul>'+
    '<h4>🎭 Example</h4><p>'+esc(t[5])+'</p>'+
    '<h4>💥 Potential impact</h4><p>'+esc(t[6])+'</p>'+
    '<h4>🛡️ Prevention</h4><ul>'+t[7].split("|").map(function(s){return "<li>"+esc(s)+"</li>";}).join("")+'</ul>'+
    '<h4>🚨 Recommended response</h4><p>'+esc(t[8])+'</p>'+
    '<div class="cta-row" style="animation:none">'+
    (lesson?'<a class="btn btn-primary" href="#/lesson/'+lesson.id+'" data-close-modal>Learn: '+esc(lesson.title)+'</a>':'')+
    '<button class="btn btn-ghost" type="button" data-close-modal>Close</button></div>'
  );
}
function openModal(html){
  var back = document.getElementById("modalBack");
  document.getElementById("modalBox").innerHTML =
    '<button type="button" data-close-modal aria-label="Close dialog" style="position:absolute;top:14px;right:14px;width:44px;height:44px;border-radius:50%;background:var(--panel2);border:1px solid var(--line);color:var(--ink);font-size:18px">✕</button>' + html;
  back.classList.add("show");
  back.querySelectorAll("[data-close-modal]").forEach(function(el){
    el.addEventListener("click", closeModal);
  });
  var first = back.querySelector("button, a");
  if(first) first.focus();
}
function closeModal(){ document.getElementById("modalBack").classList.remove("show"); }
document.getElementById("modalBack").addEventListener("click", function(e){
  if(e.target===this) closeModal();
});
document.addEventListener("keydown", function(e){
  if(e.key==="Escape") closeModal();
});

/* ---------- DIGITAL SAFETY (checklist + emergency + reporting) ---------- */
function viewSafety(){
  return '<div class="wrap page-head"><span class="kicker">Digital Safety</span>'+
    '<h1>Your safety checklist <span class="grad">&amp; emergency guides</span></h1>'+
    '<p>Tick off your protections, learn the golden rules, and know what to do if something goes wrong.</p></div>'+

    '<section style="padding-top:34px"><div class="wrap">'+
    secHead("Checklist","How strong is your shield?","Tick what you already do. Aim for 100%.")+
    '<div class="check-layout"><div class="grid" id="checkGrid" style="gap:12px"></div>'+
    '<aside class="score-panel reveal"><div id="checkRing"></div>'+
    '<p id="checkMsg" style="margin-top:14px"></p>'+
    '<button class="btn btn-ghost" id="checkReset" type="button" style="margin-top:16px">Reset checklist</button></aside></div>'+
    '</div></section>'+

    '<section class="alt"><div class="wrap">'+
    secHead("Golden rules","The safety pillars","Start with the first three today.")+
    '<div class="grid g3">'+
    [["Unique passwords + manager","A different long password per account, stored in a manager. One leak hurts one account — not your whole life."],
     ["Turn on 2FA everywhere","A stolen password alone becomes useless. Email, banking, wallets and social media first."],
     ["Never share your OTP","OTP, PIN and password are yours alone. Anyone asking is a scammer — hang up."],
     ["Check the real domain","Read addresses letter by letter. roblox.com is real; roblox.com.gt is a trap."],
     ["Update apps & phone","Updates fix holes attackers already know. Turn on auto-update."],
     ["Backup with 3-2-1","3 copies, 2 storage types, 1 away from home. Ransomware then loses."],
     ["Lock every device","PIN/biometric lock with auto-lock. A lost phone stays just a lost phone."],
     ["Think before you click","Urgency is the scammer's tool. Pause and verify through official channels."],
     ["Tighten privacy settings","Less public information means fewer convincing scams aimed at you."],
     ["Secure your Wi-Fi","Strong router password, WPA2/WPA3, mobile data for banking on the move."],
     ["Agree a family code word","Defeats voice-clone and impersonation emergencies in one question."],
     ["Verify before you pay","Screenshots are not payment; check your own app history, every time."]]
     .map(function(p,i){ return '<article class="card reveal" style="transition-delay:'+(i%3*0.07)+'s"><span class="mono" style="color:var(--faint);font-size:12px;font-weight:700">RULE '+(i+1<10?"0":"")+(i+1)+'</span><h3 style="margin-top:8px">'+p[0]+'</h3><p>'+p[1]+'</p></article>'; }).join("")+
    '</div></div></section>'+

    '<section><div class="wrap">'+
    secHead("Emergency help","If something goes wrong, start here","Calm steps for the most common emergencies.")+
    '<div style="max-width:860px">'+ EMERGENCY.map(function(g){
      return '<div class="faq-item reveal"><button type="button" aria-expanded="false">'+esc(g[0])+'<span class="chev">+</span></button>'+
             '<div class="faq-body">'+esc(g[1])+'</div></div>';
    }).join("") +'</div>'+

    '<div class="card reveal" style="margin-top:34px;border-color:rgba(251,113,133,.4)">'+
    '<h3 style="font-size:20px">🚨 If you got hacked — the first hour</h3>'+
    '<div class="timeline" style="margin-top:24px">'+
    [["Change passwords from a clean device","Email first, then banking/wallets, then social media. Long and unique each time."],
     ["Log out everywhere","Revoke all sessions and unknown devices/apps so the attacker is kicked out."],
     ["Turn on 2FA immediately","Make the stolen password useless on every recovered account."],
     ["Freeze the money","Call bank/wallet support to freeze and attempt reversal of unauthorised transfers."],
     ["Warn your contacts","Tell friends/family not to trust money requests from your accounts."],
     ["Preserve evidence","Screenshots with URLs, timestamps, transaction IDs — before anything is deleted."],
     ["Report officially","Nepal Police Cyber Bureau or nearest police office, with evidence and ID copy."]]
     .map(function(s,i){ return '<div class="step" data-n="'+(i+1)+'"><h3>'+s[0]+'</h3><p>'+s[1]+'</p></div>'; }).join("")+
    '</div></div>'+

    '<div class="card reveal" style="margin-top:22px">'+
    '<h3 style="font-size:20px">🇳🇵 Reporting cybercrime in Nepal — official route</h3>'+
    '<p style="margin-top:10px">The <b style="color:var(--ink)">Nepal Police Cyber Bureau</b> (Bhotahity, Kathmandu) publishes complaint forms for online financial fraud, fake/hacked IDs, obscene content and other cases on its official reporting page. Attach a copy of your ID (citizenship/national ID/passport; birth registration for minors) plus clear screenshots and URLs.</p>'+
    '<ul style="color:var(--muted);padding-left:20px;display:grid;gap:7px;margin:14px 0">'+
    '<li>Submit in person at your nearest district, area or ward police office, police range or circle — or at the Cyber Bureau office in Bhotahity.</li>'+
    '<li>If you cannot attend in person, email the complete application and attachments to <b style="color:var(--ink)">cyberbureau@nepalpolice.gov.np</b>.</li>'+
    '<li>For stolen money, contact your bank or wallet provider first — they may freeze or reverse transfers.</li>'+
    '<li>Beware fake “police” or “recovery agent” accounts asking for fees; use only official channels.</li></ul>'+
    '<a class="btn btn-primary" href="https://cyberbureau.nepalpolice.gov.np/report-cyber-crime/" target="_blank" rel="noopener">Official Cyber Bureau reporting page ↗</a>'+
    '<p class="small muted" style="margin-top:12px">Source: Nepal Police Cyber Bureau official website, checked at build time. Always confirm current instructions on the official site before acting.</p>'+
    '</div></div></section>'+

    '<section class="alt" style="border-bottom:none"><div class="wrap"><div class="grid g2">'+
    '<article class="card reveal" style="padding:30px"><div class="icon violet"><span style="font-size:24px">👨‍👩‍👧</span></div>'+
    '<h3 style="font-size:20px">For parents &amp; kids</h3><p style="margin-top:8px">Children meet strangers first in games and chats — not on the street.</p>'+
    '<ul style="color:var(--muted);font-size:14.5px;padding-left:20px;margin:14px 0 0;display:grid;gap:8px">'+
    '<li>One rule early: <b style="color:var(--ink)">never share</b> name, school, photos, location or passwords — even with game “friends”.</li>'+
    '<li>Free Robux / game-currency offers are account-stealing scams.</li>'+
    '<li>Privacy settings + two-step verification on every child account; know the recovery email.</li>'+
    '<li>Agree: strange or scary message → screenshot and tell an adult, no punishment ever.</li>'+
    '<li>Check app permissions: a torch app needs no contacts or microphone.</li></ul></article>'+
    '<article class="card reveal" style="padding:30px"><div class="icon amber"><span style="font-size:24px">🏪</span></div>'+
    '<h3 style="font-size:20px">For small businesses</h3><p style="margin-top:8px">One fake payment screenshot or stolen page can close a shop\'s online income.</p>'+
    '<ul style="color:var(--muted);font-size:14.5px;padding-left:20px;margin:14px 0 0;display:grid;gap:8px">'+
    '<li><b style="color:var(--ink)">Verify payments in your own app</b> — never trust customer screenshots.</li>'+
    '<li>Separate staff accounts; never share one admin password.</li>'+
    '<li>2FA on social pages, email and merchant wallets today.</li>'+
    '<li>Weekly backups of customer lists, invoices and photos.</li>'+
    '<li>Train staff: “bank officer” or “Meta support” asking for codes is always a scammer.</li></ul></article>'+
    '</div></div></section>';
}
function initChecklist(){
  var grid = document.getElementById("checkGrid");
  grid.innerHTML = CHECKLIST.map(function(c,i){
    var checked = profile.checklist.indexOf(i)!==-1;
    return '<label class="check-item'+(checked?" done":"")+'"><input type="checkbox" aria-label="'+esc(c[0])+'" data-i="'+i+'"'+(checked?" checked":"")+
      '><span><b>'+esc(c[0])+'</b><span>'+esc(c[1])+'</span></span></label>';
  }).join("");
  function update(){
    var boxes = grid.querySelectorAll("input"), done = 0;
    profile.checklist = [];
    boxes.forEach(function(b){
      b.closest(".check-item").classList.toggle("done", b.checked);
      if(b.checked){ done++; profile.checklist.push(+b.getAttribute("data-i")); }
    });
    saveProfile();
    var pct = Math.round(done/boxes.length*100);
    document.getElementById("checkRing").innerHTML = ringSvg(pct, "SHIELD");
    var msg;
    if(pct===100) msg = "🛡️ Full shield. Now help your family reach 100% too.";
    else if(pct>=75) msg = "Almost there — "+done+" of "+boxes.length+" done. Finish the last few this week.";
    else if(pct>=50) msg = "Halfway protected ("+done+"/"+boxes.length+"). The rest is where scammers still get in.";
    else if(pct>0) msg = done+" of "+boxes.length+" done. Next best step: 2FA on email and banking.";
    else msg = "Tick your first item to start building your shield.";
    document.getElementById("checkMsg").textContent = msg;
  }
  grid.addEventListener("change", update);
  document.getElementById("checkReset").addEventListener("click", function(){
    grid.querySelectorAll("input").forEach(function(b){ b.checked=false; });
    update();
  });
  update();
}
function initAccordions(){
  document.querySelectorAll(".faq-item > button").forEach(function(btn){
    btn.addEventListener("click", function(){
      var item = btn.parentElement, open = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
    });
  });
}
