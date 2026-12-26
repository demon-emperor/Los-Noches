/* ============================================================
   js/effects.js — Visual effects: scroll reveal, card tilt, counters and the dotted hero globe canvas.
   Plain JavaScript, no build step. Load order is set in index.html.
   ============================================================ */
"use strict";
/* ---------- 4. Effects: reveal, tilt, counters, particles ---------- */
var revealObserver = new IntersectionObserver(function(entries){
  entries.forEach(function(e){
    if(e.isIntersecting){ e.target.classList.add("in"); revealObserver.unobserve(e.target); }
  });
},{threshold:.1});
function observeReveals(){
  document.querySelectorAll(".reveal:not(.in)").forEach(function(el){ revealObserver.observe(el); });
}
function attachTilt(){
  return; /* clean redesign: subtle CSS hover lift only, no 3D tilt */
  if(reducedMotion || !window.matchMedia("(pointer:fine)").matches) return;
  document.querySelectorAll(".card").forEach(function(card){
    if(card.dataset.tilt) return;
    card.dataset.tilt = "1";
    card.addEventListener("pointermove", function(e){
      var r = card.getBoundingClientRect();
      var x = (e.clientX-r.left)/r.width - .5, y = (e.clientY-r.top)/r.height - .5;
      card.style.transform = "translateY(-4px) perspective(800px) rotateX("+(-y*4)+"deg) rotateY("+(x*4)+"deg)";
    });
    card.addEventListener("pointerleave", function(){ card.style.transform = ""; });
  });
}
function animateCounters(){
  document.querySelectorAll("[data-count]").forEach(function(el){
    var target = +el.getAttribute("data-count");
    if(reducedMotion){ el.textContent = target; return; }
    var start = null;
    function tick(t){
      if(!start) start = t;
      var p = Math.min((t-start)/1200, 1);
      el.textContent = Math.round(target*(1-Math.pow(1-p,3)));
      if(p<1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}
var particleAnim = null;
var globeState = { paused:false, resizeHandler:null };
/* Lightweight dotted globe: rotating points, faint rings and arcs.
   Pauses via button, when the tab is hidden, and for reduced motion. */
function startParticles(){
  var canvas = document.getElementById("particles");
  if(!canvas) return;
  if(particleAnim) cancelAnimationFrame(particleAnim);
  if(globeState.resizeHandler) window.removeEventListener("resize", globeState.resizeHandler);
  var ctx = canvas.getContext("2d");
  var W = 0, H = 0, rot = 0.6, tilt = 0.42, targetTilt = 0.42, spin = 0.0035;
  var points = [], N = 430, golden = Math.PI * (3 - Math.sqrt(5));
  for(var i=0;i<N;i++){
    var y = 1 - (i/(N-1))*2, rad = Math.sqrt(Math.max(0, 1-y*y)), th = golden*i;
    points.push({ x:Math.cos(th)*rad, y:y, z:Math.sin(th)*rad });
  }
  var arcs = [[0.4,0.55,2.4,-0.25],[2.2,0.2,4.4,0.5],[4.6,-0.5,1.2,0.35],[5.5,0.65,3.4,-0.15]];
  function resize(){
    var dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    W = canvas.offsetWidth; H = canvas.offsetHeight;
    canvas.width = Math.round(W*dpr); canvas.height = Math.round(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    if(reducedMotion || globeState.paused) draw();
  }
  function project(p){
    var cx = Math.cos(rot), sx = Math.sin(rot);
    var x1 = p.x*cx + p.z*sx, z1 = -p.x*sx + p.z*cx;
    var cy = Math.cos(tilt), sy = Math.sin(tilt);
    var y2 = p.y*cy - z1*sy, z2 = p.y*sy + z1*cy;
    var R = Math.min(W,H)*0.40;
    return { x:W/2 + x1*R, y:H/2 + y2*R, z:z2, R:R };
  }
  function surface(lon, lat){
    return { x:Math.cos(lat)*Math.cos(lon), y:Math.sin(lat), z:Math.cos(lat)*Math.sin(lon) };
  }
  function draw(){
    if(!W || !H) return;
    ctx.clearRect(0,0,W,H);
    var R = Math.min(W,H)*0.40;
    /* soft rim */
    var rim = ctx.createRadialGradient(W/2,H/2,R*0.72,W/2,H/2,R*1.06);
    rim.addColorStop(0,"rgba(37,99,235,0)");
    rim.addColorStop(0.82,"rgba(56,189,248,0.10)");
    rim.addColorStop(1,"rgba(56,189,248,0)");
    ctx.fillStyle = rim;
    ctx.beginPath(); ctx.arc(W/2,H/2,R*1.06,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle = "rgba(96,165,250,0.28)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(W/2,H/2,R,0,Math.PI*2); ctx.stroke();
    /* latitude rings */
    [-0.6,-0.3,0,0.3,0.6].forEach(function(lat){
      ctx.beginPath();
      for(var s=0;s<=72;s++){
        var q = project(surface(s/72*Math.PI*2, lat));
        if(s===0) ctx.moveTo(q.x,q.y); else ctx.lineTo(q.x,q.y);
      }
      ctx.strokeStyle = "rgba(96,165,250,0.13)"; ctx.stroke();
    });
    /* arcs between places */
    arcs.forEach(function(a){
      var p1 = project(surface(a[0],a[1])), p2 = project(surface(a[2],a[3]));
      var mx = (p1.x+p2.x)/2, my = (p1.y+p2.y)/2;
      var dx = mx-W/2, dy = my-H/2, d = Math.sqrt(dx*dx+dy*dy) || 1;
      var lift = R*0.34;
      ctx.beginPath(); ctx.moveTo(p1.x,p1.y);
      ctx.quadraticCurveTo(mx+dx/d*lift, my+dy/d*lift, p2.x, p2.y);
      ctx.strokeStyle = "rgba(125,211,252,0.5)"; ctx.lineWidth = 1.3; ctx.stroke();
      [p1,p2].forEach(function(q){
        ctx.beginPath(); ctx.arc(q.x,q.y,3,0,Math.PI*2);
        ctx.fillStyle = "rgba(186,230,253,0.95)"; ctx.fill();
        ctx.beginPath(); ctx.arc(q.x,q.y,7,0,Math.PI*2);
        ctx.fillStyle = "rgba(56,189,248,0.20)"; ctx.fill();
      });
    });
    /* dotted sphere, far side dimmer */
    points.forEach(function(p){
      var q = project(p), front = (q.z+1)/2;
      ctx.beginPath();
      ctx.arc(q.x, q.y, 0.7 + front*1.5, 0, Math.PI*2);
      ctx.fillStyle = "rgba(125,211,252,"+(0.10+front*0.75).toFixed(3)+")";
      ctx.fill();
    });
  }
  function frame(){
    if(!document.body.contains(canvas)) return;
    if(!globeState.paused && !document.hidden){
      rot += spin;
      tilt += (targetTilt - tilt) * 0.04;
      draw();
    }
    particleAnim = requestAnimationFrame(frame);
  }
  globeState.resizeHandler = resize;
  window.addEventListener("resize", resize);
  var hero = canvas.closest ? canvas.closest(".hero") : null;
  if(hero && window.matchMedia("(pointer:fine)").matches){
    hero.addEventListener("pointermove", function(e){
      var r = hero.getBoundingClientRect();
      targetTilt = 0.42 + ((e.clientY-r.top)/r.height - 0.5) * 0.35;
    });
  }
  var pauseBtn = document.getElementById("globePause");
  if(pauseBtn){
    if(reducedMotion){
      pauseBtn.textContent = "▶ Play animation";
      pauseBtn.setAttribute("aria-pressed","true");
    }
    pauseBtn.addEventListener("click", function(){
      globeState.paused = !globeState.paused;
      pauseBtn.textContent = globeState.paused ? "▶ Play animation" : "⏸ Pause animation";
      pauseBtn.setAttribute("aria-pressed", globeState.paused ? "true" : "false");
      if(globeState.paused) draw();
    });
  }
  resize();
  draw();
  if(!reducedMotion) frame();
}
