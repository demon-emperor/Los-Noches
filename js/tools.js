/* ============================================================
   js/tools.js — Interactive tools: phishing simulator, scam simulator, safety assessment, password checker, daily challenge.
   Plain JavaScript, no build step. Load order is set in index.html.
   ============================================================ */
"use strict";
/* ---------- SIMULATIONS ---------- */
var simState = { tab:"phishing" };
function viewSimulations(){
  var tabs = [["phishing","🎣 Phishing Simulator"],["scam","🕵️ Scam Simulator"],
              ["assessment","🛡️ Safety Assessment"],["password","🔐 Password Checker"],["daily","🔥 Daily Challenge"]];
  return '<div class="wrap page-head"><span class="kicker">Simulations</span>'+
    '<h1>Practise safely. <span class="grad">Fail here, not for real.</span></h1>'+
    '<p>Practise with fake messages and stories. Mistakes here cost nothing.</p></div>'+
    '<section style="padding-top:30px"><div class="wrap">'+
    '<div class="tabs" role="tablist">'+ tabs.map(function(t){
      return '<button type="button" class="chip'+(simState.tab===t[0]?" on":"")+'" data-tab="'+t[0]+'" role="tab">'+t[1]+'</button>';
    }).join("") +'</div>'+
    '<div id="simPanel"></div></div></section>';
}
function initSimulations(){
  document.querySelectorAll("[data-tab]").forEach(function(btn){
    btn.addEventListener("click", function(){
      simState.tab = btn.getAttribute("data-tab");
      document.querySelectorAll("[data-tab]").forEach(function(b){
        b.classList.toggle("on", b.getAttribute("data-tab")===simState.tab);
      });
      renderSimPanel();
    });
  });
  renderSimPanel();
}
function renderSimPanel(){
  var panel = document.getElementById("simPanel");
  if(simState.tab==="phishing") panel.innerHTML = phishingHtml(), initPhishing();
  else if(simState.tab==="scam") panel.innerHTML = scamHtml(), initScam();
  else if(simState.tab==="assessment") panel.innerHTML = assessmentHtml(), initAssessment();
  else if(simState.tab==="password") panel.innerHTML = passwordHtml(), initPassword();
  else panel.innerHTML = dailyHtml(), initDaily();
  observeReveals();
  if(typeof Guardian !== "undefined") Guardian.onSimTab(simState.tab);
}

