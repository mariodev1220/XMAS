(function(){
  "use strict";
  var cfg = window.CONFIG || {};
  var ca = String(cfg.ca || "").trim();
  var x = String(cfg.x || "").trim();
  var SOL = "So11111111111111111111111111111111111111112";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var toastEl = document.getElementById("toast"), toastT;
  function toast(msg){
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(function(){ toastEl.classList.remove("show"); }, 2600);
  }
  function short(s){ return s.length > 14 ? s.slice(0,6) + "…" + s.slice(-4) : s; }

  // fill every CA / X slot from config
  var caEls = document.querySelectorAll("[data-ca]");
  for (var i=0;i<caEls.length;i++){ caEls[i].textContent = ca ? short(ca) : "TBA"; if (ca) caEls[i].title = ca; }
  var xEls = document.querySelectorAll("[data-x]");
  for (var j=0;j<xEls.length;j++){
    if (x){ var a=document.createElement("a"); a.href=x; a.target="_blank"; a.rel="noopener"; a.textContent=x.replace(/^https?:\/\/(www\.)?/,""); xEls[j].textContent=""; xEls[j].appendChild(a); }
    else xEls[j].textContent = "TBA";
  }
  var buys = document.querySelectorAll('[data-act="buy"]');
  for (var b=0;b<buys.length;b++){ if (ca) buys[b].href = "https://swap.pump.fun/?input=" + SOL + "&output=" + encodeURIComponent(ca); }
  var charts = document.querySelectorAll('[data-act="chart"]');
  for (var c=0;c<charts.length;c++){ if (ca) charts[c].href = "https://dexscreener.com/solana/" + encodeURIComponent(ca); }
  var xs = document.querySelectorAll('[data-act="x"]');
  for (var k=0;k<xs.length;k++){ if (x) xs[k].href = x; }

  function copyCA(){
    if (!ca){ toast("CA is TBA. Paste it into config.js once it drops ❄"); return; }
    function done(){ toast("CA copied. go ape responsibly 🎅"); }
    function fallback(){
      var t=document.createElement("textarea"); t.value=ca; t.setAttribute("readonly",""); t.style.position="fixed"; t.style.opacity="0";
      document.body.appendChild(t); t.select();
      try{ document.execCommand("copy"); done(); }catch(e){ toast("CA: " + ca); }
      document.body.removeChild(t);
    }
    if (navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(ca).then(done, fallback); } else fallback();
  }

  document.addEventListener("click", function(ev){
    var el = ev.target.closest ? ev.target.closest("[data-act]") : null;
    if (!el) return;
    var act = el.getAttribute("data-act");
    if (act === "copy"){ ev.preventDefault(); copyCA(); return; }
    if (act === "buy" && !ca){ ev.preventDefault(); toast("Buy link is TBA until the CA lands in config.js ❄"); return; }
    if (act === "chart" && !ca){ ev.preventDefault(); toast("Chart is TBA until the CA lands in config.js 📈"); return; }
    if (act === "x" && !x){ ev.preventDefault(); toast("Official X is TBA. Still scrolling anyway 🎅"); return; }
  });

  // quip sticker
  var quips = ["santa who? i'm busy scrolling.","one more scroll. then bed. (lying)","wrapped zero gifts. read 4,000 posts.","the hat stays on. so does the app.","touch grass? it's covered in snow anyway.","refreshing the timeline since the first snowflake."];
  var qi = 0, quip = document.getElementById("quip"), quipText = document.getElementById("quipText");
  quip.addEventListener("click", function(){ qi = (qi + 1) % quips.length; quipText.textContent = quips[qi]; });

  // poster tags
  var tags = document.querySelectorAll("[data-tag]");
  for (var t=0;t<tags.length;t++){
    (function(btn){
      var orig = btn.textContent;
      btn.addEventListener("click", function(){
        var on = btn.classList.toggle("tagged");
        btn.textContent = on ? "✓ " + orig : orig;
      });
    })(tags[t]);
  }

  // snow canvas + blizzard toggle
  var cv = document.getElementById("snow"), ctx = cv.getContext("2d");
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var W=0,H=0, flakes=[], heavy=false, raf=0;
  function resize(){
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.floor(W*dpr); cv.height = Math.floor(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    seed();
  }
  function seed(){
    var n = heavy ? Math.min(420, Math.floor(W*H/2600)) : Math.min(110, Math.floor(W*H/9000));
    flakes = [];
    for (var i=0;i<n;i++){
      flakes.push({x:Math.random()*W,y:Math.random()*H,r:(heavy?1:1.2)+Math.random()*(heavy?3.2:3.6),v:(heavy?2.2:0.4)+Math.random()*(heavy?3:0.9),d:Math.random()*Math.PI*2,bokeh:Math.random()<0.25});
    }
  }
  function draw(){
    ctx.clearRect(0,0,W,H);
    for (var i=0;i<flakes.length;i++){
      var f=flakes[i];
      ctx.beginPath();
      ctx.fillStyle = f.bokeh ? "rgba(200,206,216," + (heavy?0.22:0.16) + ")" : "rgba(255,255,255," + (heavy?0.85:0.7) + ")";
      ctx.arc(f.x,f.y,f.bokeh?f.r*2.2:f.r,0,Math.PI*2);
      ctx.fill();
      if (!reduce){
        f.y += f.v; f.d += 0.01;
        f.x += Math.sin(f.d)*(heavy?0.4:0.5) + (heavy?1.6:0.15);
        if (f.y > H+6){ f.y=-6; f.x=Math.random()*W; }
        if (f.x > W+6) f.x=-6;
      }
    }
    if (!reduce) raf = requestAnimationFrame(draw);
  }
  window.addEventListener("resize", function(){ resize(); if (reduce) draw(); });
  resize(); draw();

  var blizz = document.getElementById("blizz");
  blizz.addEventListener("click", function(){
    heavy = !heavy;
    blizz.setAttribute("aria-pressed", heavy ? "true" : "false");
    blizz.textContent = heavy ? "BLIZZARD: WHITEOUT ❄❄❄" : "BLIZZARD: LIGHT ❄";
    document.body.classList.toggle("blizzard", heavy);
    seed(); if (reduce) draw();
    toast(heavy ? "whiteout mode. can't see the red candles anyway ❄" : "back to light snow. still scrolling.");
  });

  // reveal on scroll
  if (!reduce && "IntersectionObserver" in window){
    var obs = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add("in"); obs.unobserve(e.target); } });
    }, {threshold:0.15});
    var rvs = document.querySelectorAll(".break-copy, .step, .spec-sheet, .spec-aside");
    for (var r=0;r<rvs.length;r++){ rvs[r].classList.add("rv"); obs.observe(rvs[r]); }
  }
})();
