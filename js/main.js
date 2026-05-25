'use strict';

var TOTAL  = 240;
var PATH   = 'images/';
var STAGES = [
  { from:0,    to:0.25, h:'Born from the <em>finest beans</em>',   s:'Single-origin. Ethically sourced. Unyielding quality.' },
  { from:0.25, to:0.5,  h:'<em>Crafted</em> with precision',        s:'Roasted by artisans who understand every note.' },
  { from:0.5,  to:0.75, h:'Pure. <em>Rich.</em> Powerful.',         s:'An experience that transcends the ordinary cup.' },
  { from:0.75, to:1.01, h:'Your perfect <em>cup</em> awaits',       s:'Welcome to the world of Aura Black.' },
];

var imgs      = [];
var loaded    = 0;
var frame     = 0;
var lastStage = -1;
var mX = 0.5, mY = 0.5;
var tX = 0,   tY = 0;
var DPR = window.devicePixelRatio || 1;   // ← FIX 1: device pixel ratio

var preloader = document.getElementById('preloader');
var pFill     = document.querySelector('.preloader-fill');
var pPct      = document.querySelector('.preloader-pct');
var header    = document.querySelector('header');
var canvas    = document.getElementById('heroCanvas');
var ctx       = canvas.getContext('2d');
var wrapper   = document.querySelector('.hero-sticky-wrapper');
var headline  = document.querySelector('.hero-headline');
var sub       = document.querySelector('.hero-sub');
var indicator = document.querySelector('.scroll-indicator');
var counter   = document.querySelector('.frame-counter');
var progressEl= document.querySelector('.hero-progress');
var dot       = document.querySelector('.cursor');
var ring      = document.querySelector('.cursor-follower');

/* ── CANVAS RESIZE — sharp on Retina/HiDPI ── */
function resize() {
  DPR = window.devicePixelRatio || 1;

  /* Physical pixels = CSS pixels × DPR → crisp on all screens */
  canvas.width  = window.innerWidth  * DPR;
  canvas.height = window.innerHeight * DPR;

  /* CSS size stays at logical pixels so it fills the viewport */
  canvas.style.width  = window.innerWidth  + 'px';
  canvas.style.height = window.innerHeight + 'px';

  /* Scale context so drawImage coords stay in CSS-pixel space */
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  paint(frame);
}

/* ── DRAW FRAME — cover-fill, pixel-perfect ── */
function paint(i) {
  i = Math.max(0, Math.min(TOTAL - 1, i));
  var img = imgs[i];
  if (!img || !img.complete || !img.naturalWidth) return;

  var cw = window.innerWidth,   ch = window.innerHeight;
  var iw = img.naturalWidth,    ih = img.naturalHeight;
  var sc = Math.max(cw / iw, ch / ih);   // cover
  var dw = iw * sc,  dh = ih * sc;

  ctx.clearRect(0, 0, cw, ch);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';    // ← best quality interpolation
  ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
}

/* ── PRELOAD ── */
function pad(n) { return n < 10 ? '00'+n : n < 100 ? '0'+n : ''+n; }

function preload(done) {
  for (var i = 0; i < TOTAL; i++) {
    (function(idx) {
      var img = new Image();
      img.decoding = 'async';
      img.onload = img.onerror = function() {
        imgs[idx] = img;
        loaded++;
        var pct = Math.round(loaded / TOTAL * 100);
        if (pFill) pFill.style.width = pct + '%';
        if (pPct)  pPct.textContent  = pct + '%';
        if (idx === 0) paint(0);
        if (loaded >= TOTAL) done();
      };
      img.src = PATH + 'frame' + pad(idx + 1) + '.jpg';
    })(i);
  }
}

/* ── SCROLL → FRAMES ── */
function onScroll() {
  if (header) header.classList.toggle('scrolled', window.scrollY > 50);

  var wrapTop = wrapper.getBoundingClientRect().top + window.scrollY;
  var wrapBot = wrapTop + wrapper.offsetHeight;
  var sy      = window.scrollY;

  if (sy < wrapTop || sy > wrapBot) return;

  /* 0→1 progress through the scroll zone */
  var travel = wrapper.offsetHeight - window.innerHeight;
  var prog   = Math.max(0, Math.min(1, (sy - wrapTop) / travel));

  /* frame */
  var f = Math.min(TOTAL - 1, Math.floor(prog * TOTAL));
  if (f !== frame) { frame = f; paint(frame); }

  /* ui */
  if (progressEl) progressEl.style.width = (prog * 100).toFixed(1) + '%';
  if (counter)    counter.textContent    = pad(frame + 1) + ' / ' + TOTAL;
  if (indicator)  indicator.classList.toggle('hidden', prog > 0.03);

  /* text stage */
  var si = STAGES.length - 1;
  for (var k = 0; k < STAGES.length; k++) {
    if (prog >= STAGES[k].from && prog < STAGES[k].to) { si = k; break; }
  }
  if (si !== lastStage) { lastStage = si; swapText(STAGES[si].h, STAGES[si].s); }
}