/* --- Phishing simulator --- */
var phish = { list:[], i:0, score:0, level:"all", answered:false };
function phishingHtml(){
  return '<div class="tool" style="max-width:780px;margin:0 auto">'+
    '<div style="display:flex;gap:9px;flex-wrap:wrap;margin-bottom:20px" id="phishLevels">'+
    ["all","beginner","intermediate","advanced"].map(function(l){
      return '<button type="button" class="chip'+(phish.level===l?" on":"")+'" data-level="'+l+'">'+
        (l==="all"?"All levels":l.charAt(0).toUpperCase()+l.slice(1))+'</button>';
    }).join("")+'</div><div id="phishBody"></div></div>';
}
function initPhishing(){
  document.querySelectorAll("#phishLevels [data-level]").forEach(function(btn){
    btn.addEventListener("click", function(){
      phish.level = btn.getAttribute("data-level");
      document.querySelectorAll("#phishLevels [data-level]").forEach(function(b){
        b.classList.toggle("on", b.getAttribute("data-level")===phish.level);
      });
      startPhishing();
    });
  });
  startPhishing();
}
function startPhishing(){
  phish.list = shuffle(PHISHING.filter(function(s){ return phish.level==="all" || s[0]===phish.level; }));
  phish.i = 0; phish.score = 0;
  renderPhishing();
}
function renderPhishing(){
  var body = document.getElementById("phishBody");
  if(phish.i >= phish.list.length){
    var pct = Math.round(phish.score/phish.list.length*100);
    var xp = phish.score*10;
    body.innerHTML = '<div class="score-box"><div class="big">'+phish.score+'/'+phish.list.length+'</div>'+
      '<h3>'+(pct>=80?"🎣 Phishing Pro":pct>=60?"Strong instincts":"Keep practising")+'</h3>'+
      '<p>'+(pct>=80?"Excellent — you read senders, domains and pressure tactics like a professional. Teach these signs to your family.":
              pct>=60?"Good. Review the misses: urgency, strange domains and OTP requests are the biggest red flags.":
              "Scammers would likely catch you today, but this is very learnable: never share OTP, never pay to receive, verify in official apps.")+'</p>'+
      '<p class="mono" style="color:var(--amber);margin-top:14px">+'+xp+' XP earned</p>'+
      '<div class="cta-row" style="justify-content:center;animation:none"><button class="btn btn-primary" id="phishAgain" type="button">↻ Play again</button>'+
      '<a class="btn btn-ghost" href="#/learn">Study phishing lesson</a></div></div>';
    if(!phish.awarded){
      phish.awarded = true;
      profile.simBest.phishing = Math.max(profile.simBest.phishing||0, pct);
      saveProfile();
      awardXp(xp, "Phishing simulator: "+phish.score+"/"+phish.list.length);
      if(pct>=80) unlock("phishing-pro");
    }
    document.getElementById("phishAgain").addEventListener("click", function(){ phish.awarded=false; startPhishing(); });
    return;
  }
  phish.awarded = false;
  var s = phish.list[phish.i];
  phish.answered = false;
  body.innerHTML =
    '<div class="sim-top"><span class="mono muted small">Message '+(phish.i+1)+' of '+phish.list.length+
    ' · '+esc(s[0])+' · '+esc(s[1])+'</span>'+
    '<div class="bar sim-progress"><i style="width:'+(phish.i/phish.list.length*100)+'%"></i></div>'+
    '<span class="mono small" style="color:var(--green)">Score '+phish.score+'</span></div>'+
    '<div class="msg"><div class="msg-head"><div class="avatar" style="background:'+(s[5]?"#fb7185":"#34d399")+'">'+esc(s[2].charAt(0))+'</div>'+
    '<div><b>'+esc(s[2])+'</b><span>'+esc(s[3])+'</span></div></div><p>'+esc(s[4])+'</p></div>'+
    '<div class="choice-btns"><button type="button" id="phSafe">✓ Safe</button><button type="button" id="phScam">⚠ Scam</button></div>'+
    '<div class="feedback" id="phFeedback" aria-live="polite"><b id="phVerdict"></b><p id="phWhy"></p>'+
    '<p><b style="color:var(--ink)">Safest action:</b> <span id="phAction"></span></p>'+
    '<button class="btn btn-primary" id="phNext" type="button" style="margin-top:16px;border:none">'+
    (phish.i===phish.list.length-1?"See my result →":"Next message →")+'</button></div>';
  function answer(saidScam){
    if(phish.answered) return;
    phish.answered = true;
    var right = saidScam===s[5];
    if(right) phish.score++;
    var safeBtn = document.getElementById("phSafe"), scamBtn = document.getElementById("phScam");
    safeBtn.disabled = scamBtn.disabled = true;
    (saidScam?scamBtn:safeBtn).className = right?"picked-right":"picked-wrong";
    var fb = document.getElementById("phFeedback");
    fb.className = "feedback show "+(right?"right":"wrong");
    document.getElementById("phVerdict").textContent =
      (right?"✓ Correct — ":"✕ Not quite — ")+(s[5]?"this is a SCAM.":"this one is SAFE.");
    document.getElementById("phWhy").textContent = "Warning signs: "+s[6];
    document.getElementById("phAction").textContent = s[7];
    if(typeof Guardian !== "undefined") Guardian.reactAnswer(right, "phishing");
  }
  document.getElementById("phSafe").addEventListener("click", function(){ answer(false); });
  document.getElementById("phScam").addEventListener("click", function(){ answer(true); });
  document.getElementById("phNext").addEventListener("click", function(){ phish.i++; renderPhishing(); });
}

