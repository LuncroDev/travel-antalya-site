/* The old harbour of Antalya as a living picture: one real photo, lit for day, evening and night, with moving water and boats passing outside.
   Used on the time pages. ta-time.js says how far the sun is above or below the horizon: light(minutes, morning).
   The pictures are made by tools described in docs/interactive-tools.md. Without WebGL the plain photo stays and changes with the time of day. */
(function (root) {
  'use strict';
  var W = 1600, H = 1200, HY = 336;                                   // size of the scene, height of the horizon
  // x, y, width and height of each boat in ships.webp. nose: 1 = it points right. lamp: masthead and cabin, seen from the middle of the waterline.
  var BOATS = {
    gulet: { box: [2, 6, 96, 112], nose: 1, lamp: [13, -108, -4, -26] }, pirate: { box: [102, 6, 96, 112], nose: 1, lamp: [13, -108, -4, -26] },
    yacht: { box: [202, 48, 214, 70], nose: -1, lamp: [42, -66, 0, -30] }, sail: { box: [420, 25, 72, 93], nose: 1, lamp: [-4, -91, 4, -14] }
  };
  // Four boats outside the breakwater: way in the scene, seconds for one crossing, break before the next, where it is when the page opens.
  var WAYS = [
    { boat: 'pirate', from: [1680, 366], to: [950, 361], secs: 210, rest: 12, start: .42, size: .30, wake: 26 },
    { boat: 'sail', from: [945, 383], to: [1690, 414], secs: 120, rest: 9, start: .44, size: .42, wake: 20 },
    { boat: 'yacht', from: [990, 398], to: [1750, 506], secs: 44, rest: 11, start: .20, size: .40, wake: 190 },
    { boat: 'gulet', from: [1730, 532], to: [985, 393], secs: 84, rest: 5, start: .22, size: .90, wake: 90 }
  ];
  // Sky by minutes of sun: top, middle, low, cloud colour, cloud strength, glow colour, glow strength, tint on the day picture, colour of the boats.
  var SKY = [
    [-95, [4, 10, 29], [10, 21, 50], [25, 40, 78], [36, 50, 86], .34, [40, 60, 110], 0, [255, 255, 255], [34, 42, 66]],
    [-58, [10, 20, 52], [28, 42, 88], [70, 72, 112], [58, 62, 104], .42, [150, 92, 104], .25, [255, 255, 255], [46, 52, 80]],
    [-28, [34, 48, 102], [96, 84, 132], [226, 138, 112], [170, 104, 128], .62, [255, 140, 84], .62, [255, 190, 150], [88, 78, 104]],
    [-4, [64, 90, 152], [164, 134, 160], [255, 176, 112], [255, 158, 128], .74, [255, 158, 72], .95, [255, 206, 160], [150, 122, 128]],
    [22, [86, 140, 200], [172, 186, 206], [255, 214, 158], [255, 214, 180], .62, [255, 196, 110], .70, [255, 226, 186], [236, 204, 176]],
    [75, [78, 178, 236], [138, 208, 242], [196, 228, 240], [255, 255, 255], .50, [255, 236, 200], .10, [255, 252, 246], [255, 252, 248]],
    [130, [74, 180, 240], [130, 208, 245], [178, 224, 244], [255, 255, 255], .44, [255, 255, 255], 0, [255, 255, 255], [255, 255, 255]]
  ];
  var VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FRAG = [
    'precision highp float;',
    'uniform sampler2D uDay,uDusk,uNight,uMask,uShips;uniform vec3 uW,uTint,uTop,uMid,uLow,uCloud,uGlow,uTone;uniform vec2 uRes;uniform vec4 uCrop,uMoon;',
    'uniform float uT,uCl,uGl,uGx,uDark;uniform vec4 uS[4],uR[4],uL[4];uniform float uWake[4];',
    'float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}',
    'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}',
    'float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+17.3;a*=.5;}return s;}',
    'vec3 plate(vec2 p){vec2 u=p/vec2(1600.,1200.);vec3 c=vec3(0.);if(uW.x>.002)c+=texture2D(uDay,u).rgb*uTint*uW.x;if(uW.y>.002)c+=texture2D(uDusk,u).rgb*uW.y;if(uW.z>.002)c+=texture2D(uNight,u).rgb*uW.z;return c;}',
    'vec3 heaven(vec2 p){float t=clamp(p.y/336.,0.,1.);vec3 c=mix(uTop,uMid,smoothstep(0.,.62,t));c=mix(c,uLow,smoothstep(.45,1.,t));',
    ' vec2 g=(p-vec2(uGx,344.))/vec2(620.,190.);c=mix(c,uGlow,uGl*exp(-dot(g,g)));',
    ' if(uDark>.02&&p.y<322.){vec2 q=p/26.,i=floor(q);float h=hash(i);if(h>.80){vec2 o=(q-i-.5-(vec2(hash(i+3.1),hash(i+9.7))-.5)*.7)*26.;c+=uDark*(1.-t*.75)*exp(-dot(o,o)/(.7+h*.9))*(.55+.35*sin(uT*(1.+h*2.)+h*60.))*(.35+.9*fract(h*37.));}}',
    ' if(uMoon.w>.01){vec2 m=(p-uMoon.xy)/15.;float r=length(m),k=cos(6.28318*uMoon.z),e=k*sqrt(max(0.,1.-m.y*m.y));float lit=uMoon.z<.5?smoothstep(-.12,.12,m.x-e):smoothstep(-.12,.12,-e-m.x);c+=vec3(.55,.66,.9)*uMoon.w*(.30*exp(-r*.55)+.05*exp(-r*.12));c=mix(c,vec3(1.,.985,.93)*(.9+.1*ns(m*3.+5.)),uMoon.w*lit*(1.-smoothstep(.94,1.06,r)));}',
    ' float f=fbm(vec2(p.x/360.+uT*.0075,p.y/62.+3.));float d=smoothstep(.50,.86,f)*smoothstep(0.,60.,p.y+30.)*(1.-smoothstep(300.,336.,p.y)*.5);return mix(c,uCloud,d*uCl);}',
    'void ship(inout vec3 c,vec4 s,vec4 r,vec4 l,float wake,vec2 p,float open,float n){',
    ' vec2 d=p-s.xy;d.y-=sin(uT*1.15+s.z*40.)*1.3*s.z;d.y+=d.x*sin(uT*.8+s.z*70.)*.022;float far=s.z;',
    ' float u=-d.x*s.w-r.z*.36*far;if(u>0.&&u<wake*3.&&abs(d.y)<16.){float v=d.y/far;float f=exp(-u/wake)*exp(-pow((v-1.)/(2.6+u/far*.018),2.));c=mix(c,mix(vec3(.94,.98,1.),mix(vec3(.60,.52,.62),vec3(.20,.25,.36),uDark),1.-uW.x),open*f*.62*(.35+.65*ns(vec2(u*.32+uT*2.4,v*1.1))));}',
    ' vec2 q=vec2(d.x*s.w,d.y)/far+vec2(r.z*.5,r.w);',
    ' if(q.y>r.w&&q.y<r.w*1.75){vec2 m=vec2(q.x+(n-.5)*9.,r.w-(q.y-r.w)*1.35);if(m.x>0.&&m.x<r.z&&m.y>0.){vec4 t=texture2D(uShips,(r.xy+m)/vec2(512.,128.));c=mix(c,c*.55+t.rgb/max(t.a,.01)*uTone*.18,t.a*open*.42*(1.-(q.y-r.w)/(r.w*.75)));}}',
    ' if(q.x>0.&&q.x<r.z&&q.y>0.&&q.y<r.w){vec4 t=texture2D(uShips,(r.xy+q)/vec2(512.,128.));c=c*(1.-t.a*open)+t.rgb*uTone*open;}',
    ' if(uDark>.05||uW.y>.3){float k=max(uDark,uW.y*.8)*open;vec2 a=d-vec2(l.x*s.w,l.y)*far,b=d-vec2(l.z*s.w,l.w)*far;c+=k*vec3(1.,.95,.84)*(exp(-dot(a,a)/1.5)+.16*exp(-dot(a,a)/26.));c+=k*vec3(1.,.62,.26)*(.95*exp(-dot(b*vec2(.42,1.),b*vec2(.42,1.))/2.2)+.20*exp(-dot(b,b)/60.));',
    '  if(d.y>0.){float x=d.x-l.z*s.w*far+(n-.5)*4.;c+=k*vec3(1.,.62,.28)*.42*exp(-x*x/5.)*exp(-d.y/(26.*far+5.));}}',
    '}',
    'void main(){',
    ' vec2 p=uCrop.xy+vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uRes*uCrop.zw;vec3 m=texture2D(uMask,p/vec2(1600.,1200.)).rgb;',
    ' float yb=max(p.y-336.,0.)/100.,z=1./(yb+.05);vec2 q=vec2((p.x-900.)*.022*z,z*6.5);float near=smoothstep(.25,1.1,yb);',
    ' float n1=ns(q+vec2(uT*.42,uT*.95)),n2=ns(q*2.2+vec2(-uT*.55,uT*.8)+7.),n3=.5*ns(vec2(p.x/19.+uT*.35,p.y/2.1-uT*.8))+.5*ns(vec2(p.x/7.3-uT*.5,p.y/1.3+uT*.6));',
    ' vec2 off=vec2(n1-.5+(n2-.5)*.6,(n2-.5)*.7)*mix(1.2,7.,clamp(yb/3.2,0.,1.))*m.g*near;',
    ' off+=vec2(sin(uT*.85+p.x*.011+p.y*.019),.35*sin(uT*1.1+p.x*.017))*1.5*m.b;',
    ' vec3 c=plate(p+off);',
    ' c*=1.+m.g*((n1-.5)*.17*near+(n3-.5)*.10*(1.-near*.6));',
    ' if(p.y<600.){float spark=pow(ns(vec2(p.x/3.6+uT*.7,p.y/1.8-uT*.5)),12.)*smoothstep(.60,.95,ns(vec2(p.x/46.-uT*.13,p.y/13.+uT*.10)))*(1.-smoothstep(500.,600.,p.y));c+=m.g*spark*(uW.x*.95*uTint);}',
    ' if(uGl>.02&&p.y>336.){float gx=(p.x-uGx)/(230.+yb*120.);c+=m.g*uGl*uGlow*.42*exp(-gx*gx)*exp(-yb*.75)*(.62+.62*n3);}',
    ' if(m.r>.004){vec3 h=heaven(p);if(uW.x>.5){vec3 dsky=texture2D(uDay,p/vec2(1600.,1200.)).rgb*uTint;float f=fbm(vec2(p.x/360.+uT*.0075,p.y/62.+3.));dsky=mix(dsky,uCloud,smoothstep(.50,.86,f)*uCl*smoothstep(0.,60.,p.y+30.));h=mix(h,dsky,smoothstep(.62,1.,uW.x));}c=mix(c,h,m.r);}',
    ' float open=smoothstep(.35,.65,m.r+m.g);',
    ' if(p.x>900.&&p.y>250.&&p.y<560.){for(int i=0;i<4;i++)ship(c,uS[i],uR[i],uL[i],uWake[i],p,open,n3);}',
    ' if(uDark>.05){vec2 b=p-vec2(1500.,524.);float f=pow(max(0.,sin(uT*1.2566)),6.);c+=uDark*vec3(.18,1.,.55)*((.25+f)*exp(-dot(b,b)/9.)+(.05+.42*f)*exp(-dot(b,b)/260.));}',
    ' gl_FragColor=vec4(c+(hash(gl_FragCoord.xy)-.5)/255.,1.);}'
  ].join('\n');

  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return a + (b - a) * t; }
  // How much of the day, evening and night picture to show.
  function weights(sun) { var d = smooth(-18, 34, sun), n = smooth(-30, -78, sun); return [d, clamp(1 - d - n), n]; }
  function sky(sun) {
    var i = 0; if (sun <= SKY[0][0]) sun = SKY[0][0]; if (sun >= SKY[SKY.length - 1][0]) sun = SKY[SKY.length - 1][0];
    while (i < SKY.length - 2 && sun > SKY[i + 1][0]) i++;
    var a = SKY[i], b = SKY[i + 1], t = (sun - a[0]) / (b[0] - a[0]);
    return a.map(function (v, k) { return Array.isArray(v) ? v.map(function (x, j) { return mix(x, b[k][j], t) / 255; }) : mix(v, b[k], t); });
  }
  // Share of the moon's month: 0 new, .5 full.
  function moon(at) { var f = ((at - Date.UTC(2000, 0, 6, 18, 14)) / 86400000 / 29.530588853) % 1; return f < 0 ? f + 1 : f; }
  // Where a boat is after t seconds.
  function where(way, t) {
    var all = way.secs + way.rest, k = ((t + way.start * way.secs) % all) / way.secs, b = BOATS[way.boat]; if (k > 1) return null;
    var x = mix(way.from[0], way.to[0], k), y = mix(way.from[1], way.to[1], k), right = way.to[0] > way.from[0] ? 1 : -1;
    return { x: x, y: y, scale: way.size * (y - HY + 34) / (Math.max(way.from[1], way.to[1]) - HY + 34), dir: right * b.nose };
  }

  function mount(box) {
    var img = box.querySelector('img'), url = function (n) { return box.getAttribute('data-' + n); }, still = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var want = 120, now = 120, morning = false, first = true, gl = null, canvas = document.createElement('canvas');
    try { gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' }); } catch (e) { gl = null; }
    var big = box.clientWidth * Math.min(root.devicePixelRatio || 1, 2) > 900, size = big ? '1400' : '860';
    function file(n) { return url(n + '-' + size) || url(n); }
    // Plain pictures, for browsers without WebGL.
    var shown = 'day';
    function plain() { var w = weights(want), n = w[0] >= .5 ? 'day' : w[2] >= .5 ? 'night' : 'dusk'; if (n !== shown) { shown = n; img.removeAttribute('srcset'); img.src = file(n); } }
    if (!gl) return { light: function (s, m) { want = s; morning = m; plain(); } };

    function shader(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var prog = gl.createProgram(); gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { if (root.console) console.warn('harbour', gl.getProgramInfoLog(prog)); return { light: function (s, m) { want = s; morning = m; plain(); } }; }
    gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a');
    var at = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['uDay', 'uDusk', 'uNight', 'uMask', 'uShips', 'uW', 'uTint', 'uTop', 'uMid', 'uLow', 'uCloud', 'uGlow', 'uTone', 'uRes', 'uCrop', 'uMoon', 'uT', 'uCl', 'uGl', 'uGx', 'uDark', 'uS', 'uR', 'uL', 'uWake'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
    var units = { day: 0, dusk: 1, night: 2, mask: 3, ships: 4 }, ready = {}, asked = {};
    gl.uniform1i(U.uDay, 0); gl.uniform1i(U.uDusk, 1); gl.uniform1i(U.uNight, 2); gl.uniform1i(U.uMask, 3); gl.uniform1i(U.uShips, 4);
    Object.keys(units).forEach(function (n) { gl.activeTexture(gl.TEXTURE0 + units[n]); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0])); });
    function load(n) {
      if (asked[n]) return; asked[n] = true; var i = new Image();
      i.onload = function () {
        gl.activeTexture(gl.TEXTURE0 + units[n]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, n === 'ships'); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        if (n === 'ships') { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        ready[n] = true; wake();
      };
      i.onerror = function () { asked[n] = false; }; i.src = n === 'mask' || n === 'ships' ? url(n) : file(n);
    }
    function need() { var w = weights(want); if (w[0] > 0 || first) load('day'); if (w[1] > 0) load('dusk'); if (w[2] > 0) load('night'); }
    var crop = [0, 0, W, H];
    function fit() {
      var r = box.getBoundingClientRect(), cw = canvas.clientWidth || r.width, ch = canvas.clientHeight || r.height, dpr = Math.min(root.devicePixelRatio || 1, 2); if (!cw || !ch) return;
      canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); gl.viewport(0, 0, canvas.width, canvas.height);
      // The same cut as object-fit: cover, tied to the top right corner, a little closer by --zoom from the style sheet.
      var s = Math.max(cw / W, ch / H) * (parseFloat(getComputedStyle(box).getPropertyValue('--zoom')) || 1), w = cw / s, h = ch / s; crop = [W - w, 0, w, h];
    }
    var visible = true, frame = 0, last = 0, clock = 0, prev = 0;
    function draw(t) {
      frame = 0; if (!ready.mask || !ready.ships) return; if (t - last < 30 && !still) { frame = requestAnimationFrame(draw); return; }
      var dt = prev ? Math.min(.1, (t - prev) / 1000) : 0; prev = last = t; clock += dt;
      now += (want - now) * (still ? 1 : 1 - Math.exp(-dt * (first ? 1.5 : 5))); if (Math.abs(want - now) < .4) { now = want; first = false; }
      var w = weights(now), names = ['day', 'dusk', 'night'], sum = 0; w = w.map(function (v, i) { v = ready[names[i]] ? v : 0; sum += v; return v; });
      if (!sum) { var any = names.filter(function (n) { return ready[n]; })[0]; if (!any) return; w[names.indexOf(any)] = sum = 1; } w = w.map(function (v) { return v / sum; });
      var s = sky(now), dark = smooth(-26, -80, now), gx = morning ? -40 : 1700;
      gl.uniform3fv(U.uW, w); gl.uniform3fv(U.uTop, s[1]); gl.uniform3fv(U.uMid, s[2]); gl.uniform3fv(U.uLow, s[3]); gl.uniform3fv(U.uCloud, s[4]); gl.uniform1f(U.uCl, s[5]); gl.uniform3fv(U.uGlow, s[6]); gl.uniform1f(U.uGl, s[7] * (morning ? .85 : 1)); gl.uniform3fv(U.uTint, s[8]); gl.uniform3fv(U.uTone, s[9]);
      gl.uniform1f(U.uT, clock); gl.uniform1f(U.uGx, gx); gl.uniform1f(U.uDark, dark); gl.uniform2f(U.uRes, canvas.width, canvas.height); gl.uniform4fv(U.uCrop, crop); gl.uniform4f(U.uMoon, 1378, 104, moon(Date.now()), dark);
      var S = [], R = [], L = [], K = [];
      WAYS.forEach(function (way) { var p = where(way, clock), b = BOATS[way.boat]; if (!p) p = { x: -900, y: 400, scale: .1, dir: 1 }; S.push(p.x, p.y, p.scale, p.dir); R.push.apply(R, b.box); L.push(b.lamp[0], b.lamp[1], b.lamp[2], b.lamp[3]); K.push(way.wake * p.scale / way.size); });
      gl.uniform4fv(U.uS, S); gl.uniform4fv(U.uR, R); gl.uniform4fv(U.uL, L); gl.uniform1fv(U.uWake, K);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!canvas.classList.contains('on')) canvas.classList.add('on');
      if (visible && (!still || now !== want)) frame = requestAnimationFrame(draw);
    }
    function wake() { if (!frame && visible) { prev = 0; frame = requestAnimationFrame(draw); } }
    canvas.setAttribute('aria-hidden', 'true'); img.insertAdjacentElement('afterend', canvas); fit(); load('mask'); load('ships'); need();
    canvas.addEventListener('webglcontextlost', function () { visible = false; canvas.remove(); plain(); });
    if (root.ResizeObserver) new ResizeObserver(function () { fit(); wake(); }).observe(box); else root.addEventListener('resize', function () { fit(); wake(); });
    if (root.IntersectionObserver) new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; wake(); }).observe(box);
    if (still) { now = want; clock = 9; }
    return { light: function (s, m) { want = s; morning = m; if (still) now = s; need(); wake(); }, ahead: function () { load('day'); load('dusk'); load('night'); } };
  }
  var api = { mount: mount, weights: weights, sky: sky, moon: moon, where: where, WAYS: WAYS, BOATS: BOATS };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.TAHarbour = api;
})(typeof self !== 'undefined' ? self : this);
