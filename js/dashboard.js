/* ============================================================
   js/dashboard.js — Dashboard (progress, badges, recommendations) and About / FAQ / privacy / terms views.
   Plain JavaScript, no build step. Load order is set in index.html.
   ============================================================ */
"use strict";
/* ---------- DASHBOARD ---------- */
function viewDashboard(){
  var level = levelOf(profile.xp), lp = Math.round(levelProgress(profile.xp)*100);
  var lessonPct = Math.round(profile.completed.length/ALL_LESSONS.length*100);
  var bestQuiz = profile.quizHistory.reduce(function(m,h){ return Math.max(m, Math.round(h.score/h.total*100)); }, 0);
  var recommended = ALL_LESSONS.filter(function(l){ return profile.completed.indexOf(l.id)===-1; }).slice(0,3);
  var name = profile.name || "Cyber Learner";
  return '<div class="wrap page-head"><span class="kicker">Dashboard</span>'+
    '<h1>Welcome back, <span class="grad">'+esc(name)+'</span></h1>'+
    '<p>Your progress, saved only on this device. No account needed.</p></div>'+
    '<section style="padding-top:30px"><div class="wrap">'+

    '<div class="card reveal" style="display:flex;gap:22px;flex-wrap:wrap;align-items:center;margin-bottom:16px">'+
      ringSvg(lessonPct,"LESSONS")+
      '<div style="flex:1;min-width:240px"><h3 style="font-size:22px">Level '+level+' · '+profile.xp+' XP</h3>'+
      '<p style="margin:8px 0 12px">'+(200-(profile.xp%200))+' XP to Level '+(level+1)+'. Earn XP from lessons (+20), knowledge checks (+5), quizzes, simulators and daily challenges.</p>'+
      '<div class="bar"><i style="width:'+lp+'%"></i></div></div>'+
      '<form id="nameForm" style="min-width:230px;flex:0 1 300px"><label class="f-label" for="nameInput">Display name (local only)</label>'+
      '<div style="display:flex;gap:9px"><input class="text-input" id="nameInput" maxlength="30" placeholder="Your name" value="'+esc(profile.name)+'">'+
      '<button class="btn btn-primary" type="submit" style="padding:12px 18px">Save</button></div></form></div>'+

    '<div class="dash-grid">'+
      [['⚡',profile.xp+' XP','Level '+level+' · '+lp+'% to next'],
       ['📚',profile.completed.length+' / '+ALL_LESSONS.length,'lessons completed'],
       ['🔥',profile.streak+' day'+(profile.streak===1?'':'s'),'daily challenge streak'],
       ['🧠',profile.quizHistory.length?bestQuiz+'%':'—','best quiz score'],
       ['🛡️',profile.assessment?profile.assessment.pct+'%':'—','safety assessment'+(profile.assessment?' · '+profile.assessment.date:'')],
       ['🎣',profile.simBest.phishing!==undefined?profile.simBest.phishing+'%':'—','best phishing simulator'],
       ['🕵️',profile.simBest.scam!==undefined?profile.simBest.scam+'/'+SCAM_SCENARIOS.length:'—','best scam simulator'],
       ['🏅',profile.achievements.length+' / '+ACHIEVEMENTS.length,'achievements earned']]
      .map(function(s,i){ return '<article class="card reveal" style="transition-delay:'+(i%4*0.06)+'s"><div style="font-size:26px">'+s[0]+'</div>'+
        '<div class="big-num" style="margin:8px 0 4px">'+s[1]+'</div><p>'+s[2]+'</p></article>'; }).join("")+
    '</div>'+

    '<div class="grid g2" style="margin-top:16px">'+
    '<article class="card reveal"><h3>Category progress</h3>'+
      CATEGORIES.map(function(cat){
        var p = catProgress(cat);
        return '<div class="cat-bar-row"><span>'+cat.icon+' '+esc(cat.name.split(" &")[0].split(" and ")[0])+'</span>'+
          '<div class="bar"><i style="width:'+p.pct+'%"></i></div><b>'+p.done+'/'+p.total+'</b></div>';
      }).join("")+
      '<p style="margin-top:16px"><a href="#/learn" style="font-weight:700;text-decoration:none">Continue learning →</a></p></article>'+

    '<article class="card reveal"><h3>Recommended next lessons</h3>'+
      (recommended.length
        ? '<div class="grid" style="gap:10px;margin-top:14px">'+recommended.map(lessonRow).join("")+'</div>'
        : '<p style="margin-top:10px">🎉 Every lesson completed. You are a CyberShield graduate — revisit the simulators to stay sharp.</p>')+
      '<h3 style="margin-top:24px">Daily challenge</h3><p style="margin-top:8px">'+
      (profile.lastDaily===todayKey()
        ? '✅ Completed today. Streak: 🔥 '+profile.streak+' day'+(profile.streak===1?'':'s')+'.'
        : 'Not done yet today — one question, +25 XP, keep the streak alive.')+
      '</p><p style="margin-top:10px"><a href="#/simulations" data-open-tab="daily" style="font-weight:700;text-decoration:none">Open daily challenge →</a></p></article>'+
    '</div>'+

    '<h2 style="font-size:26px;margin:40px 0 18px" class="reveal">Achievements</h2>'+
    '<div class="badge-grid">'+ ACHIEVEMENTS.map(function(a){
      var earned = profile.achievements.indexOf(a[0])!==-1;
      return '<div class="badge reveal'+(earned?" earned":"")+'"><div class="medal">'+a[1]+'</div>'+
        '<b>'+a[2]+'</b><span>'+a[3]+'</span>'+(earned?'<span style="display:block;color:var(--amber);font-weight:700;margin-top:6px">EARNED ✓</span>':'')+'</div>';
    }).join("") +'</div>'+

    '<div class="grid g2" style="margin-top:16px">'+
    '<article class="card reveal"><h3>Quiz history</h3>'+
      (profile.quizHistory.length
        ? profile.quizHistory.slice(0,8).map(function(h){
            return '<div class="history-row"><span style="text-transform:capitalize">'+esc(h.level)+'</span><span class="muted">'+esc(h.date)+'</span><b>'+h.score+'/'+h.total+'</b></div>';
          }).join("")
        : '<p style="margin-top:10px">No quizzes yet. <a href="#/quiz">Take your first quiz →</a></p>')+'</article>'+
    '<article class="card reveal"><h3>Assessment breakdown</h3>'+
      (profile.assessment
        ? profile.assessment.cats.map(function(c){
            return '<div class="cat-bar-row"><span>'+esc(c.name)+'</span><div class="bar"><i style="width:'+c.pct+'%"></i></div><b>'+c.pct+'%</b></div>';
          }).join("")+'<p style="margin-top:14px"><a href="#/simulations" data-open-tab="assessment" style="font-weight:700;text-decoration:none">Retake assessment →</a></p>'
        : '<p style="margin-top:10px">Not assessed yet. Seven habit areas, two minutes, personalised lesson plan. <a href="#/simulations" data-open-tab="assessment">Start →</a></p>')+'</article>'+
    '</div>'+

    '<div class="card reveal" style="margin-top:16px;border-color:rgba(251,113,133,.35)">'+
    '<h3>Reset progress</h3><p style="margin:8px 0 14px">Erase your local profile — XP, lessons, history, badges and checklist — from this browser. This cannot be undone.</p>'+
    '<button class="btn btn-ghost" id="resetProfile" type="button" style="border-color:rgba(251,113,133,.5);color:var(--red)">Reset all progress</button>'+
    '<span id="resetConfirm" style="margin-left:12px"></span></div>'+
    '</div></section>';
}
function initDashboard(){
  document.getElementById("nameForm").addEventListener("submit", function(e){
    e.preventDefault();
    profile.name = document.getElementById("nameInput").value.trim().slice(0,30);
    saveProfile();
    toast("Profile saved", "Display name updated on this device.");
    render();
  });
  var resetBtn = document.getElementById("resetProfile");
  resetBtn.addEventListener("click", function(){
    var zone = document.getElementById("resetConfirm");
    if(zone.dataset.armed){
      profile = defaultProfile();
      saveProfile();
      learnState.cat = ""; learnState.query = "";
      toast("Progress reset", "Fresh start — your shield begins again.");
      render();
    } else {
      zone.dataset.armed = "1";
      zone.innerHTML = '<b style="color:var(--red)">Tap Reset again to confirm.</b>';
      setTimeout(function(){ zone.dataset.armed=""; zone.innerHTML=""; }, 4000);
    }
  });
}

