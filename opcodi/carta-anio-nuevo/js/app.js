(function(){
  'use strict';

  var STAGE = document.getElementById('stage');
  var CANVAS = document.getElementById('particles');
  var CTX = CANVAS.getContext('2d');
  var WASH = document.getElementById('wash');
  var CAPTION = document.getElementById('caption');
  var ROOM = document.querySelector('.room');
  var BTN_START = document.getElementById('btnStart');
  var BTN_PAUSE = document.getElementById('btnPause');
  var BTN_RESTART = document.getElementById('btnRestart');
  var OVERLAY = document.getElementById('start');
  var CONTROLS = document.getElementById('controls');

  var LINES = [
    'Este a\u00f1o me dej\u00f3 muchas cosas para pensar.',
    'Entre lo que cambi\u00f3, lo que aprend\u00ed y los momentos que compartimos, hay algo que quiero que quede claro: gracias por estar.',
    'A veces no encuentro las palabras para decir cu\u00e1nto los quiero, pero no quiero terminar el a\u00f1o sin intentarlo.',
    'Gracias por todo lo que hicieron y por seguir siendo parte de mi vida.',
    'Los quiero.'
  ];
  var WINS = [[0.16,0.28],[0.28,0.44],[0.52,0.70],[0.70,0.86],[0.88,0.96]];
  var DURATION = 30000;

  var W, H, startTime, pausedTotal = 0, pauseStart = null;
  var paused = false, started = false, ended = false, rafId;
  var MOBILE = window.matchMedia && window.matchMedia('(max-width: 700px)').matches;

  function resize(){
    W = CANVAS.width = STAGE.clientWidth;
    H = CANVAS.height = STAGE.clientHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  // ---------- particles ----------
  function r(min, max){ return Math.random() * (max - min) + min; }
  var dust = [], snow = [], floatObjs = [];
  var DUST_N = MOBILE ? 22 : 44;
  var SNOW_N = MOBILE ? 26 : 52;
  var i;

  for (i = 0; i < DUST_N; i++) dust.push({
    x: r(0, W), y: r(0, H), rad: r(0.4, 1.2), ox: r(0, Math.PI * 2),
    s: r(0.1, 0.5), a: r(0.02, 0.09), vx: r(-0.15, 0.15)
  });
  for (i = 0; i < SNOW_N; i++) snow.push({
    x: r(0, W), y: r(-H, H), rad: r(1, 2.6), s: r(0.5, 1.7),
    w: r(0.02, 0.08), wx: r(0, Math.PI * 2), a: r(0.15, 0.6)
  });
  for (i = 0; i < 5; i++) floatObjs.push({
    ox: r(0, Math.PI * 2), sp: r(0.0018, 0.0032), amp: r(6, 10)
  });

  var snowInt = 0;

  function drawParticles(t){
    CTX.clearRect(0, 0, W, H);
    CTX.save(); CTX.globalCompositeOperation = 'lighter';
    for (i = 0; i < dust.length; i++){
      var d = dust[i];
      d.x += d.vx + Math.sin(t * d.a + d.ox) * 0.12;
      d.y += Math.cos(t * d.a * 0.5 + d.ox) * 0.1;
      if (d.x < 0) d.x = W; if (d.x > W) d.x = 0;
      if (d.y < 0) d.y = H; if (d.y > H) d.y = 0;
      CTX.fillStyle = 'rgba(255, 205, 150, ' + (0.12 + 0.08 * Math.sin(t * d.a)) + ')';
      CTX.beginPath(); CTX.arc(d.x, d.y, d.rad, 0, Math.PI * 2); CTX.fill();
    }
    CTX.restore();
    if (snowInt > 0){
      CTX.save();
      for (i = 0; i < snow.length; i++){
        var s = snow[i];
        s.y += s.s * snowInt;
        s.x += Math.sin(t * s.w + s.wx) * 0.35 * snowInt;
        if (s.y > H){ s.y = -s.rad * 5; s.x = r(0, W); }
        if (s.x < 0) s.x = W; if (s.x > W) s.x = 0;
        CTX.fillStyle = 'rgba(238, 244, 250, ' + (0.3 + 0.25 * snowInt) + ')';
        CTX.beginPath(); CTX.arc(s.x, s.y, s.rad, 0, Math.PI * 2); CTX.fill();
      }
      CTX.restore();
    }
  }

  // ---------- color ----------
  function lerp(a, b, t){ return a + (b - a) * t; }
  function lerpColor(c1, c2, t){
    return [
      Math.round(lerp(c1[0], c2[0], t)),
      Math.round(lerp(c1[1], c2[1], t)),
      Math.round(lerp(c1[2], c2[2], t))
    ];
  }
  var C_WARM = [255, 188, 112];
  var C_COOL = [86, 116, 178];
  var C_DAWN = [255, 204, 164];
  function smoothstep(t){ return t * t * (3 - 2 * t); }
  function warmth(p){
    if (p <= 0.40) return 1;
    if (p <= 0.51) return 1 - smoothstep((p - 0.40) / 0.11);
    if (p <= 0.67) return 0;
    if (p <= 0.81) return smoothstep((p - 0.67) / 0.14);
    return 1;
  }
  function snowIntOf(p){
    if (p < 0.52) return 0;
    if (p <= 0.64) return smoothstep((p - 0.52) / 0.12);
    if (p <= 0.72) return 1;
    if (p <= 0.84) return 1 - smoothstep((p - 0.72) / 0.12);
    return 0;
  }

  // ---------- text ----------
  var curLine = -1;
  function lineOpacity(i, p){
    var s = WINS[i][0], e = WINS[i][1];
    if (p < s || p > e) return 0;
    var x = (p - s) / (e - s);
    if (x < 0.22) return smoothstep(x / 0.22);
    if (x > 0.78) return smoothstep(1 - (x - 0.78) / 0.22);
    return 1;
  }
  var NOTE_BY_LINE = [261.63, 329.63, 392.00, 523.25, 659.25];
  function updateText(p){
    var best = -1, bo = 0, k;
    for (k = 0; k < LINES.length; k++){
      var o = lineOpacity(k, p);
      if (o > bo){ bo = o; best = k; }
    }
    if (best >= 0 && best !== curLine){
      CAPTION.textContent = LINES[best];
      curLine = best;
      CAPTION.classList.add('show');
      noteForLine(best);
    }
    CAPTION.style.opacity = bo.toFixed(3);
    if (bo === 0) CAPTION.classList.remove('show');
  }

  // ---------- audio ----------
  var audioCtx = null, droneGain = null, lastWarmth = -1;
  function initAudio(){
    if (audioCtx) return;
    var Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    try {
      audioCtx = new Ctor();
      var o1 = audioCtx.createOscillator();
      var o2 = audioCtx.createOscillator();
      o1.type = 'sine'; o1.frequency.value = 110;
      o2.type = 'sine'; o2.frequency.value = 147.99;
      droneGain = audioCtx.createGain();
      droneGain.gain.value = 0.0001;
      o1.connect(droneGain); o2.connect(droneGain); droneGain.connect(audioCtx.destination);
      o1.start(); o2.start();
    } catch (err) { audioCtx = null; }
  }
  function setDrone(w){
    if (!droneGain) return;
    if (Math.abs(w - lastWarmth) < 0.03) return;
    lastWarmth = w;
    droneGain.gain.setValueAtTime(0.018 * w, audioCtx.currentTime);
  }
  function noteForLine(idx){
    if (!audioCtx) return;
    playNote(NOTE_BY_LINE[idx], 1.5);
  }
  function playNote(freq, dur){
    if (!audioCtx) return;
    var o = audioCtx.createOscillator();
    o.type = 'sine'; o.frequency.value = freq;
    var g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.05, audioCtx.currentTime + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  }

  // ---------- pointer parallax ----------
  var mx = 0, my = 0;
  STAGE.addEventListener('pointermove', function(e){
    mx = (e.clientX / W - 0.5) * 2;
    my = (e.clientY / H - 0.5) * 2;
  });

  // ---------- time ----------
  function now(){ return Date.now(); }
  function elapsed(){
    if (!started) return 0;
    var base = paused ? pauseStart : now();
    return base - startTime - pausedTotal;
  }

  // ---------- render ----------
  function render(t){
    if (!started) { rafId = requestAnimationFrame(render); return; }
    drawParticles(t);
    var objs = document.querySelectorAll('.obj');
    for (i = 0; i < objs.length; i++){
      var o = objs[i], f = floatObjs[i];
      var amp = 12 + (i * 4);
      var fy = Math.sin(t * f.sp + f.ox) * f.amp;
      o.style.transform = 'translate(' + (mx * amp) + 'px, ' + (my * amp * 0.6 + fy) + 'px)';
    }
    if (ended){ rafId = requestAnimationFrame(render); return; }
    if (paused) { rafId = requestAnimationFrame(render); return; }
    var p = Math.min(elapsed() / DURATION, 1);
    var w = warmth(p);
    setDrone(w);
    var rgb = (p <= 0.67) ? lerpColor(C_WARM, C_COOL, w) : lerpColor(C_COOL, C_DAWN, smoothstep((p - 0.67) / 0.14));
    WASH.style.backgroundColor = 'rgba(' + rgb.join(', ') + ', 0.42)';
    snowInt = snowIntOf(p);
    ROOM.style.filter = (p > 0.67) ? 'brightness(1.08) saturate(1.18)' : '';
    updateText(p);
    if (p >= 1){
      ended = true;
      CAPTION.style.opacity = '0';
      WASH.style.backgroundColor = 'rgba(255, 244, 228, 0.6)';
      ROOM.style.filter = 'brightness(1.28) saturate(1.3)';
      BTN_RESTART.classList.add('highlight');
    }
    rafId = requestAnimationFrame(render);
  }
  rafId = requestAnimationFrame(render);

  // ---------- controls ----------
  function play(){
    if (ended) { restart(); return; }
    initAudio();
    started = true; paused = false;
    if (pauseStart) { pausedTotal += now() - pauseStart; pauseStart = null; }
    if (!startTime) startTime = now() - pausedTotal;
    OVERLAY.classList.add('gone');
    CONTROLS.classList.add('active');
    BTN_PAUSE.textContent = '\u23F8';
  }
  function togglePause(){
    if (!started) { play(); return; }
    if (ended) { restart(); return; }
    paused = !paused;
    if (paused){ pauseStart = now(); BTN_PAUSE.textContent = '\u25B6'; }
    else { pausedTotal += now() - pauseStart; pauseStart = null; BTN_PAUSE.textContent = '\u23F8'; }
  }
  function restart(){
    pausedTotal = 0; pauseStart = null; paused = false; started = true; ended = false; curLine = -1;
    startTime = now();
    CAPTION.textContent = ''; CAPTION.style.opacity = '0'; CAPTION.classList.remove('show');
    WASH.style.backgroundColor = 'rgba(255, 188, 112, 0.16)';
    ROOM.style.filter = '';
    BTN_RESTART.classList.remove('highlight');
    OVERLAY.classList.add('gone'); CONTROLS.classList.add('active');
    BTN_PAUSE.textContent = '\u23F8';
    snowInt = 0;
  }

  BTN_START.addEventListener('click', play);
  BTN_PAUSE.addEventListener('click', togglePause);
  BTN_RESTART.addEventListener('click', restart);
  document.addEventListener('keydown', function(e){
    if (e.code === 'Space'){ e.preventDefault(); togglePause(); }
    if (e.code === 'KeyR' || e.code === 'Enter'){ if (started) restart(); }
  });
  document.addEventListener('visibilitychange', function(){
    if (document.hidden){ paused = true; pauseStart = now(); }
    else { if (started && !ended){ pausedTotal += now() - pauseStart; pauseStart = null; paused = false; } }
  });

})();