/* --- Scam simulator --- */
var scam = { i:0, safe:0, answered:false, awarded:false };
function scamHtml(){
  return '<div class="tool" style="max-width:780px;margin:0 auto"><div id="scamBody"></div></div>';
}
function initScam(){ scam.i=0; scam.safe=0; scam.awarded=false; renderScam(); }
function renderScam(){
  var body = document.getElementById("scamBody");
  if(scam.i >= SCAM_SCENARIOS.length){
    body.innerHTML = '<div class="score-box"><div class="big">'+scam.safe+'/'+SCAM_SCENARIOS.length+'</div>'+
      '<h3>'+(scam.safe>=7?"🕵️ Scam Spotter":scam.safe>=5?"Sharp instincts":"Scammers beware — soon")+'</h3>'+
      '<p>You made the safe choice in '+scam.safe+' of '+SCAM_SCENARIOS.length+' scenarios. '+
      (scam.safe>=6?"That judgement protects real money. Share these patterns with family.":"Replay and study the explanations — each pattern repeats in real life with new costumes.")+'</p>'+
      '<p class="mono" style="color:var(--amber);margin-top:14px">+'+(scam.safe*10)+' XP earned</p>'+
      '<div class="cta-row" style="justify-content:center;animation:none"><button class="btn btn-primary" id="scamAgain" type="button">↻ Play again</button>'+
      '<a class="btn btn-ghost" href="#/threats">Browse threat library</a></div></div>';
    if(!scam.awarded){
      scam.awarded = true;
      profile.simBest.scam = Math.max(profile.simBest.scam||0, scam.safe);
      saveProfile();
      awardXp(scam.safe*10, "Scam simulator: "+scam.safe+" safe choices");
      if(scam.safe>=6) unlock("scam-spotter");
    }
    document.getElementById("scamAgain").addEventListener("click", initScam);
    return;
  }
  var s = SCAM_SCENARIOS[scam.i];
  scam.answered = false;
  body.innerHTML =
    '<div class="sim-top"><span class="mono muted small">Scenario '+(scam.i+1)+' of '+SCAM_SCENARIOS.length+'</span>'+
    '<div class="bar sim-progress"><i style="width:'+(scam.i/SCAM_SCENARIOS.length*100)+'%"></i></div>'+
    '<span class="mono small" style="color:var(--green)">Safe choices '+scam.safe+'</span></div>'+
    '<h3 style="font-size:21px;margin-bottom:10px">'+esc(s[0])+'</h3>'+
    '<div class="msg"><p>'+esc(s[1])+'</p></div>'+
    '<p style="font-weight:700;margin-top:18px">What do you do?</p><div id="scamChoices">'+
    shuffle(s[2].map(function(c,idx){ return {c:c, idx:idx}; })).map(function(o){
      return '<button type="button" class="opt-btn" data-choice="'+o.idx+'">'+esc(o.c[0])+'</button>';
    }).join("")+'</div>'+
    '<div class="feedback" id="scamFeedback" aria-live="polite"><b id="scamVerdict"></b><p id="scamWhy"></p>'+
    '<button class="btn btn-primary" id="scamNext" type="button" style="margin-top:16px;border:none">'+
    (scam.i===SCAM_SCENARIOS.length-1?"See my result →":"Next scenario →")+'</button></div>';
  body.querySelectorAll("[data-choice]").forEach(function(btn){
    btn.addEventListener("click", function(){
      if(scam.answered) return;
      scam.answered = true;
      var choice = s[2][+btn.getAttribute("data-choice")];
      if(choice[1]) scam.safe++;
      body.querySelectorAll("[data-choice]").forEach(function(b){
        b.disabled = true;
        var c = s[2][+b.getAttribute("data-choice")];
        if(c[1]) b.classList.add("right");
        else if(b===btn) b.classList.add("wrong");
      });
      var fb = document.getElementById("scamFeedback");
      fb.className = "feedback show "+(choice[1]?"right":"wrong");
      document.getElementById("scamVerdict").textContent = choice[1]?"✓ Safe choice":"✕ That is what the scammer wants";
      document.getElementById("scamWhy").textContent = choice[2];
      if(typeof Guardian !== "undefined") Guardian.reactAnswer(choice[1], "scam");
    });
  });
  document.getElementById("scamNext").addEventListener("click", function(){ scam.i++; renderScam(); });
}