/* ---------- ABOUT ---------- */
function viewAbout(){
  return '<div class="wrap page-head"><span class="kicker">About CyberShield</span>'+
    '<h1>Learn. Detect. <span class="grad">Protect.</span></h1>'+
    '<p>Cybersecurity education in simple English, with Nepal-relevant examples.</p></div>'+
    '<section style="padding-top:34px"><div class="wrap">'+
    '<div class="grid g3">'+
    [["🎯","","Our mission","Make everyday internet users hard to scam: recognising phishing, protecting accounts and money, and knowing exactly what to do when something goes wrong."],
     ["🔭","violet","Our vision","A generation of digital citizens who verify before they trust, protect before they regret, and teach their families the same habits."],
     ["🎓","green","Educational goals","Structured lessons, realistic fictional simulations, honest self-assessment and gamified progress — real skills, practised safely, free for everyone."]]
     .map(function(c,i){ return '<article class="card reveal" style="transition-delay:'+(i*0.08)+'s"><div class="icon '+c[1]+'"><span style="font-size:24px">'+c[0]+'</span></div><h3>'+c[2]+'</h3><p>'+c[3]+'</p></article>'; }).join("")+
    '</div>'+

    '<div class="grid g2" style="margin-top:16px">'+
    '<article class="card reveal" style="padding:28px"><h3 style="font-size:20px">Why digital safety matters</h3>'+
    '<p style="margin-top:10px">Banking, wallets, school, work and family life now run through phones. Criminals followed — with fake messages, cloned voices and manufactured trust. Technology alone cannot stop a convincing lie told at the right moment; an informed person can. That is the gap CyberShield fills: practical awareness, in plain language, with the exact scam patterns people in Nepal actually face.</p>'+
    '<p style="margin-top:10px">CyberShield is an awareness platform, not a security product. It does not monitor devices, scan accounts, or replace your bank, wallet provider or the police.</p></article>'+

    '<article class="card reveal" style="padding:28px"><h3 style="font-size:20px">Feedback</h3>'+
    '<p style="margin:10px 0 16px">This is a static educational site with no server, so this form cannot send messages anywhere. Use it to draft feedback, then copy it into your own email or notes app.</p>'+
    '<form id="feedbackForm"><label class="f-label" for="fbName">Your name (optional)</label>'+
    '<input class="text-input" id="fbName" maxlength="60" placeholder="Name">'+
    '<label class="f-label" for="fbMsg" style="margin-top:14px">Feedback or lesson request</label>'+
    '<textarea class="text-input" id="fbMsg" maxlength="1000" placeholder="What should CyberShield teach next?" required></textarea>'+
    '<div class="cta-row" style="animation:none"><button class="btn btn-primary" type="submit">Prepare feedback text</button></div>'+
    '<p id="fbOut" class="small" style="margin-top:14px;color:var(--green)" aria-live="polite"></p></form></article></div>'+

    '<h2 style="font-size:28px;margin:44px 0 20px" class="reveal">Frequently asked questions</h2>'+
    '<div style="max-width:860px">'+ FAQS.map(function(f){
      return '<div class="faq-item reveal"><button type="button" aria-expanded="false">'+esc(f[0])+'<span class="chev">+</span></button>'+
             '<div class="faq-body">'+esc(f[1])+'</div></div>';
    }).join("") +'</div>'+

    '<div class="grid g2" style="margin-top:34px">'+
    '<article class="card reveal"><h3>Privacy policy (plain language)</h3>'+
    '<p style="margin-top:10px">CyberShield collects nothing. There are no accounts, no analytics and no tracking cookies in this page. Your learning progress is stored only in your own browser (localStorage) and never transmitted. The password checker runs locally and stores nothing you type. External links (such as the Nepal Police Cyber Bureau) are governed by those sites\' own policies.</p></article>'+
    '<article class="card reveal"><h3>Terms of use</h3>'+
    '<p style="margin-top:10px">Content is for education only and is not legal, financial or professional security advice. All scenarios are fictional. Always verify financial or account matters through official channels, and report crimes to the Nepal Police Cyber Bureau or your nearest police office. Use the simulators only for learning — never to deceive real people.</p></article>'+
    '</div></div></section>';
}
function initFeedback(){
  var form = document.getElementById("feedbackForm");
  if(!form) return;
  form.addEventListener("submit", function(e){
    e.preventDefault();
    var name = document.getElementById("fbName").value.trim();
    var msg = document.getElementById("fbMsg").value.trim();
    var text = "CyberShield feedback"+(name?" from "+name:"")+": "+msg;
    var out = document.getElementById("fbOut");
    function show(copied){
      out.textContent = (copied?"✓ Copied to clipboard — paste it into your email or notes. ":"Prepared text: ")+text;
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(function(){ show(true); }, function(){ show(false); });
    } else show(false);
  });
}