function swapText(h, s) {
  if (headline) {
    headline.style.opacity = '0'; headline.style.transform = 'translateY(14px)';
    setTimeout(function() { headline.innerHTML = h; headline.style.opacity = '1'; headline.style.transform = 'translateY(0)'; }, 280);
  }
  if (sub) {
    sub.style.opacity = '0';
    setTimeout(function() { sub.textContent = s; sub.style.opacity = '0.8'; }, 360);
  }
}

/* ── 3D TILT ── */
function tiltLoop() {
  tX += ((mY - 0.5) * -7 - tX) * 0.07;
  tY += ((mX - 0.5) *  7 - tY) * 0.07;
  canvas.style.transform = 'perspective(1100px) rotateX('+tX.toFixed(2)+'deg) rotateY('+tY.toFixed(2)+'deg) scale(1.03)';
  requestAnimationFrame(tiltLoop);
}

/* ── MOUSE ── */
function onMouse(e) {
  if (dot)  { dot.style.left  = e.clientX + 'px'; dot.style.top  = e.clientY + 'px'; }
  if (ring) { setTimeout(function(){ ring.style.left=e.clientX+'px'; ring.style.top=e.clientY+'px'; }, 80); }
  mX = e.clientX / window.innerWidth;
  mY = e.clientY / window.innerHeight;
}

/* ── COUNTER ANIMATION ── */
function animCount(el) {
  if (el._done) return; el._done = true;
  var target = +el.dataset.target, suf = el.dataset.suffix||'', t0 = performance.now();
  (function tick(t){ var p=Math.min((t-t0)/1800,1); el.textContent=Math.floor((1-Math.pow(1-p,3))*target)+suf; if(p<1) requestAnimationFrame(tick); })(t0);
}

/* ── SCROLL REVEAL ── */
function setupReveal() {
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting)return; e.target.classList.add('visible'); var n=e.target.querySelector('[data-target]'); if(n)animCount(n); io.unobserve(e.target); }); },{ threshold:.12 });
  document.querySelectorAll('.reveal,.reveal-left,.reveal-right').forEach(function(el){ io.observe(el); });
  var sio = new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting)return; var n=e.target.querySelector('[data-target]'); if(n)setTimeout(function(){ animCount(n); },150); }); },{ threshold:.4 });
  document.querySelectorAll('.stat-card').forEach(function(el){ sio.observe(el); });
}

function setupMobileMenu() {
  var b=document.querySelector('.hamburger'), m=document.querySelector('.mobile-menu');
  if(!b||!m)return;
  b.addEventListener('click',function(){ b.classList.toggle('open'); m.classList.toggle('open'); });
  m.querySelectorAll('a').forEach(function(a){ a.addEventListener('click',function(){ b.classList.remove('open'); m.classList.remove('open'); }); });
}

function setupNewsletter() {
  var btn=document.querySelector('.footer-newsletter button'), inp=document.querySelector('.footer-newsletter input');
  if(!btn||!inp)return;
  btn.addEventListener('click',function(){ if(inp.value.includes('@')){ btn.textContent='✓'; inp.value=''; setTimeout(function(){ btn.textContent='→'; },2500); } });
}

function setupCursorHover() {
  document.querySelectorAll('a,button').forEach(function(el){
    el.addEventListener('mouseenter',function(){ dot&&dot.classList.add('hover'); ring&&ring.classList.add('hover'); });
    el.addEventListener('mouseleave',function(){ dot&&dot.classList.remove('hover'); ring&&ring.classList.remove('hover'); });
  });
}

/* ── INIT ── */
document.addEventListener('DOMContentLoaded', function() {
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('scroll', onScroll, { passive:true });
  window.addEventListener('mousemove', onMouse, { passive:true });
  tiltLoop();
  setupReveal();
  setupMobileMenu();
  setupNewsletter();
  preload(function() {
    paint(0);
    setTimeout(function() {
      if (preloader) preloader.classList.add('hidden');
      setupCursorHover();
    }, 400);
  });
});
