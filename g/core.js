/* DJTwinStudio reveal games: shared helpers */
(function(){
  var P = new URLSearchParams(location.search);
  var cfg = window.DJCFG || {};
  var res = (cfg.res || '').toUpperCase();
  var demo = !res;
  if (demo) {
    res = (P.get('r') || 'BG').toUpperCase().replace(/[^BG]/g,'');
    if (res.length < 2 || res.length > 3) res = 'BG';
  }
  res = res.split('').sort().join(''); // boys first
  var kind = res.length === 3 ? 'triplets' : 'twins';

  var WORDS = { 2:'two', 3:'three' };
  function lineFor(r){
    var b = (r.match(/B/g)||[]).length, g = r.length - b;
    if (!g) return "It's " + WORDS[b] + " boys!";
    if (!b) return "It's " + WORDS[g] + " girls!";
    var bs = b === 1 ? 'a boy' : WORDS[b] + ' boys', gs = g === 1 ? 'a girl' : WORDS[g] + ' girls';
    return "It's " + bs + ' and ' + gs + '!';
  }

  // audio (only after a user gesture)
  var ac = null;
  function audio(){ if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch(e){} } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
  function tone(f, t0, dur, vol, type){
    var a = audio(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, a.currentTime + t0); g.gain.exponentialRampToValueAtTime(vol, a.currentTime + t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
    o.connect(g); g.connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05);
  }
  function noise(t0, dur, vol, hp){
    var a = audio(); if (!a) return;
    var n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (var i=0;i<n;i++) d[i] = (Math.random()*2-1) * (1 - i/n);
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    f.type = 'highpass'; f.frequency.value = hp || 2500; g.gain.value = vol; s.buffer = buf;
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(a.currentTime + t0);
  }
  var sfx = {
    heartbeat: function(){ for (var k=0;k<3;k++){ tone(62, k*0.75, 0.16, 0.9); tone(55, k*0.75 + 0.22, 0.2, 0.7); } },
    pop: function(){ tone(660, 0, 0.12, 0.25, 'triangle'); tone(990, 0.05, 0.12, 0.18, 'triangle'); },
    flip: function(){ tone(520, 0, 0.06, 0.12, 'triangle'); },
    match: function(){ tone(784, 0, 0.12, 0.2, 'triangle'); tone(1046, 0.1, 0.18, 0.2, 'triangle'); },
    rattle: function(){ for (var k=0;k<4;k++) noise(k*0.035, 0.05, 0.35, 3000); },
    chime: function(){ [523,659,784,1046].forEach(function(f,i){ tone(f, i*0.12, 0.5, 0.18, 'triangle'); }); }
  };
  function buzz(p){ try { if (navigator.vibrate) navigator.vibrate(p); } catch(e){} }

  function showResult(el){
    el.innerHTML = lineFor(res).replace(/(boys?)/g,'<span class="b">$1</span>').replace(/(girls?)/g,'<span class="g">$1</span>');
    el.classList.add('show'); sfx.chime(); confetti();
    setTimeout(function(){ try { el.scrollIntoView({ block:'center' }); } catch(e){} }, 700);
  }

  function confetti(){
    var fx = document.getElementById('fx'); if (!fx) return;
    var x = fx.getContext('2d'), dpr = window.devicePixelRatio || 1;
    fx.width = innerWidth*dpr; fx.height = innerHeight*dpr;
    var cols = [];
    if (res.indexOf('B') > -1) cols.push('#8ec5e8','#3f86b8','#cfe7f6'); if (res.indexOf('G') > -1) cols.push('#f4b6c8','#c9577a','#fbe0e8'); cols.push('#d9b46a','#ffffff');
    var ps = [];
    for (var i=0;i<200;i++) ps.push({ x: Math.random()*fx.width, y: -Math.random()*fx.height*.6, vx:(Math.random()-.5)*2*dpr,
      vy:(Math.random()*2+2)*dpr, s:(Math.random()*6+4)*dpr, r:Math.random()*6, vr:(Math.random()-.5)*.2, c: cols[i % cols.length], h: Math.random() < .25 });
    var t0 = performance.now();
    (function frame(t){
      x.clearRect(0,0,fx.width,fx.height);
      ps.forEach(function(p){ p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x,p.y); x.rotate(p.r); x.fillStyle = p.c;
        if (p.h){ x.beginPath(); x.arc(0,0,p.s/2,0,7); x.fill(); } else x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2); x.restore(); });
      if (t - t0 < 6500) requestAnimationFrame(frame); else x.clearRect(0,0,fx.width,fx.height);
    })(t0);
  }

  function demoBar(){
    if (!demo) return;
    var d = document.createElement('div'); d.className = 'demo-bar';
    d.innerHTML = 'Demo: showing ' + lineFor(res).replace("It's ",'').replace('!','') + ' &middot; <a href="./">try another</a>';
    document.body.appendChild(d);
  }

  window.DJ = { res: res, kind: kind, babies: res.split(''), demo: demo, lineFor: lineFor, sfx: sfx, buzz: buzz,
                audio: audio, showResult: showResult, confetti: confetti, letters: ['A','B','C','D'] };
  document.addEventListener('DOMContentLoaded', demoBar);
})();