/* --- Digital Safety Assessment --- */
var assess = { i:0, answers:[] };
function assessmentHtml(){
  return '<div class="tool" style="max-width:780px;margin:0 auto"><div id="assessBody"></div></div>';
}
function initAssessment(){ assess.i=0; assess.answers=[]; renderAssessment(); }
function renderAssessment(){
  var body = document.getElementById("assessBody");
  if(assess.i >= ASSESSMENT.length){ renderAssessmentResult(body); return; }
  var q = ASSESSMENT[assess.i];
  body.innerHTML =
    '<div class="sim-top"><span class="mono muted small">Question '+(assess.i+1)+' of '+ASSESSMENT.length+' · '+esc(q[0])+'</span>'+
    '<div class="bar sim-progress"><i style="width:'+(assess.i/ASSESSMENT.length*100)+'%"></i></div></div>'+
    '<h3 style="font-size:20px">'+esc(q[1])+'</h3><div>'+
    q.slice(2).map(function(o,i){ return '<button type="button" class="opt-btn" data-score="'+o[1]+'">'+esc(o[0])+'</button>'; }).join("")+
    '</div><p class="small muted" style="margin-top:18px">Educational self-check of habits — not a real security audit of your devices or accounts.</p>';
  body.querySelectorAll("[data-score]").forEach(function(btn){
    btn.addEventListener("click", function(){
      assess.answers.push({ cat:q[0], score:+btn.getAttribute("data-score") });
      assess.i++;
      renderAssessment();
    });
  });
}
function renderAssessmentResult(body){
  var cats = {}, total = 0, max = ASSESSMENT.length*2;
  assess.answers.forEach(function(a){
    cats[a.cat] = cats[a.cat] || {score:0, max:0};
    cats[a.cat].score += a.score; cats[a.cat].max += 2; total += a.score;
  });
  var pct = Math.round(total/max*100);
  var catList = Object.keys(cats).map(function(c){
    return { name:c, pct:Math.round(cats[c].score/cats[c].max*100) };
  }).sort(function(a,b){ return a.pct-b.pct; });
  var weakest = catList.slice(0,3);
  var firstTime = !profile.assessment;
  profile.assessment = { pct:pct, cats:catList, date:todayKey() };
  saveProfile(); checkAchievements();
  if(firstTime) awardXp(30, "Digital Safety Assessment completed");
  body.innerHTML =
    '<div style="text-align:center">'+ringSvg(pct,"SAFETY SCORE")+
    '<h3 style="font-size:24px;margin-top:16px">'+(pct>=80?"🛡️ Strong shield":pct>=55?"Getting safer":"High risk — fixable fast")+'</h3>'+
    '<p class="muted" style="max-width:520px;margin:8px auto 0">Your educational safety score is <b style="color:var(--ink)">'+pct+'%</b>. '+
    'This reflects reported habits, not a technical audit. Focus on your weakest areas below.</p></div>'+
    '<div style="margin-top:26px">'+catList.map(function(c){
      return '<div class="cat-bar-row"><span>'+esc(c.name)+'</span><div class="bar"><i style="width:'+c.pct+'%"></i></div><b>'+c.pct+'%</b></div>';
    }).join("")+'</div>'+
    '<h3 style="margin:28px 0 12px">Your improvement plan</h3>'+
    weakest.map(function(c){
      var advice = ASSESSMENT_ADVICE[c.name], lesson = lessonById(advice[1]);
      return '<div class="card" style="margin-bottom:12px"><b>'+esc(c.name)+' — '+c.pct+'%</b>'+
        '<p style="margin-top:6px">'+esc(advice[0])+'</p>'+
        (lesson?'<p style="margin-top:10px"><a href="#/lesson/'+lesson.id+'" style="font-weight:700;text-decoration:none">Suggested lesson: '+esc(lesson.title)+' →</a></p>':'')+'</div>';
    }).join("")+
    '<div class="cta-row" style="animation:none"><button class="btn btn-ghost" id="assessAgain" type="button">↻ Retake assessment</button>'+
    '<a class="btn btn-primary" href="#/safety">Open safety checklist</a></div>';
  document.getElementById("assessAgain").addEventListener("click", initAssessment);
  if(typeof Guardian !== "undefined") Guardian.onAssessmentComplete(pct);
}

