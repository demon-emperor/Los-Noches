/* ============================================================
   js/quiz.js — Quiz Center: levels, randomized questions, scoring, history.
   Plain JavaScript, no build step. Load order is set in index.html.
   ============================================================ */
"use strict";
/* ---------- QUIZ CENTER ---------- */
var quiz = { level:"beginner", list:[], i:0, score:0, answered:false, awarded:false, started:false };
function viewQuiz(){
  return '<div class="wrap page-head"><span class="kicker">Quiz Center</span>'+
    '<h1>Test your <span class="grad">cyber instincts</span></h1>'+
    '<p>10 questions per run, with an explanation after each answer.</p></div>'+
    '<section style="padding-top:30px"><div class="wrap">'+
    '<div class="tool" style="max-width:780px;margin:0 auto">'+
    '<div style="display:flex;gap:9px;flex-wrap:wrap;margin-bottom:20px" id="quizLevels">'+
    ["beginner","intermediate","advanced","mixed"].map(function(l){
      return '<button type="button" class="chip'+(quiz.level===l?" on":"")+'" data-qlevel="'+l+'">'+
        (l==="mixed"?"Mixed (all levels)":l.charAt(0).toUpperCase()+l.slice(1))+'</button>';
    }).join("")+'</div><div id="quizBody"></div></div>'+
    '<div id="quizHistory" style="max-width:780px;margin:26px auto 0"></div>'+
    '</div></section>';
}
function initQuizCenter(){
  document.querySelectorAll("#quizLevels [data-qlevel]").forEach(function(btn){
    btn.addEventListener("click", function(){
      quiz.level = btn.getAttribute("data-qlevel");
      document.querySelectorAll("#quizLevels [data-qlevel]").forEach(function(b){
        b.classList.toggle("on", b.getAttribute("data-qlevel")===quiz.level);
      });
      startQuiz();
    });
  });
  startQuiz();
  renderQuizHistory();
}
function startQuiz(){
  var pool = QUIZ_BANK.filter(function(q){ return quiz.level==="mixed" || q[0]===quiz.level; });
  quiz.list = shuffle(pool).slice(0,10);
  quiz.i = 0; quiz.score = 0; quiz.awarded = false;
  renderQuizQ();
}
function renderQuizQ(){
  var body = document.getElementById("quizBody");
  if(quiz.i >= quiz.list.length){
    var pct = Math.round(quiz.score/quiz.list.length*100);
    body.innerHTML = '<div class="score-box"><div class="big">'+quiz.score+'/'+quiz.list.length+'</div>'+
      '<h3>'+(pct>=80?"🏆 Quiz Master level":pct>=60?"Strong shield":pct>=40?"Getting safer":"High risk — let's fix that")+'</h3>'+
      '<p>'+(pct>=80?"Outstanding. Try the next level up, or teach these answers to your family.":
              pct>=60?"Very good. The explanations you missed are your fastest upgrades.":
              "Every expert started here. Work through the Learn Center, then retake — questions reshuffle each run.")+'</p>'+
      '<p class="mono" style="color:var(--amber);margin-top:14px">+'+(quiz.score*10)+' XP earned</p>'+
      '<div class="cta-row" style="justify-content:center;animation:none"><button class="btn btn-primary" id="quizAgain" type="button">↻ Retake (new questions)</button>'+
      '<a class="btn btn-ghost" href="#/dashboard">My Dashboard</a></div></div>';
    if(!quiz.awarded){
      quiz.awarded = true;
      profile.quizHistory.unshift({ level:quiz.level, score:quiz.score, total:quiz.list.length, date:todayKey() });
      profile.quizHistory = profile.quizHistory.slice(0,12);
      saveProfile();
      awardXp(quiz.score*10, "Quiz ("+quiz.level+"): "+quiz.score+"/"+quiz.list.length);
      checkAchievements();
      renderQuizHistory();
      if(typeof Guardian !== "undefined") Guardian.onQuizComplete(pct);
    }
    document.getElementById("quizAgain").addEventListener("click", startQuiz);
    return;
  }
  var q = quiz.list[quiz.i];
  quiz.answered = false;
  body.innerHTML =
    '<div class="sim-top"><span class="mono muted small">Question '+(quiz.i+1)+' of '+quiz.list.length+' · '+esc(q[1])+'</span>'+
    '<div class="bar sim-progress"><i style="width:'+(quiz.i/quiz.list.length*100)+'%"></i></div>'+
    '<span class="mono small" style="color:var(--green)">Score '+quiz.score+'</span></div>'+
    '<h3 style="font-size:20px">'+esc(q[2])+'</h3><div id="quizOpts">'+
    q[3].split("|").map(function(o,i){ return '<button type="button" class="opt-btn" data-qopt="'+i+'">'+esc(o)+'</button>'; }).join("")+
    '</div><div class="feedback" id="quizFb" aria-live="polite"><b id="quizVerdict"></b><p id="quizWhy"></p>'+
    '<button class="btn btn-primary" id="quizNext" type="button" style="margin-top:16px;border:none">'+
    (quiz.i===quiz.list.length-1?"See my result →":"Next question →")+'</button></div>';
  body.querySelectorAll("[data-qopt]").forEach(function(btn){
    btn.addEventListener("click", function(){
      if(quiz.answered) return;
      quiz.answered = true;
      var pick = +btn.getAttribute("data-qopt"), right = pick===q[4];
      if(right) quiz.score++;
      body.querySelectorAll("[data-qopt]").forEach(function(b,i){
        b.disabled = true;
        if(i===q[4]) b.classList.add("right");
        else if(i===pick) b.classList.add("wrong");
      });
      var fb = document.getElementById("quizFb");
      fb.className = "feedback show "+(right?"right":"wrong");
      document.getElementById("quizVerdict").textContent = right?"✓ Correct!":"✕ Not quite";
      document.getElementById("quizWhy").textContent = q[5];
      if(typeof Guardian !== "undefined") Guardian.reactAnswer(right, "quiz");
    });
  });
  document.getElementById("quizNext").addEventListener("click", function(){ quiz.i++; renderQuizQ(); });
}
function renderQuizHistory(){
  var box = document.getElementById("quizHistory");
  if(!box) return;
  if(!profile.quizHistory.length){
    box.innerHTML = '<div class="empty">No quiz history yet — your results will appear here and on your dashboard.</div>';
    return;
  }
  box.innerHTML = '<div class="card"><h3>Recent quiz history</h3>'+
    profile.quizHistory.slice(0,6).map(function(h){
      return '<div class="history-row"><span style="text-transform:capitalize">'+esc(h.level)+' quiz</span>'+
        '<span class="muted">'+esc(h.date)+'</span><b>'+h.score+'/'+h.total+' ('+Math.round(h.score/h.total*100)+'%)</b></div>';
    }).join("")+'</div>';
}