/* --- Password checker (preserved & improved from original) --- */
function passwordHtml(){
  return '<div class="tool"><div class="tool-grid"><div>'+
    '<label class="f-label" for="pwInput">Test a password</label>'+
    '<div class="pw-row"><input id="pwInput" type="password" placeholder="Type here to test…" autocomplete="off" spellcheck="false">'+
    '<button class="small-btn" id="pwToggle" type="button">Show</button></div>'+
    '<div class="meter"><i id="pwMeter"></i></div>'+
    '<div class="meter-meta"><span>Strength: <b id="pwLabel">—</b></span><span>Entropy: <b id="pwEntropy">0 bits</b></span><span>Length: <b id="pwLen">0</b></span></div>'+
    '<ul class="checks" id="pwChecks">'+
    [["len","At least 12 characters"],["upper","Uppercase letter (A–Z)"],["lower","Lowercase letter (a–z)"],
     ["num","Number (0–9)"],["sym","Symbol (! @ # $ …)"],["common","Not a common / guessed password"]]
     .map(function(c){ return '<li data-k="'+c[0]+'"><span class="box">✓</span> '+c[1]+'</li>'; }).join("")+'</ul>'+
    '<div class="privacy">🔒 <span><b>Private by design:</b> this check runs only in your browser — nothing is transmitted or stored. Still, never type your real banking password into any website; test a similar pattern. Scores are educational estimates, not a guarantee.</span></div>'+
    '</div><div>'+
    '<label class="f-label">Generate a strong password</label>'+
    '<div class="gen-out" id="genOut">Press “Generate” ↓</div>'+
    '<label class="f-label" style="margin-top:18px" for="genLen">Length: <span id="genLenVal" class="mono">16</span> characters</label>'+
    '<input type="range" id="genLen" min="12" max="32" value="16" aria-label="Generated password length">'+
    '<div class="cta-row" style="animation:none;margin-top:6px"><button class="btn btn-primary" id="genBtn" type="button">↻ Generate</button>'+
    '<button class="btn btn-ghost" id="copyBtn" type="button">Copy password</button>'+
    '<button class="btn btn-ghost" id="testGenBtn" type="button">Test it</button></div>'+
    '<p class="muted" style="font-size:14px;margin-top:18px">Store generated passwords in a <b style="color:var(--ink)">password manager</b> and use a different one per account. Prefer words? A passphrase like <span class="mono" style="color:var(--green)">river-mango-bridge-42!</span> is long, strong and memorable.</p>'+
    '</div></div></div>';
}
var COMMON_PASSWORDS = ["password","123456","12345678","123456789","qwerty","abc123","111111","123123","admin","letmein","nepal","kathmandu","iloveyou","football","monkey","dragon","sunshine","princess","welcome","login","passw0rd","12345","1234567","654321","superman","trustno1"];
function initPassword(){
  var pwInput = document.getElementById("pwInput");
  function checkPw(){
    var v = pwInput.value, pool = 0;
    var has = { len:v.length>=12, upper:/[A-Z]/.test(v), lower:/[a-z]/.test(v),
      num:/[0-9]/.test(v), sym:/[^A-Za-z0-9]/.test(v),
      common: v.length>0 && COMMON_PASSWORDS.indexOf(v.toLowerCase())===-1 &&
              !/^(.)\1+$/.test(v) && !/^(0123|1234|2345|3456|4567|5678|6789|abcd|qwer)/i.test(v) };
    if(has.lower) pool+=26; if(has.upper) pool+=26; if(has.num) pool+=10; if(has.sym) pool+=33;
    var entropy = v.length && pool ? Math.round(v.length*Math.log2(pool)) : 0;
    if(!has.common && v.length) entropy = Math.min(entropy,18);
    var score = v.length ? Math.min(100, Math.round(entropy*1.15)) : 0;
    if(v.length && v.length<8) score = Math.min(score,30);
    var label, color;
    if(!v.length){ label="—"; color="var(--red)"; }
    else if(entropy<28){ label="Very weak — guessed in seconds"; color="var(--red)"; }
    else if(entropy<45){ label="Weak"; color="#fb923c"; }
    else if(entropy<65){ label="Okay — go longer"; color="var(--amber)"; }
    else if(entropy<90){ label="Strong"; color="var(--green)"; }
    else { label="Excellent"; color="var(--cyan)"; }
    var meter = document.getElementById("pwMeter");
    meter.style.width = score+"%"; meter.style.background = color;
    document.getElementById("pwLabel").textContent = label;
    document.getElementById("pwEntropy").textContent = entropy+" bits";
    document.getElementById("pwLen").textContent = v.length;
    document.querySelectorAll("#pwChecks li").forEach(function(li){
      li.classList.toggle("ok", !!has[li.getAttribute("data-k")]);
    });
  }
  pwInput.addEventListener("input", checkPw);
  document.getElementById("pwToggle").addEventListener("click", function(){
    var show = pwInput.type==="password";
    pwInput.type = show?"text":"password";
    this.textContent = show?"Hide":"Show";
  });
  var genOut = document.getElementById("genOut"), generated = "", genLen = document.getElementById("genLen");
  genLen.addEventListener("input", function(){ document.getElementById("genLenVal").textContent = genLen.value; });
  function randChar(set){
    var a = new Uint32Array(1); crypto.getRandomValues(a);
    return set[a[0]%set.length];
  }
  document.getElementById("genBtn").addEventListener("click", function(){
    var sets = ["ABCDEFGHJKLMNPQRSTUVWXYZ","abcdefghijkmnpqrstuvwxyz","23456789","!@#$%&*?-_+="];
    var all = sets.join(""), n = +genLen.value, out = sets.map(randChar);
    while(out.length<n) out.push(randChar(all));
    for(var i=out.length-1;i>0;i--){
      var a = new Uint32Array(1); crypto.getRandomValues(a);
      var j = a[0]%(i+1), t = out[i]; out[i]=out[j]; out[j]=t;
    }
    generated = out.join("");
    genOut.textContent = generated;
    document.getElementById("copyBtn").textContent = "Copy password";
  });
  document.getElementById("copyBtn").addEventListener("click", function(){
    if(!generated){ genOut.textContent = "Generate one first ↑"; return; }
    var btn = this;
    function done(){ btn.textContent="✓ Copied"; setTimeout(function(){ btn.textContent="Copy password"; },2000); }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(generated).then(done, function(){ fallbackCopy(); });
    } else fallbackCopy();
    function fallbackCopy(){
      var ta = document.createElement("textarea");
      ta.value = generated; document.body.appendChild(ta); ta.select();
      try{ document.execCommand("copy"); }catch(e){}
      document.body.removeChild(ta); done();
    }
  });
  document.getElementById("testGenBtn").addEventListener("click", function(){
    if(!generated){ genOut.textContent = "Generate one first ↑"; return; }
    pwInput.value = generated; pwInput.type = "text";
    document.getElementById("pwToggle").textContent = "Hide";
    checkPw();
  });
}

/* --- Daily challenge --- */
function dailyIndex(){
  var key = todayKey(), hash = 0;
  for(var i=0;i<key.length;i++) hash = (hash*31 + key.charCodeAt(i)) >>> 0;
  return hash % DAILY_POOL.length;
}
function dailyHtml(){
  return '<div class="tool" style="max-width:780px;margin:0 auto"><div id="dailyBody"></div></div>';
}
function initDaily(){
  var body = document.getElementById("dailyBody");
  var doneToday = profile.lastDaily === todayKey();
  var q = DAILY_POOL[dailyIndex()];
  var head = '<div class="sim-top"><span class="mono muted small">Daily challenge · '+todayKey()+'</span>'+
    '<span class="mono small" style="color:var(--amber)">🔥 Streak: '+profile.streak+' day'+(profile.streak===1?"":"s")+'</span></div>';
  if(doneToday){
    body.innerHTML = head+'<div class="score-box"><div class="big">🔥</div><h3>Today\'s challenge complete</h3>'+
      '<p>Come back tomorrow for a new question and keep your '+profile.streak+'-day streak alive. Meanwhile, a lesson or quiz earns more XP.</p>'+
      '<div class="cta-row" style="justify-content:center;animation:none"><a class="btn btn-primary" href="#/learn">Take a lesson</a>'+
      '<a class="btn btn-ghost" href="#/quiz">Quiz Center</a></div></div>';
    return;
  }
  body.innerHTML = head+'<h3 style="font-size:20px">'+esc(q[0])+'</h3><div id="dailyOpts">'+
    q[1].split("|").map(function(o,i){ return '<button type="button" class="opt-btn" data-daily="'+i+'">'+esc(o)+'</button>'; }).join("")+
    '</div><div class="feedback" id="dailyFb" aria-live="polite"><b id="dailyVerdict"></b><p id="dailyWhy"></p></div>'+
    '<p class="small muted" style="margin-top:16px">One challenge per day, seeded by date. Correct answer: +25 XP. Any attempt keeps your streak.</p>';
  var answered = false;
  body.querySelectorAll("[data-daily]").forEach(function(btn){
    btn.addEventListener("click", function(){
      if(answered) return;
      answered = true;
      var pick = +btn.getAttribute("data-daily"), right = pick===q[2];
      body.querySelectorAll("[data-daily]").forEach(function(b,i){
        b.disabled = true;
        if(i===q[2]) b.classList.add("right");
        else if(i===pick) b.classList.add("wrong");
      });
      var yesterday = new Date(Date.now()-86400000);
      var yKey = yesterday.getFullYear()+"-"+(yesterday.getMonth()+1)+"-"+yesterday.getDate();
      profile.streak = (profile.lastDaily===yKey) ? profile.streak+1 : 1;
      profile.lastDaily = todayKey();
      saveProfile();
      var fb = document.getElementById("dailyFb");
      fb.className = "feedback show "+(right?"right":"wrong");
      document.getElementById("dailyVerdict").textContent =
        (right?"✓ Correct! +25 XP":"✕ Not quite")+" · 🔥 "+profile.streak+"-day streak";
      document.getElementById("dailyWhy").textContent = q[3];
      if(right) awardXp(25, "Daily challenge correct");
      unlock("daily");
      if(typeof Guardian !== "undefined") Guardian.onDailyComplete(right);
    });
  });
}
