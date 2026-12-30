(function(){
  "use strict";

  // ---------- 2D bike SVG (start-screen icons only) ----------
  // riders: 1 (default) / 2 / 3 — extra passengers sit behind the driver
  // so "3 heads on one bike" reads at a glance, just like in the 3D game.
  function bikeSVG(hasHelmet, color, riders){
    riders = riders || 1;
    // BIG clear icons: helmet = huge bright dome + white stripe + dark visor covering whole head
    // no-helmet = black hair cap on top, big skin face below. Heads are large and spaced far apart.
    var helmCol = hasHelmet ? '#ffb703' : color;
    var helmetPart = hasHelmet
      ? '<path d="M66 8a20 20 0 0 1 40 0l-1 8H67L66 8z" fill="#ffb703" stroke="#111" stroke-width="2"/><rect x="65" y="16" width="42" height="8" rx="2.5" fill="#111"/><rect x="82" y="1" width="9" height="18" rx="4" fill="#ffffff" opacity=".98"/><rect x="66" y="24" width="40" height="6" rx="2.5" fill="#00c2ff" stroke="#111" stroke-width="1"/>'
      : '';
    var headGroup = hasHelmet
      ? '<circle cx="86" cy="28" r="15" fill="#c68642"/>' + helmetPart + '<circle cx="91" cy="29" r="1.8" fill="#111"/>'
      : '<circle cx="86" cy="28" r="15" fill="#e8b07a"/><path d="M71 24a15 15 0 0 1 30 0c-4.6-3.6-9.2-5.2-15-5.2s-10.4 1.6-15 5.2z" fill="#0a0a0a"/><circle cx="91" cy="29" r="1.8" fill="#111"/><circle cx="82" cy="29" r="1.3" fill="#111"/>';
    var passengers = '';
    if(riders >= 2){
      passengers += '<rect x="40" y="32" width="22" height="24" rx="7" fill="#e91e63" stroke="#111" stroke-width="1.2"/>' +
        '<circle cx="51" cy="28" r="14" fill="#e8b07a" stroke="#111" stroke-width=".6"/><path d="M37 24a14 14 0 0 1 28 0c-4.2-3.4-8.6-4.8-14-4.8s-9.8 1.4-14 4.8z" fill="#0a0a0a"/><circle cx="55" cy="29" r="1.6" fill="#111"/>';
    }
    if(riders >= 3){
      passengers += '<rect x="8" y="36" width="21" height="22" rx="7" fill="#00c2ff" stroke="#111" stroke-width="1.2"/>' +
        '<circle cx="18" cy="32" r="13.5" fill="#e8b07a" stroke="#111" stroke-width=".6"/><path d="M4.5 28a13.5 13.5 0 0 1 27 0c-4-3.2-8.2-4.6-13.5-4.6s-9.5 1.4-13.5 4.6z" fill="#0a0a0a"/><circle cx="22" cy="33" r="1.5" fill="#111"/>';
    }
    var seatW = riders>=3 ? 62 : (riders>=2 ? 48 : 34);
    var seatX = riders>=3 ? 18 : (riders>=2 ? 30 : 44);
    var rearX = riders>=3 ? 10 : 28;
    return '' +
    '<svg viewBox="0 0 132 96" width="132" height="96" aria-hidden="true">' +
      '<circle cx="'+rearX+'" cy="76" r="14" fill="#171717"/><circle cx="'+rearX+'" cy="76" r="6" fill="#9aa0a6"/>' +
      '<circle cx="104" cy="76" r="14" fill="#171717"/><circle cx="104" cy="76" r="6" fill="#9aa0a6"/>' +
      '<path d="M'+rearX+' 76 L52 50 L84 50 L104 76 L88 76 L72 58 L46 58 L'+(rearX+10)+' 76 Z" fill="'+color+'"/>' +
      '<rect x="'+seatX+'" y="44" width="'+seatW+'" height="9" rx="4.5" fill="#17211a"/>' +
      (riders>=3 ? '<rect x="6" y="52" width="18" height="7" rx="3" fill="'+color+'" stroke="#111" stroke-width="1"/>' : '') +
      '<path d="M84 50 L98 36" stroke="#17211a" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="100" cy="34" r="4" fill="#ffd93b" stroke="#17211a" stroke-width="1.5"/>' +
      '<path d="M72 52 L62 72" stroke="#263238" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M80 52 L92 68" stroke="#263238" stroke-width="8" stroke-linecap="round"/>' +
      '<rect x="66" y="26" width="24" height="28" rx="8" fill="#37474f" transform="rotate(8 78 40)"/>' +
      '<path d="M84 32 L100 38" stroke="#c68642" stroke-width="7" stroke-linecap="round"/>' +
      passengers +
      headGroup +
    '</svg>';
  }

  // ---------- DOM ----------
  var startScreen = document.getElementById('startScreen');
  var gameScreen  = document.getElementById('gameScreen');
  var overScreen  = document.getElementById('overScreen');
  var hud         = document.getElementById('hud');
  var glWrap      = document.getElementById('glWrap');
  var labelsEl    = document.getElementById('labels');
  var glError     = document.getElementById('glError');
  var heartsEl    = document.getElementById('hearts');
  var hudCaught   = document.getElementById('hudCaught');
  var hudFine     = document.getElementById('hudFine');
  var hudPlace    = document.getElementById('hudPlace');
  var flashRed    = document.getElementById('flashRed');
  var placeBanner = document.getElementById('placeBanner');
  var placeBannerName = document.getElementById('placeBannerName');
  var patrolPlace = document.getElementById('patrolPlace');
  var patrolNext  = document.getElementById('patrolNext');
  var btnWhistle  = document.getElementById('btnWhistle');
  var hudStreak   = document.getElementById('hudStreak');
  var btnSound    = document.getElementById('btnSound');
  var btnPause    = document.getElementById('btnPause');
  var navArrow    = document.getElementById('navArrow');
  var navArrowSvg = document.getElementById('navArrowSvg');
  var navArrowText = document.getElementById('navArrowText');
  var pauseOverlay = document.getElementById('pauseOverlay');
  var btnNearWhistle = document.getElementById('btnNearWhistle');
  var nearWhistleBike = null;
  var nwCurX = null, nwCurY = null; // button's current smoothed screen spot
  var suppressNwUntil = 0;   // hide the button while a speech bubble shows

  function showError(msg){
    glError.textContent = msg;
    glError.classList.add('show');
  }
  window.addEventListener('error', function(e){
    if(playing) showError('একটা সমস্যা হয়েছে: ' + (e.message || 'অজানা ত্রুটি'));
  });

  // ---------- lazy Three.js (v34) ----------
  // three.min.js (866 KB) used to load render-blocking before the start
  // screen could show. Now it loads only when the player presses Play
  // (or touches a Play button), with a loading state if they are faster
  // than the download. The start screen paints first, instantly.
  var threeLoadPromise = null, startPending = false;
  function loadThree(){
    if(typeof THREE !== 'undefined') return Promise.resolve(true);
    if(threeLoadPromise) return threeLoadPromise;
    threeLoadPromise = new Promise(function(resolve){
      var sc = document.createElement('script');
      sc.src = 'assets/three.min.js'; sc.async = true;
      sc.onload = function(){ resolve(typeof THREE !== 'undefined'); };
      sc.onerror = function(){ threeLoadPromise = null; resolve(false); };
      document.head.appendChild(sc);
    });
    return threeLoadPromise;
  }
  function setPlayLoading(on){
    ['btnPlay','btnShift','btnRestart'].forEach(function(id){
      var b = document.getElementById(id); if(!b) return;
      b.disabled = !!on; b.setAttribute('aria-busy', on ? 'true' : 'false');
    });
    var bp = document.getElementById('btnPlay');
    if(bp){
      if(on){ if(!bp.dataset.origHtml) bp.dataset.origHtml = bp.innerHTML; bp.textContent = 'লোড হচ্ছে… একটু অপেক্ষা করো'; }
      else if(bp.dataset.origHtml){ bp.innerHTML = bp.dataset.origHtml; }
    }
  }

  // ---------- Places / state ----------
  // v44 colour grading: each place has its own grade — sky/fog tint,
  // sun + hemisphere light colour balance and ACES exposure. Farmgate
  // neutral daylight, Bijoy Sarani fresh green, Shahbagh warm pink,
  // Gulistan golden. Kept gentle so helmet colours stay unmistakable.
  var PLACES = [
    { name:"ফার্মগেট",     need:0,  speedBonus:0,   sky:0xbfe6f2,
      sun:0xfff2d8, sunI:1.60, hemiSky:0xeaf6ff, hemiGround:0x5c6650, hemiI:0.95, exposure:1.08, emissive:1.0 },
    { name:"বিজয় সরণি",   need:5,  speedBonus:1.6, sky:0xd9efd9,
      sun:0xf4ffd8, sunI:1.65, hemiSky:0xe6ffe9, hemiGround:0x4f6b45, hemiI:1.00, exposure:1.10, emissive:1.15 },
    { name:"শাহবাগ",       need:10, speedBonus:3.2, sky:0xf6dfe8,
      sun:0xffe3ec, sunI:1.55, hemiSky:0xfff0f4, hemiGround:0x6b5560, hemiI:0.98, exposure:1.07, emissive:1.15 },
    { name:"গুলিস্তান",    need:15, speedBonus:5.0, sky:0xf7e3c2,
      sun:0xffdf9e, sunI:1.70, hemiSky:0xfff3d6, hemiGround:0x6b5a3a, hemiI:0.95, exposure:1.12, emissive:1.35 }
  ];
  var CATCH_RANGE = 4.6;      // world units — sergeant must be this close
  var WORLD_X = 92;           // v24 BIGGER MAP: roam bounds stretched ~60% — Karwan Bazar to Bongobazar
  var WORLD_Z = 10.6;         // road + both footpaths + junction plaza (stops before the buildings)
  var MOR_X = -22;            // centre of the 1st 4-way crossroads (চার রাস্তার মোড়)
  var MOR2_X = 52;            // v24: a 2nd 4-way mor on the east side, so the long road has two patrol crossings
  // Walkable ground = the main street strip PLUS the cross-street corridor
  // at the mor, so Mama can patrol up and down the crossing street too.
  function isWalkable(x, z){
    if(Math.abs(x) > WORLD_X) return false;
    if(Math.abs(z) <= WORLD_Z) return true;
    return (Math.abs(x - MOR_X) <= 6.4 || Math.abs(x - MOR2_X) <= 6.4) && Math.abs(z) <= 34;
  }
  // ----- v43 SOLID COLLISION (player review: Mama walked THROUGH pillars
  // and parked cars). Static props register a circle or rotated box here
  // when initGL builds them; place decorations register per-place so only
  // the visible place is solid. Buildings need no collider: the walkable
  // bounds above already stop Mama before their walls. Resolution is
  // positional push-out along the contact normal only, so the tangential
  // part of his step survives — he slides along a car/pillar edge and
  // goes round it instead of sticking or passing through.
  var MAMA_R = 0.38; // Mama's body radius (torso is 0.64 wide)
  var colliders = [];                       // always-solid static props
  var placeColliders = [[], [], [], []];    // per-place decorations
  function addCircleCollider(x, z, r, place, tall){
    var c = { kind:'c', x:x, z:z, r:r, tall:!!tall };
    if(place == null) colliders.push(c); else placeColliders[place].push(c);
  }
  function addBoxCollider(x, z, hw, hd, rot, place, tall){
    var c = { kind:'b', x:x, z:z, hw:hw, hd:hd, cos:Math.cos(rot||0), sin:Math.sin(rot||0), tall:!!tall };
    if(place == null) colliders.push(c); else placeColliders[place].push(c);
  }
  // Push point (px,pz) with radius pr out of one collider. Returns the
  // contact normal {x,z} when it pushed, else null. Writes into out.
  function pushOutOf(c, px, pz, pr, out){
    var dx = px - c.x, dz = pz - c.z;
    if(c.kind === 'c'){
      var rr = c.r + pr, d2 = dx*dx + dz*dz;
      if(d2 >= rr*rr) return null;
      var d = Math.sqrt(d2);
      if(d < 0.0001){ out.x = c.x + rr; out.z = c.z; return { x:1, z:0 }; }
      out.x = c.x + dx/d*rr; out.z = c.z + dz/d*rr;
      return { x:dx/d, z:dz/d };
    }
    // rotated box: work in the box's local axes (Three rotation.y = rot)
    var lx = dx*c.cos - dz*c.sin, lz = dx*c.sin + dz*c.cos;
    var qx = Math.max(-c.hw, Math.min(c.hw, lx));
    var qz = Math.max(-c.hd, Math.min(c.hd, lz));
    var ex = lx - qx, ez = lz - qz, e2 = ex*ex + ez*ez;
    var nlx, nlz, push;
    if(e2 > 0.000001){
      var ed = Math.sqrt(e2);
      if(ed >= pr) return null;
      nlx = ex/ed; nlz = ez/ed; push = pr - ed;
      lx += nlx*push; lz += nlz*push;
    } else {
      // centre inside the box: leave by the nearest face
      var pxFace = c.hw - Math.abs(lx) + pr, pzFace = c.hd - Math.abs(lz) + pr;
      if(pxFace < pzFace){ nlx = lx >= 0 ? 1 : -1; nlz = 0; lx = nlx*(c.hw + pr); }
      else { nlx = 0; nlz = lz >= 0 ? 1 : -1; lz = nlz*(c.hd + pr); }
    }
    out.x = c.x + lx*c.cos + lz*c.sin;
    out.z = c.z - lx*c.sin + lz*c.cos;
    return { x:nlx*c.cos + nlz*c.sin, z:-nlx*c.sin + nlz*c.cos };
  }
  var _colOut = { x:0, z:0 };
  // Resolve Mama against static props, the current place's decorations,
  // moving bikes and the bus. Bikes/bus only block and gently shove him
  // aside — no accident, no heart loss, catch logic untouched (a stopped
  // caught bike is not solid, so he can stand beside it). Returns the
  // strongest contact normal, or null when he touched nothing.
  function resolveColliders(){
    if(!sgPos) return null;
    var hit = null;
    for(var iter=0; iter<2; iter++){
      var lists = [colliders, placeColliders[placeIndex] || []];
      for(var li=0; li<2; li++){
        var list = lists[li];
        for(var i=0; i<list.length; i++){
          var c = list[i];
          if(c.off) continue; // v45 broken prop: no collision until respawn
          var mdx = sgPos.x - c.x, mdz = sgPos.z - c.z;
          var reach = (c.kind === 'c' ? c.r : Math.max(c.hw, c.hd)) + MAMA_R + 0.6;
          if(mdx*mdx + mdz*mdz > reach*reach) continue; // cheap broad-phase
          var n = pushOutOf(c, sgPos.x, sgPos.z, MAMA_R, _colOut);
          if(n){ sgPos.x = _colOut.x; sgPos.z = _colOut.z; hit = n; }
        }
      }
      // moving bikes: body box along the bike (front +0.95, tail by riders)
      for(var bi=0; bi<bikes.length; bi++){
        var b = bikes[bi];
        if(b.stopped || b.fadeOut) continue;
        var bp = b.group.position;
        var bdx = sgPos.x - bp.x, bdz = sgPos.z - bp.z;
        if(bdx*bdx + bdz*bdz > 9) continue;
        var bcx = b.riders >= 3 ? -0.48 : (b.riders >= 2 ? -0.17 : 0.05);
        var bhw = b.riders >= 3 ? 1.44 : (b.riders >= 2 ? 1.12 : 0.95);
        var brot = b.group.rotation.y;
        var bcol = { kind:'b', x:bp.x + bcx*Math.cos(brot), z:bp.z - bcx*Math.sin(brot),
                     hw:bhw, hd:0.34, cos:Math.cos(brot), sin:Math.sin(brot) };
        // A bike that reaches Mama nudges him SIDEWAYS out of its lane
        // (toward the nearer footpath on a dead-centre hit) instead of
        // shoving him ahead of it down the road.
        var blx = (sgPos.x-bcol.x)*bcol.cos - (sgPos.z-bcol.z)*bcol.sin;
        var blz = (sgPos.x-bcol.x)*bcol.sin + (sgPos.z-bcol.z)*bcol.cos;
        if(Math.abs(blx) < bhw + MAMA_R && Math.abs(blz) < 0.34 + MAMA_R){
          var sideX = 0, sideZ = 0;
          if(b.axis === 'ns') sideX = sgPos.x >= bp.x ? 1 : -1;
          else sideZ = Math.abs(sgPos.z - bp.z) > 0.05 ? (sgPos.z > bp.z ? 1 : -1) : (bp.z >= 0 ? 1 : -1);
          var localSign = (sideX*bcol.sin + sideZ*bcol.cos) >= 0 ? 1 : -1;
          blz = localSign * (0.34 + MAMA_R);
          sgPos.x = bcol.x + blx*bcol.cos + blz*bcol.sin;
          sgPos.z = bcol.z - blx*bcol.sin + blz*bcol.cos;
          hit = { x:sideX, z:sideZ };
        } else {
          var bn = pushOutOf(bcol, sgPos.x, sgPos.z, MAMA_R, _colOut);
          if(bn){ sgPos.x = _colOut.x; sgPos.z = _colOut.z; hit = bn; }
        }
      }
      // the city bus is solid too — it shoves Mama aside, never hurts him
      var busObj2 = scene3 && scene3.userData.bus;
      if(busObj2 && Math.abs(busObj2.position.x) < 112){
        var ucol = { kind:'b', x:busObj2.position.x, z:busObj2.position.z, hw:3.3, hd:0.95, cos:1, sin:0 };
        if(Math.abs(sgPos.x-ucol.x) < 3.3 && Math.abs(sgPos.z-ucol.z) < 0.95 + MAMA_R){
          var uside = sgPos.z >= ucol.z ? 1 : -1;
          sgPos.z = ucol.z + uside*(0.95 + MAMA_R);
          hit = { x:0, z:uside };
        } else {
          var un = pushOutOf(ucol, sgPos.x, sgPos.z, MAMA_R, _colOut);
          if(un){ sgPos.x = _colOut.x; sgPos.z = _colOut.z; hit = un; }
        }
      }
    }
    // a push-out must never leave him outside the patrol area
    sgPos.x = Math.max(-WORLD_X, Math.min(WORLD_X, sgPos.x));
    if(Math.abs(sgPos.z) > WORLD_Z && Math.abs(sgPos.x - MOR_X) > 6.4 && Math.abs(sgPos.x - MOR2_X) > 6.4)
      sgPos.z = Math.max(-WORLD_Z, Math.min(WORLD_Z, sgPos.z));
    sgPos.z = Math.max(-34, Math.min(34, sgPos.z));
    return hit;
  }
  // Camera (height 3.3) only needs to avoid TALL props — pillars, poles,
  // signboard — it legitimately flies over cars, carts and stalls.
  function resolveCameraColliders(){
    if(!camSmooth) return;
    var lists = [colliders, placeColliders[placeIndex] || []];
    for(var li=0; li<2; li++){
      var list = lists[li];
      for(var i=0; i<list.length; i++){
        var c = list[i];
        if(!c.tall) continue;
        var n = pushOutOf(c, camSmooth.x, camSmooth.z, 0.3, _colOut);
        if(n){ camSmooth.x = _colOut.x; camSmooth.z = _colOut.z; }
      }
    }
  }
  var HEART_SVG = '<svg viewBox="0 0 24 24" fill="#d92d20"><path d="M12 21C7 16.8 2.5 13.2 2.5 8.9 2.5 6 4.7 3.8 7.5 3.8c1.7 0 3.4.9 4.5 2.4 1.1-1.5 2.8-2.4 4.5-2.4 2.8 0 5 2.2 5 5.1C21.5 13.2 17 16.8 12 21z"/></svg>';
  var BIKE_COLORS = [0xd92d20, 0x12805c, 0x175cd3, 0xdc6803, 0xb54708, 0x0e7490];
  var SHIRTS = [0x37474f, 0x8d3b2f, 0x1f5fa8, 0x51683a, 0xa85b12, 0x70543a];
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Rider excuses + Mama's short replies — one pair picked at random per
  // catch, shown as speech bubbles over the rider and the sergeant.
  var EXCUSES = [
    { rider:"মামা, হেলমেটটা বাসায় ফেলে আসছি!", reply:"বাসায় ফেলে আসলে চালানও বাসায় যেত? ৫০০ দাও!" },
    { rider:"পাঁচ মিনিটের রাস্তা তো, মামা!", reply:"পাঁচ মিনিটেই দুর্ঘটনা হয়, ভাই। চালান ৫০০।" },
    { rider:"মাথা গরম লাগে, মামা!", reply:"মাথা গরমের চেয়ে বিল বেশি গরম। ৫০০ দাও।" },
    { rider:"হেলমেটটা ভাই নিয়ে গেছে!", reply:"ভাইকে বোলো টাকাটাও সে-ই দেবে। ৫০০।" },
    { rider:"আজকেই কিনব ভাবছিলাম, মামা!", reply:"ভাবতে ভাবতে চালান হয়ে গেল! ৫০০।" },
    { rider:"চুল নষ্ট হয়ে যাবে, মামা!", reply:"চুলের চেয়ে মাথা বড়, ভাই। ৫০০ দাও।" },
    { rider:"বাজারে যাচ্ছি, কাছেই তো!", reply:"কাছে হলেও আইন কাছে আসে। ৫০০।" },
    { rider:"হেলমেটটা ধুতে দিছি, মামা!", reply:"ধোয়া শেষ, এবার চালান শুকাও। ৫০০।" },
    { rider:"মামা, এই প্রথম ভুল করলাম!", reply:"প্রথম ভুলের চালানও প্রথমেই। ৫০০।" },
    { rider:"পেছনের জন হেলমেট আনতে গেছে!", reply:"সে আসুক, তুমি আগে ৫০০ দাও।" }
  ];
  var LEGAL_LINES = [
    "আরে! আমার তো হেলমেট আছে, মামা!",
    "মামা, ভালো করে দেখেন — হেলমেট পরা!",
    "ভুল বাঁশি! আমি তো নিয়ম মানি!",
    "মামা, চোখে চশমা লাগান, হেলমেট আছে!",
    "এই বাঁশি আমার জন্য না, মামা!"
  ];
  var PLACE_LINES = {
    "ফার্মগেট":"ফার্মগেটের জ্যামে হেলমেট ছাড়া? সাহস বটে!",
    "বিজয় সরণি":"বিজয় সরণিতে মামার চোখ ফাঁকি নাই!",
    "শাহবাগ":"শাহবাগের ফুলের গন্ধেও চালান থামে না!",
    "গুলিস্তান":"গুলিস্তানের ভিড়েও মামা ঠিক দেখে ফেলে!"
  };
  // Excuses for the 3-riders-on-one-bike rule (used when the caught bike
  // carries 3 people — even if the driver is wearing a helmet).
  var THREE_EXCUSES = [
    { rider:"মামা, আমরা তিন ভাই যাচ্ছিলাম!", reply:"তিন ভাই হলে তিন বাইক লাগবে। ৫০০!" },
    { rider:"পেছনের দুজন শুধু লিফট নিচ্ছিল!", reply:"লিফট নিলে চালানও লিফটে যাবে? ৫০০!" },
    { rider:"বাইকটা ছোট, তাই তিনজন বসছি!", reply:"ছোট হলে কম বসতে হয়, বেশি না। ৫০০।" },
    { rider:"একজন তো হেঁটেই যেত, বসে গেছে!", reply:"বসে গেলেই তিনজন, চালান ৫০০!" },
    { rider:"মামা, জায়গা ছিল তাই বসছি!", reply:"জায়গা থাকলেও আইন আছে। ৫০০ দাও!" }
  ];
  // A bike is a violator when the driver has no helmet OR it carries 3
  // riders. Legal = helmet on AND 1 or 2 riders only.
  function isViolator(b){ return !b.hasHelmet || b.riders >= 3; }

  var playing=false, paused=false, rafId=null, lastTime=0, spawnTimer=0, crossSpawnTimer=4, elapsed=0;
  var hearts=3, caught=0, fine=0, wrong=0, escaped=0;
  var bikes=[]; // {group, hit, ring, x, speed, dir, hasHelmet, riders, stopped, id, farCooldown, fade}
  var nextId=1;
  var placeIndex=0, patrolMeters=0;
  var chaseBike=null;
  var streak=0, bestStreak=0, armRaise=0;
  var busSpeed = 7.5, busStopT = 0, busStoppedOnce = false; // v45 traffic
  var moneyAnims=[]; // banknotes flying from a stopped bike to Mama
  var lastResultText='';

  // ---------- DUTY SHIFT MODE (v26) ----------
  // Endless mode stays exactly as before. Shift mode adds a 90-second
  // timer in the HUD: catch SHIFT_TARGET bikes before it runs out to WIN
  // the shift. Running out of time below target is NOT a game-over loss —
  // the report card simply says the shift was not won. Hearts work exactly
  // as before in both modes: 3 wrong whistles end the game.
  var SHIFT_SECONDS = 90, SHIFT_TARGET = 8;
  var gameMode = 'endless'; // 'endless' | 'shift'
  var shiftTimeLeft = 0, shiftEndedByTime = false, lastTimerShown = -1;

  // ---------- DAILY CHALLENGE (v27) ----------
  // One small target per day, picked by the calendar date — the same
  // challenge all day, a new one tomorrow. Progress and the done mark
  // live in localStorage, so they survive closing the game. No money or
  // prizes: the reward is the completed mark and a funny line.
  var DAILY_KEY = 'sergeantMamaDailyV1';
  var DAILY_DEFS = [
    { id:'catch10', target:10, text:'আজ ১০টা বাইক ধরো', doneLine:'আজ ১০টা বাইক ধরা শেষ! মামা আজ দারুণ ফর্মে!' },
    { id:'shift5',  target:5,  text:'একটা ডিউটি শিফটে ৫টা বাইক ধরো', doneLine:'এক শিফটে ৫টা ধরা শেষ! শিফটের রাজা মামা!' },
    { id:'streak5', target:5,  text:'একটানা ৫টা বাইক ধরো', doneLine:'একটানা ৫টা ধরা শেষ! মামার চোখে ফাঁকি নেই!' }
  ];
  function dailyTodayKey(){ var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function dailyDefIndex(){ return Math.floor(Date.now() / 86400000) % DAILY_DEFS.length; }
  function loadDaily(){
    try{
      var raw = localStorage.getItem(DAILY_KEY);
      if(raw){ var o = JSON.parse(raw); if(o && o.date === dailyTodayKey() && typeof o.def === 'number') return o; }
    }catch(e){}
    return { date:dailyTodayKey(), def:dailyDefIndex(), caught:0, shiftBest:0, streakBest:0, done:false };
  }
  function saveDaily(d){ try{ localStorage.setItem(DAILY_KEY, JSON.stringify(d)); }catch(e){} }
  var dailyState = loadDaily();
  var dailyDoneThisGame = false;
  function dailyProgress(d){
    d = d || dailyState; var def = DAILY_DEFS[d.def];
    if(def.id === 'shift5') return d.shiftBest;
    if(def.id === 'streak5') return d.streakBest;
    return d.caught;
  }
  function dailyCheckDone(announce){
    var def = DAILY_DEFS[dailyState.def];
    if(!dailyState.done && dailyProgress() >= def.target){
      dailyState.done = true; dailyDoneThisGame = true; saveDaily(dailyState);
      renderDailyBox();
      if(announce){ sfxJingle(); addLabel(sergeant, 3.0, 'আজকের চ্যালেঞ্জ শেষ!', 'whistle-tag', 1400); }
      return true;
    }
    return false;
  }
  function renderDailyBox(){
    if(dailyState.date !== dailyTodayKey()) dailyState = loadDaily();
    var def = DAILY_DEFS[dailyState.def], p = dailyProgress();
    var t = document.getElementById('dailyText'); if(t) t.textContent = def.text;
    var pr = document.getElementById('dailyProg');
    if(pr) pr.textContent = dailyState.done ? 'শেষ হয়েছে! • ' + bn(p) + ' / ' + bn(def.target) : bn(Math.min(p, def.target)) + ' / ' + bn(def.target);
    var f = document.getElementById('dailyFill'); if(f) f.style.width = Math.min(100, Math.round(p / def.target * 100)) + '%';
    var st = document.getElementById('dailyStatus'); if(st) st.textContent = dailyState.done ? 'শেষ!' : 'চলছে';
    var box = document.getElementById('dailyBox'); if(box) box.classList.toggle('done', dailyState.done);
  }

  // ---------- JAM MISSION (v27) ----------
  // A short, optional timed mission at a 4-way mor. It reuses the mor,
  // its traffic light and the cross traffic already in the game — no new
  // system. When Mama patrols into a mor, a jam builds up: catch
  // JAM_TARGET violators near THAT mor in JAM_SECONDS. Ignoring it costs
  // nothing — it just expires, and the main game goes on. Clearing it
  // is only a count on the report card plus a funny line, no money.
  var JAM_TARGET = 3, JAM_SECONDS = 45, JAM_COOLDOWN = 60;
  var jamActive = false, jamTimeLeft = 0, jamMorX = 0, jamCaught = 0, jamCooldown = 20, jamCleared = 0, jamWait = 0;
  function jamMorNear(x, z){ return (Math.abs(x - MOR_X) <= 16 && Math.abs(z) <= 12) || (Math.abs(x - MOR2_X) <= 16 && Math.abs(z) <= 12); }
  function jamMorCenter(x){ return Math.abs(x - MOR_X) < Math.abs(x - MOR2_X) ? MOR_X : MOR2_X; }
  var lastJamShown = '';
  function renderJamBanner(){
    var b = document.getElementById('jamBanner'); if(!b) return;
    if(!jamActive){ if(lastJamShown){ lastJamShown=''; b.classList.remove('show'); } return; }
    // v43: this runs every frame during a jam — only touch the DOM when
    // the shown second/count actually changes (per-frame text writes
    // were one of the stutter sources on cheap phones)
    var txt = 'মোড়ে জ্যাম! • মোড়ে ' + bn(JAM_TARGET) + 'টা ধরো • ' + bn(jamCaught) + '/' + bn(JAM_TARGET) + ' • বাকি ' + bnClock(jamTimeLeft);
    if(txt !== lastJamShown){ lastJamShown = txt; b.textContent = txt; b.classList.add('show'); }
  }
  function startJam(){
    jamActive = true; jamTimeLeft = JAM_SECONDS; jamCaught = 0; jamMorX = jamMorCenter(sgPos.x);
    spawnCrossBike(jamMorX); spawnCrossBike(jamMorX);
    sfxBusHorn();
    showDhakaMoment('মোড়ে জ্যাম লেগেছে! মোড়ের বাইকগুলো ধরো!');
    renderJamBanner();
  }
  function endJam(cleared){
    jamActive = false; jamCooldown = JAM_COOLDOWN; jamWait = 0; renderJamBanner();
    if(cleared){ jamCleared++; sfxJingle(); addLabel(sergeant, 3.0, 'জ্যাম ছাড়িয়ে গেল!', 'whistle-tag', 1400); }
    else { addLabel(sergeant, 3.0, 'জ্যাম ছাড়ানো যায়নি — পরের মোড়ে আবার চেষ্টা করো', 'far-tag', 1400); }
  }

  // ---------- sound (synthesised with WebAudio — no audio files) ----------
  var AC=null, soundOn=true;
  function audio(){
    if(!AC){
      try{ AC = new (window.AudioContext || window.webkitAudioContext)(); }
      catch(e){ AC = null; }
    }
    if(AC && AC.state === 'suspended') AC.resume();
    return AC;
  }
  function tone(freq, delay, dur, type, vol, slideTo){
    if(!soundOn) return;
    var ac = audio(); if(!ac) return;
    var t = ac.currentTime + (delay || 0);
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if(slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function sfxWhistle(){ tone(2200, 0, 0.13, 'square', 0.045, 2000); tone(2300, 0.17, 0.24, 'square', 0.045, 2650); }
  function sfxPeep(){ tone(2250, 0, 0.12, 'square', 0.04, 2050); }
  function sfxCoin(){ tone(988, 0, 0.09, 'square', 0.055); tone(1319, 0.08, 0.18, 'square', 0.055); }
  function sfxBuzz(){ tone(170, 0, 0.22, 'sawtooth', 0.085, 120); tone(150, 0.05, 0.22, 'sawtooth', 0.065, 100); }
  function sfxJingle(){ [523, 659, 784, 1047].forEach(function(f, i){ tone(f, i * 0.09, 0.16, 'triangle', 0.1); }); }
  function sfxOver(){ [392, 330, 262, 196].forEach(function(f, i){ tone(f, i * 0.16, 0.24, 'triangle', 0.1); }); }
  function sfxEscape(){ tone(660, 0, 0.16, 'triangle', 0.08, 330); }
  function sfxComedy(){ tone(523, 0, 0.09, 'triangle', 0.07); tone(392, 0.1, 0.13, 'triangle', 0.07, 330); }
  // --- Dhaka street sounds (all quiet, all via tone(), sound toggle respected) ---
  function sfxRickshawBell(){ tone(1568, 0, 0.09, 'sine', 0.05); tone(1568, 0.14, 0.09, 'sine', 0.045); tone(2093, 0.28, 0.12, 'sine', 0.035); }
  function sfxBusHorn(){ tone(196, 0, 0.28, 'square', 0.045); tone(247, 0, 0.28, 'square', 0.035); tone(196, 0.36, 0.18, 'square', 0.035); }
  function sfxHawkerCall(){ tone(659, 0, 0.11, 'triangle', 0.045); tone(784, 0.13, 0.11, 'triangle', 0.045); tone(659, 0.26, 0.16, 'triangle', 0.04); }
  function sfxStreakSting(){ tone(392, 0, 0.08, 'square', 0.04); tone(523, 0.09, 0.08, 'square', 0.04); tone(659, 0.18, 0.08, 'square', 0.04); tone(784, 0.27, 0.2, 'square', 0.05, 988); }
  var lastBellAt = 0, lastHornAt = 0, lastHawkerAt = 0, busHornArmed = true;
  // ----- FUNNY VOICE / SOUND SLOTS (v24) -----
  // Every funny-sound moment in the game has a named SLOT with its exact
  // Bangla line (each one speakable in 2-3 seconds). NO placeholder audio
  // files ship with the game and none are ever fetched speculatively —
  // until a real voice file is registered for a slot, the slot falls back
  // to the old synthesised tone, and the sound on/off button above mutes
  // every slot exactly like before. When Porbo's generated voice files
  // arrive, they plug in with ONE line per file, no other code change:
  //   SergeantMamaVoice.register('catch_shout', 'assets/sounds/catch_shout.mp3');
  var VOICE_SLOTS = {
    whistle_blow:          { file:'assets/sounds/whistle_blow.mp3',          who:'শব্দ',   line:'আসল বাঁশির শব্দ — কথা নেই', when:'মামা বাঁশি বাজালেই' },
    catch_shout:           { file:'assets/sounds/catch_shout.mp3',           who:'মামা',   line:'ধরেছি! ৫০০ টাকা দাও!', when:'বাইক ধরলেই' },
    excuse_home:           { file:'assets/sounds/excuse_home.mp3',           who:'রাইডার', line:'মামা, হেলমেটটা বাসায় ফেলে আসছি!', when:'হেলমেট ছাড়া ধরা পড়লে' },
    excuse_5min:           { file:'assets/sounds/excuse_5min.mp3',           who:'রাইডার', line:'মামা, পাঁচ মিনিটের রাস্তা তো!', when:'হেলমেট ছাড়া ধরা পড়লে' },
    excuse_three_brothers: { file:'assets/sounds/excuse_three_brothers.mp3', who:'রাইডার', line:'মামা, আমরা তিন ভাই একসাথে যাচ্ছিলাম!', when:'৩ জনের বাইক ধরলে' },
    wrong_helmet:          { file:'assets/sounds/wrong_helmet.mp3',          who:'মামা',   line:'আরে! এনার তো হেলমেট আছে!', when:'ভুল বাঁশি বাজালে' },
    streak_form:           { file:'assets/sounds/streak_form.mp3',           who:'মামা',   line:'দারুণ! মামা আজ ফর্মে আছে!', when:'একটানা ৩টা ধরলে' },
    duty_end:              { file:'assets/sounds/duty_end.mp3',              who:'মামা',   line:'ডিউটি শেষ! আজকের হিসাব দেখো।', when:'গেম শেষ হলে' },
    duty_start:            { file:'assets/sounds/duty_start.mp3',            who:'মামা',   line:'ডিউটি শুরু! হেলমেট ছাড়া কেউ যাবে না!', when:'Play চাপলেই' },
    area_announcement:     { file:'assets/sounds/area_announcement.mp3',     who:'মামা',   line:'এবার বিজয় সরণি, এখানেও কেউ বাঁচবে না!', when:'বিজয় সরণিতে গেলে' },
    uncle_three_bikes:     { file:'assets/sounds/uncle_three_bikes.mp3',     who:'মামা',   line:'তিন ভাই হলে তিনটা বাইক লাগবে। ৫০০ দাও!', when:'৩ জনের অজুহাতের জবাবে' }
  };
  var voiceAudioUrls = {}; // slot id -> real file URL, filled only by register()
  function slotFallback(id){
    if(id === 'whistle_blow') sfxWhistle();
    else if(id === 'catch_shout') sfxCoin();
    else if(id === 'excuse_home' || id === 'excuse_5min' || id === 'excuse_three_brothers') sfxComedy();
    else if(id === 'wrong_helmet') sfxComedy();
    else if(id === 'streak_form') sfxStreakSting();
    else if(id === 'duty_end') sfxOver();
    else if(id === 'duty_start' || id === 'area_announcement') sfxJingle();
    else if(id === 'uncle_three_bikes') sfxComedy();
  }
  // ----- VOICE QUEUE (v31) -----
  // Sergeant and rider used to talk OVER each other: catch_shout was fired
  // 300ms after the whistle and the excuse 1000ms after the catch, so a
  // long whistle/catch line was still playing when the next one started.
  // Now every voice line goes into ONE queue and the next line starts only
  // when the previous one really ends — the audio 'ended' event for real
  // mp3 files (never a guessed timer), a short fixed length for the
  // synthesised fallback tones. Sergeant first, rider after, Mama's reply
  // after the rider — always in order, never overlapping. Sound off stops
  // the queue at once.
  // v33: a NEW catch (or wrong whistle) interrupts the old sequence at
  // once — the current line stops, the pending queue is cleared, and the
  // new catch's lines start immediately, so voices never lag behind the
  // action. Within one catch the order above still holds.
  var voiceEls = {};        // slot id -> preloaded Audio element (v43)
  function preloadVoices(){
    // v43: fetch+decode all 11 clips once at Play, and reuse the same
    // element per slot — creating a fresh Audio (network + decode) in
    // the middle of a catch was a visible hitch on cheap phones.
    Object.keys(VOICE_SLOTS).forEach(function(id){
      if(voiceEls[id] || !voiceAudioUrls[id]) return;
      try{
        var a = new Audio(voiceAudioUrls[id]);
        a.preload = 'auto'; a.volume = 0.95;
        voiceEls[id] = a;
      }catch(e){}
    });
  }
  var voiceQueue = [];      // slot ids waiting their turn
  var voiceCurrent = null;  // the Audio element playing right now (if any)
  var voiceBusy = false;    // true while one line is playing
  var voiceSafetyTimer = null;
  var voiceGen = 0;         // bumped on interrupt; stale callbacks check it
  function voiceFallbackDur(id){
    // how long each synthesised fallback tone lasts, so the next queued
    // line waits for it to finish instead of talking over it
    if(id === 'duty_end') return 950;
    if(id === 'duty_start' || id === 'area_announcement') return 650;
    if(id === 'streak_form') return 600;
    if(id === 'whistle_blow') return 500;
    return 400;
  }
  function voicePlayNext(){
    if(voiceBusy) return;
    var id = voiceQueue.shift();
    if(!id) return;
    voiceBusy = true;
    var gen = voiceGen;
    var url = voiceAudioUrls[id];
    if(url){
      var a = voiceEls[id] || null, done = false;
      if(!a){ try{ a = new Audio(url); voiceEls[id] = a; }catch(e){ a = null; } }
      if(a){ try{ a.pause(); a.currentTime = 0; }catch(e){} }
      if(a){
        voiceCurrent = a;
        a.volume = 0.95;
        var finish = function(){
          if(done || gen !== voiceGen) return; done = true;
          if(voiceSafetyTimer){ clearTimeout(voiceSafetyTimer); voiceSafetyTimer = null; }
          voiceCurrent = null; voiceBusy = false;
          voicePlayNext();
        };
        a.onended = finish;
        a.onloadedmetadata = function(){
          if(gen !== voiceGen) return;
          if(a.duration && isFinite(a.duration)){
            if(voiceSafetyTimer) clearTimeout(voiceSafetyTimer);
            voiceSafetyTimer = setTimeout(finish, a.duration * 1000 + 400);
          }
        };
        a.onerror = function(){
          if(gen !== voiceGen) return;
          slotFallback(id);
          if(voiceSafetyTimer) clearTimeout(voiceSafetyTimer);
          voiceSafetyTimer = setTimeout(finish, voiceFallbackDur(id));
        };
        voiceSafetyTimer = setTimeout(finish, 8000); // safety net: never stuck
        var p = a.play();
        if(p && p.catch) p.catch(function(){
          if(gen !== voiceGen) return;
          slotFallback(id);
          if(voiceSafetyTimer) clearTimeout(voiceSafetyTimer);
          voiceSafetyTimer = setTimeout(finish, voiceFallbackDur(id));
        });
        return;
      }
    }
    // no real file (or Audio failed): synth tone, then the next line
    slotFallback(id);
    setTimeout(function(){ if(gen !== voiceGen) return; voiceBusy = false; voicePlayNext(); }, voiceFallbackDur(id));
  }
  function playVoiceSlot(id){
    if(!soundOn) return; // the HUD sound button mutes slots too
    if(!VOICE_SLOTS[id]) return;
    // a long backlog would play stale lines minutes later — cap the queue
    if(voiceQueue.length >= 6) return;
    voiceQueue.push(id);
    voicePlayNext();
  }
  function stopVoiceQueue(){
    voiceGen++; // any line/timer from before the interrupt is now stale
    voiceQueue.length = 0;
    if(voiceSafetyTimer){ clearTimeout(voiceSafetyTimer); voiceSafetyTimer = null; }
    if(voiceCurrent){ try{ voiceCurrent.pause(); }catch(e){} voiceCurrent = null; }
    voiceBusy = false;
  }
  window.SergeantMamaVoice = {
    slots: VOICE_SLOTS,
    register: function(id, url){ if(VOICE_SLOTS[id] && url) voiceAudioUrls[id] = url; },
    play: playVoiceSlot,
    stop: stopVoiceQueue,
    queued: function(){ return voiceQueue.length + (voiceBusy ? 1 : 0); }
  };
  // Porbo's real voice files (v25) — every slot plays the real recording.
  // If a file ever fails to load, playVoiceSlot falls back to the synth tone.
  Object.keys(VOICE_SLOTS).forEach(function(id){ window.SergeantMamaVoice.register(id, VOICE_SLOTS[id].file); });
  // --- Dhaka moment caption ---
  var dhakaMomentEl = document.getElementById('dhakaMoment');
  var momentHideTimer = null, lastMomentAt = 0;
  var DHAKA_MOMENTS = [
    'রিকশাওয়ালা মামা ঘণ্টা বাজিয়ে পাশ কাটালেন',
    'ফুচকাওয়ালার গাড়ির সামনে ভিড় জমেছে',
    'চায়ের দোকানে আড্ডা জমে উঠেছে',
    'মেট্রো লাইনের নিচে ঢাকার ব্যস্ততা',
    'বাসটা হর্ন দিয়ে মোড় ঘুরে গেল',
    'মোড়ে লাইট বদলালো, বাইকগুলো থামল',
    'ফার্মগেটে বাসের লাইন লেগে গেছে',
    'বিজয় সরণিতে সিগন্যালে লম্বা জ্যাম',
    'শাহবাগে ফুলের দোকানে ভিড়',
    'গুলিস্তানে হকারের ডাকাডাকি চলছে',
    'হকার মামা চিৎকার করে ডাকছেন',
    'রাস্তার পাশে চা-সিঙ্গাড়ার গন্ধ',
    'একটা রিকশা উল্টো দিক থেকে আসছে',
    'বৃষ্টির পানিতে রাস্তা চকচক করছে',
    'মেট্রোর পিলারের ছায়ায় সবাই দাঁড়িয়ে',
    'কারওয়ান বাজারে সবজির দাম নিয়ে দর কষাকষি চলছে',
    'নীলক্ষেতে পুরনো বইয়ের গন্ধ ভেসে আসছে',
    'সংসদ ভবনের সামনের সবুজ মাঠটা ঝলমল করছে',
    'জাতীয় স্টেডিয়ামের গেটে ভিড় জমেছে',
    'তেজগাঁওয়ের রাস্তায় ট্রাকের সারি লেগেছে',
    'বঙ্গবাজারে পোশাকের গাঁট্টি নামছে',
    'বিশ্ববিদ্যালয়ের গেটে ছাত্রদের আড্ডা চলছে'
  ];
  function showDhakaMoment(text){
    if(!dhakaMomentEl || !text) return;
    if(typeof suppressNwUntil !== 'undefined' && performance.now() < suppressNwUntil) return;
    var nowMs = performance.now();
    if(nowMs - lastMomentAt < 6000) return;
    lastMomentAt = nowMs;
    dhakaMomentEl.textContent = text;
    dhakaMomentEl.classList.add('show');
    if(momentHideTimer) clearTimeout(momentHideTimer);
    momentHideTimer = setTimeout(function(){ if(dhakaMomentEl) dhakaMomentEl.classList.remove('show'); }, 2900);
  }
  var ICON_SND_ON  = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6.5 9H3v6h3.5L11 19V5z" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.2 6a9 9 0 0 1 0 12"/></svg>';
  var ICON_SND_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6.5 9H3v6h3.5L11 19V5z" fill="currentColor" stroke="none"/><path d="M16 9.5l6 5M22 9.5l-6 5"/></svg>';
  btnSound.innerHTML = ICON_SND_ON;
  btnSound.addEventListener('click', function(){
    soundOn = !soundOn;
    if(!soundOn) stopVoiceQueue(); // mute stops any voice mid-line + the queue
    btnSound.innerHTML = soundOn ? ICON_SND_ON : ICON_SND_OFF;
    if(soundOn) sfxPeep();
  });

  function bn(n){ return Number(n).toLocaleString('bn-BD'); }
  // The game's real public link (set when the artifact is published).
  // Share text, native share, WhatsApp/Facebook links and the report-card
  // image all carry this one link — never a guessed address.
  var GAME_URL = 'https://sergeant-mama.pages.dev/';
  var BEST_KEY='sergeantMamaBestV1';
  function loadBest(){
    try{ var raw=localStorage.getItem(BEST_KEY); if(raw){ var o=JSON.parse(raw); return {caught:+(o.caught||0), fine:+(o.fine||0), streak:+(o.streak||0), games:+(o.games||0)}; } }catch(e){}
    return {caught:0,fine:0,streak:0,games:0};
  }
  function saveBest(b){ try{ localStorage.setItem(BEST_KEY, JSON.stringify(b)); }catch(e){} }
  function renderStartBest(){
    var el=document.getElementById('startBest'); if(!el) return;
    var b=loadBest();
    if(b.games>0){ el.innerHTML='তোমার সেরা — ধরা <b>'+bn(b.caught)+'টা</b> • জরিমানা <b>'+bn(b.fine)+' টাকা</b> • সেরা ধারাবাহিক <b>'+bn(b.streak)+'</b><small>মোট খেলা হয়েছে '+bn(b.games)+' বার — এবার সেরাটা ভাঙতে পারো?</small>'; }
    else { el.innerHTML='এখনো কোনো সেরা স্কোর নেই<small>প্রথম খেলাটা খেললেই তোমার সেরা স্কোর এখানে দেখা যাবে</small>'; }
  }
  // ---------- RANK SYSTEM (v28) ----------
  // Ranks come from LIFETIME catches across ALL games (localStorage), so
  // progress survives closing the game and grows a little every game.
  // Thresholds are set so a normal player climbs in a few games:
  // কনস্টেবল 0, সার্জেন্ট 25, ইন্সপেক্টর 60, ডেপুটি কমিশনার 120.
  var RANK_KEY='sergeantMamaRankV1';
  var RANKS=[
    { at:0,   t:'কনস্টেবল',       s:'ডিউটি শুরু — হাত পাকছে, মামা।' },
    { at:25,  t:'সার্জেন্ট',       s:'২৫টা ধরা শেষ — এবার আসল সার্জেন্ট!' },
    { at:60,  t:'ইন্সপেক্টর',     s:'৬০টা ধরা — পুরো এলাকা তোমার হাতে!' },
    { at:120, t:'ডেপুটি কমিশনার', s:'১২০টা ধরা — ঢাকার সেরা মামা!' }
  ];
  function loadLifetime(){
    try{ var raw=localStorage.getItem(RANK_KEY); if(raw!=null){ var n=+JSON.parse(raw); if(isFinite(n) && n>=0) return Math.floor(n); } }catch(e){}
    return 0;
  }
  function saveLifetime(n){ try{ localStorage.setItem(RANK_KEY, JSON.stringify(n)); }catch(e){} }
  function rankForLifetime(n){
    var idx=0; for(var i=0;i<RANKS.length;i++){ if(n>=RANKS[i].at) idx=i; }
    var nxt=(idx+1<RANKS.length)?RANKS[idx+1]:null;
    return { idx:idx, t:RANKS[idx].t, s:RANKS[idx].s, next:nxt, need:nxt?nxt.at-n:0, total:n };
  }
  var rankUpThisGame=''; // name of the rank earned in this game ('' if none)
  function renderRankBox(){
    var r=rankForLifetime(loadLifetime());
    var t=document.getElementById('startRankTitle'); if(t) t.textContent=r.t;
    var tot=document.getElementById('startRankTotal'); if(tot) tot.textContent='মোট '+bn(r.total)+'টা ধরা';
    var nx=document.getElementById('startRankNext');
    if(nx) nx.textContent = r.next ? ('পরের পদবি '+r.next.t+' — আরও '+bn(r.need)+'টা ধরো') : 'সবচেয়ে বড় পদবি পেয়ে গেছো — ঢাকার সেরা মামা!';
    var f=document.getElementById('startRankFill');
    if(f){ var pct = r.next ? Math.min(100, Math.round((r.total - RANKS[r.idx].at) / (r.next.at - RANKS[r.idx].at) * 100)) : 100; f.style.width=pct+'%'; }
    var boxEl=document.getElementById('startRank'); if(boxEl) boxEl.classList.toggle('maxed', !r.next);
  }
  function showRankBanner(r){
    var b=document.getElementById('rankBanner'); if(!b) return;
    var n=document.getElementById('rankBannerName'); if(n) n.textContent=r.t;
    var s2=document.getElementById('rankBannerSub'); if(s2) s2.textContent='মোট '+bn(r.total)+'টা ধরা — অভিনন্দন, মামা!';
    b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  }
  // ---------- WEEKLY PERSONAL BEST (v29) ----------
  // Honest by design: there is no server, so there can be no verified
  // global leaderboard — and a fake one would kill trust. This box is
  // the player's OWN week on THIS phone only (localStorage), labelled
  // as such everywhere it appears.
  var WEEKLY_KEY='sergeantMamaWeeklyV1';
  function weekKey(){
    var d=new Date(); var day=(d.getDay()+6)%7;
    var th=new Date(d.getFullYear(), d.getMonth(), d.getDate()-day+3);
    var first=new Date(th.getFullYear(),0,4); var fday=(first.getDay()+6)%7;
    var w=1+Math.round(((th-first)/86400000-3+fday)/7);
    return th.getFullYear()+'-W'+(w<10?'0':'')+w;
  }
  function loadWeekly(){
    try{ var raw=localStorage.getItem(WEEKLY_KEY); if(raw){ var o=JSON.parse(raw); if(o && o.week===weekKey()) return o; } }catch(e){}
    return { week:weekKey(), bestCaught:0, bestFine:0, games:0 };
  }
  function saveWeekly(w){ try{ localStorage.setItem(WEEKLY_KEY, JSON.stringify(w)); }catch(e){} }
  var weeklyState = loadWeekly();
  function renderWeeklyBox(){
    if(weeklyState.week !== weekKey()) weeklyState = loadWeekly();
    var el=document.getElementById('weeklyText'); if(!el) return;
    el.textContent = weeklyState.games>0
      ? ('সেরা ধরা '+bn(weeklyState.bestCaught)+'টা • জরিমানা '+bn(weeklyState.bestFine)+' টাকা • খেলা '+bn(weeklyState.games)+' বার')
      : 'এই সপ্তাহে এখনো খেলা হয়নি';
  }
  // ---------- EXCUSE DIARY (v26) ----------
  // The collectable lines are exactly the ones already in the game: the
  // 10 helmet excuses, the 5 three-rider excuses and the 5 wrong-whistle
  // (legal rider) lines. Seen counts persist on the phone (localStorage);
  // unseen entries stay locked so the player wants to collect them all.
  var DIARY_KEY='sergeantMamaDiaryV1';
  var DIARY_CATALOG=[];
  EXCUSES.forEach(function(p,i){ DIARY_CATALOG.push({id:'h'+i, cat:'হেলমেট ছাড়ার অজুহাত', rider:p.rider, reply:p.reply}); });
  THREE_EXCUSES.forEach(function(p,i){ DIARY_CATALOG.push({id:'t'+i, cat:'৩ জনের বাইকের অজুহাত', rider:p.rider, reply:p.reply}); });
  LEGAL_LINES.forEach(function(l,i){ DIARY_CATALOG.push({id:'l'+i, cat:'ভুল বাঁশিতে রাইডারের কথা', rider:l, reply:'সরি ভাই, চোখে ধুলো গেছিল!'}); });
  function loadDiary(){ try{ var raw=localStorage.getItem(DIARY_KEY); if(raw){ var o=JSON.parse(raw); if(o && typeof o==='object') return o; } }catch(e){} return {}; }
  function saveDiary(d){ try{ localStorage.setItem(DIARY_KEY, JSON.stringify(d)); }catch(e){} }
  function markDiarySeen(id){ var d=loadDiary(); d[id]=(+d[id]||0)+1; saveDiary(d); renderDiaryButton(); }
  function diarySeenCount(){ var d=loadDiary(), n=0; for(var i=0;i<DIARY_CATALOG.length;i++){ if((+d[DIARY_CATALOG[i].id]||0)>0) n++; } return n; }
  function renderDiaryButton(){ var el=document.getElementById('diaryBtnNote'); if(el) el.textContent='সংগ্রহ: '+bn(diarySeenCount())+' / '+bn(DIARY_CATALOG.length)+'টা'; }
  var LOCK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><circle cx="12" cy="15.2" r="1.4" fill="currentColor" stroke="none"/></svg>';
  function renderDiary(){
    var list=document.getElementById('diaryList'); if(!list) return;
    var d=loadDiary(), html='';
    for(var i=0;i<DIARY_CATALOG.length;i++){
      var it=DIARY_CATALOG[i], n=+d[it.id]||0;
      if(n>0){
        html += '<div class="diary-item seen"><div class="diary-cat">'+it.cat+'</div>' +
          '<p class="diary-rider">রাইডার: '+it.rider+'</p>' +
          '<p class="diary-reply">মামা: '+it.reply+'</p>' +
          '<span class="diary-count">দেখা হয়েছে '+bn(n)+' বার</span></div>';
      } else {
        html += '<div class="diary-item locked">'+LOCK_SVG+'<p>এখনো দেখা হয়নি</p><span>'+it.cat+' — খেলতে খেলতে এই লাইনটা শুনলেই এটা খুলে যাবে</span></div>';
      }
    }
    list.innerHTML = html;
    var prog=document.getElementById('diaryProgress');
    if(prog) prog.textContent='সংগ্রহ হয়েছে '+bn(diarySeenCount())+'টা — মোট '+bn(DIARY_CATALOG.length)+'টা অজুহাত ও লাইন';
  }
  function openDiary(){ renderDiary(); var ov=document.getElementById('diaryOverlay'); if(ov) ov.classList.add('show'); }
  function closeDiary(){ var ov=document.getElementById('diaryOverlay'); if(ov) ov.classList.remove('show'); }
  function renderHearts(){
    var html="";
    for(var i=0;i<3;i++){ html += '<span class="'+(i<hearts?"":"lost")+'">'+HEART_SVG+'</span>'; }
    heartsEl.innerHTML = html;
    heartsEl.classList.toggle('low', hearts === 1); // v45 low-heart warning pulse
  }
  var _lastFineShown = 0;
  function renderHUD(){
    hudCaught.textContent = gameMode==='shift' ? (bn(caught) + ' / ' + bn(SHIFT_TARGET)) : bn(caught);
    hudFine.textContent = bn(fine); renderHearts();
    if(fine > _lastFineShown){ // v45 +500 pop on the fine total
      var fp = hudFine.parentElement;
      if(fp){ fp.classList.remove('fine-pop'); void fp.offsetWidth; fp.classList.add('fine-pop'); }
    }
    _lastFineShown = fine;
    hudStreak.innerHTML = streak >= 2
      ? ('<svg viewBox="0 0 24 24" fill="#e8590c" aria-hidden="true"><path d="M12 2c1 4-3 5.5-3 9a3 3 0 0 0 6 0c0-1.2-.5-2.2-1-3.2C16.2 9.6 18 12 18 15a6 6 0 0 1-12 0c0-5 4.5-7.5 6-13z"/></svg>ধারাবাহিক ×' + bn(streak))
      : '';
    hudStreak.classList.toggle('on', streak >= 2);
    // v45: next-place progress + rank mini
    var pf = document.getElementById('placeFill');
    if(pf){
      var cur = PLACES[placeIndex], nxt = PLACES[placeIndex+1];
      pf.style.width = nxt ? Math.min(100, Math.max(0,
        (caught - cur.need) / (nxt.need - cur.need) * 100)) + '%' : '100%';
    }
    var rm = document.getElementById('rankMini');
    if(rm){ try{ rm.textContent = 'পদবি: ' + rankForLifetime(loadLifetime()).t; }catch(e){} }
    renderShiftTimer();
  }
  function bnClock(sec){
    sec = Math.max(0, Math.ceil(sec));
    var m = Math.floor(sec/60), s = sec % 60;
    return bn(m) + ':' + (s < 10 ? '০' + bn(s) : bn(s));
  }
  function renderShiftTimer(){
    var t = document.getElementById('hudTimer'); if(!t) return;
    var show = gameMode==='shift';
    t.classList.toggle('show', show);
    if(!show) return;
    var whole = Math.max(0, Math.ceil(shiftTimeLeft));
    if(whole !== lastTimerShown){
      lastTimerShown = whole;
      var timeEl = document.getElementById('hudTime');
      if(timeEl) timeEl.textContent = bnClock(shiftTimeLeft);
    }
    t.classList.toggle('danger', shiftTimeLeft <= 15.5);
  }
  function updatePatrolMid(){
    patrolPlace.textContent = PLACES[placeIndex].name;
    if(placeIndex >= PLACES.length-1){
      patrolNext.textContent = "শেষ এলাকা — পুরো রাস্তা তোমার টহলে";
    } else {
      var left = PLACES[placeIndex+1].need - caught;
      patrolNext.textContent = "আরও " + bn(left) + "টা ধরলে " + PLACES[placeIndex+1].name;
    }
  }
  // v45 emissive lighting registry: signboards/lamps graded per place
  var _emissiveMats = [], _emissiveFactor = 1;
  function registerEmissive(m){ _emissiveMats.push({ mat:m, base:m.emissiveIntensity }); return m; }
  function applyPlace(announce){
    hudPlace.textContent = PLACES[placeIndex].name + " • ঢাকা";
    updatePatrolMid();
    drawSign(PLACES[placeIndex].name);
    // PLACE IDENTITY (v28): only this place's decoration group is visible,
    // and the sky tint changes with the place, so the world really changes
    // at 5 / 10 / 15 catches — not just the signboard.
    if(scene3){
      var grade = PLACES[placeIndex];
      if(grade.sky != null){ scene3.background.set(grade.sky); if(scene3.fog) scene3.fog.color.set(grade.sky);
        if(scene3.userData.skyDome) scene3.userData.skyDome.material.color.set(grade.sky).lerp(new THREE.Color(0xffffff), 0.72); }
      // v44: apply this place's colour grade (lights + exposure)
      var gSun = scene3.userData.sun, gHemi = scene3.userData.hemi;
      if(gSun && grade.sun != null){ gSun.color.set(grade.sun); gSun.intensity = grade.sunI; }
      if(gHemi && grade.hemiSky != null){ gHemi.color.set(grade.hemiSky); gHemi.groundColor.set(grade.hemiGround); gHemi.intensity = grade.hemiI; }
      if(renderer && grade.exposure != null) renderer.toneMappingExposure = grade.exposure;
      _emissiveFactor = grade.emissive != null ? grade.emissive : 1;
      _emissiveMats.forEach(function(e){ e.mat.emissiveIntensity = e.base * _emissiveFactor; });
      var pgs = scene3.userData.placeGroups;
      if(pgs){ for(var pi=0; pi<pgs.length; pi++){ if(pgs[pi]) pgs[pi].visible = (pi === placeIndex); } }
    }
    if(announce){
      placeBannerName.textContent = PLACES[placeIndex].name;
      placeBanner.classList.remove('show'); void placeBanner.offsetWidth; placeBanner.classList.add('show');
      try{ var pl = PLACE_LINES[PLACES[placeIndex].name]; if(pl) setTimeout(function(){ showDhakaMoment(pl); }, 2200); }catch(e){}
    }
  }
  function checkPlaceAdvance(){
    var advanced = false;
    while(placeIndex+1 < PLACES.length && caught >= PLACES[placeIndex+1].need){
      placeIndex++; advanced = true;
    }
    if(advanced){ applyPlace(true);
      if(sgPos) burst(sgPos.x, 2.2, sgPos.z, 42,
        [0x006a4e,0xf42a41,0xffc61a,0xffffff,0x175cd3], 2.6, 3.4, 1.2, 3.6); // v45 place confetti
      if(PLACES[placeIndex].name === 'বিজয় সরণি') playVoiceSlot('area_announcement'); else sfxJingle(); } else updatePatrolMid();
  }
  function showScreen(which){
    startScreen.classList.toggle('hidden', which!=='start');
    gameScreen.classList.toggle('hidden', which!=='game');
    overScreen.classList.toggle('hidden', which!=='over');
    hud.classList.toggle('show', which==='game');
    document.querySelector('.app').classList.toggle('wide', which==='game');
    if(which==='game') requestAnimationFrame(resizeGL);
  }

  // =====================================================================
  //  THREE.JS SCENE
  // =====================================================================
  var renderer=null, scene3=null, camera=null, signCtx=null, signTexture=null;
  var sergeant=null, sgParts=null, groundReady=false;
  var camX = 0, camZ = 4.6;
  var camSmooth = null; // smoothed third-person camera position (behind Mama)
  var camLook = null;   // smoothed camera aim point (kills per-step jitter)
  var camBoundZ = 11.6; // smoothed camera z bound — widens over the mor
  var pixScale = 1, emaFrame = 1/60, lastFrameAt = 0, pixCooldown = 0, lowFxOff = false; // adaptive render scale + v46 step-down
  var shadowTick = false; // v43: alternate-frame shadow updates on touch
  var lastNavM = -1;
  var IS_COARSE = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
    (('ontouchstart' in window) && Math.min(window.screen.width||9999, window.screen.height||9999) < 900);
  // v46 phone tier: tiny hard-surface detail (door lines, mirrors, hubcaps,
  // lamp visors, bike mirrors...) is tagged and hidden on touch phones.
  // Gameplay, helmets, signboards and silhouettes are untouched; desktop
  // keeps the full v45 look.
  function detail(m){ if(m){ m.userData.phoneDetail = true; if(IS_COARSE){ m.visible = false; m.castShadow = false; } } return m; }
  // v46: on phones only chunky parts cast shadows. A bike/Mama shadow is
  // read from wheels, body, torso and helmet; limbs and trim casting too
  // doubled the shadow-pass draw calls for no visible gain.
  function trimShadows(root){
    if(!IS_COARSE) return;
    var bb = new THREE.Box3(), sz = new THREE.Vector3();
    root.traverse(function(o){
      if(!o.isMesh || !o.castShadow) return;
      bb.setFromObject(o); bb.getSize(sz);
      if(Math.max(sz.x, sz.y, sz.z) < 0.40) o.castShadow = false;
    });
  }

  // v43 perf: materials and box geometries are SHARED from caches.
  // Before, every box() and every spawned bike created brand-new
  // materials/geometries (hundreds at world build, ~30 per bike spawn
  // every ~1.5s) — allocation + GPU upload hitches the player felt as
  // the game "stopping sometimes". Nothing mutates a mat() material
  // (lamps/rings that change use their own), so sharing is safe; the
  // bike fade-out already clones before making a material transparent.
  var _matCache = {}, _boxGeoCache = {}, _geoCache = {};
  function mat(color, rough, metal){
    var key = color + '|' + (rough==null?0.9:rough) + '|' + (metal==null?0:metal);
    var m = _matCache[key];
    if(!m){ m = new THREE.MeshStandardMaterial({ color:color, roughness:(rough==null?0.9:rough), metalness:(metal==null?0:metal) }); _matCache[key] = m; }
    return m;
  }
  function geo(key, make){
    var g = _geoCache[key];
    if(!g){ g = make(); _geoCache[key] = g; }
    return g;
  }
  function box(w,h,d,color,x,y,z,parent,rough){
    var gkey = w + '|' + h + '|' + d;
    var bg = _boxGeoCache[gkey];
    if(!bg){ bg = new THREE.BoxGeometry(w,h,d); _boxGeoCache[gkey] = bg; }
    var m = new THREE.Mesh(bg, mat(color, rough));
    m.position.set(x||0, y||0, z||0);
    // v43 perf: boxes do NOT cast shadows by default. Hundreds of small
    // props (dashes, cups, crates, awnings) were each re-drawn into the
    // shadow map every frame — a major cheap-phone stutter source.
    // Mama, bikes, buildings, trees, pillars and parked vehicles still
    // cast (enabled explicitly), which is where shadows actually read.
    m.castShadow = false; m.receiveShadow = true;
    (parent||scene3).add(m);
    return m;
  }
  // ----- v44 PROCEDURAL INSTANCING + PBR + EMISSIVE GLOW -----
  // Repeated static props (road markings, metro pillars, trees, street
  // lights, cones, flags, flowers, crates, crowd) are drawn as ONE
  // THREE.InstancedMesh per part instead of dozens of meshes. Instance
  // transforms are generated procedurally (seeded, so the street looks
  // the same every load, with small scale/rotation variation on trees).
  // Colliders are data-driven and untouched. Place-group instanced
  // meshes live inside their group, so show/hide still works.
  var _seed = 1234567;
  function srand(){ _seed = (_seed * 1103515245 + 12345) & 0x7fffffff; return _seed / 0x7fffffff; }
  function instanced(geoI, matI, list, parent, cast, receive){
    if(!list.length) return null;
    var im = new THREE.InstancedMesh(geoI, matI, list.length);
    var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(),
        v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
    var hasColor = false;
    for(var i=0;i<list.length;i++){
      var t = list[i];
      e.set(t.rx||0, t.ry||0, t.rz||0, t.order||'XYZ'); q.setFromEuler(e);
      v.set(t.x||0, t.y||0, t.z||0);
      sc.set(t.sx==null?1:t.sx, t.sy==null?1:t.sy, t.sz==null?1:t.sz);
      m4.compose(v, q, sc); im.setMatrixAt(i, m4);
      if(t.color != null){ im.setColorAt(i, col.setHex(t.color)); hasColor = true; }
    }
    im.instanceMatrix.needsUpdate = true;
    if(hasColor && im.instanceColor) im.instanceColor.needsUpdate = true;
    im.castShadow = !!cast; im.receiveShadow = receive !== false;
    if(im.computeBoundingSphere) im.computeBoundingSphere(); // cull as one set
    (parent||scene3).add(im);
    return im;
  }
  // ----- v46 DISTANCE CULLING -----
  // The street is 230 units long but Mama only ever sees a slice of it.
  // Every static mesh is registered once with its world position; a
  // quarter-second check hides the ones far from Mama (fog already
  // swallows them) and shows them again as he approaches, with
  // hysteresis so nothing flickers at the edge. Moving things (Mama,
  // bus, clouds, pots, bikes), instanced sets (already 1 draw call
  // each), long ground/road pieces and phone-hidden detail are skipped.
  // Colliders are data, not meshes, so collision is unchanged.
  var _cullList = [], _cullT = 0;
  function buildCullRegistry(){
    _cullList = [];
    if(!scene3) return;
    scene3.updateMatrixWorld(true);
    var wp = new THREE.Vector3(), bb = new THREE.Box3(), sz = new THREE.Vector3();
    scene3.traverse(function(o){
      if(!o.isMesh || o.isInstancedMesh) return;
      if(o.userData.phoneDetail || !o.visible) return;
      for(var a = o; a; a = a.parent){ if(a.userData && a.userData.noCull) return; }
      if(o.material && o.material.transparent && o.material.opacity === 0) return; // hit boxes
      bb.setFromObject(o); bb.getSize(sz);
      if(IS_COARSE && o.castShadow && Math.max(sz.x, sz.y, sz.z) < 0.55) o.castShadow = false; // v46
      if(Math.max(sz.x, sz.y, sz.z) > 34) return; // road, ground, sky, beams
      o.getWorldPosition(wp);
      _cullList.push({ o:o, x:wp.x, z:wp.z, r:Math.max(sz.x, sz.z) * 0.5 });
    });
    updateCull(true);
  }
  function updateCull(force){
    if(!sgPos || !_cullList.length) return;
    var R = IS_COARSE ? 60 : 82;
    for(var i=0;i<_cullList.length;i++){
      var c = _cullList[i];
      var dx = c.x - sgPos.x, dz = c.z - sgPos.z;
      var d = Math.sqrt(dx*dx + dz*dz) - c.r;
      if(c.o.visible){ if(d > R + 7) c.o.visible = false; }
      else if(d < R) c.o.visible = true;
    }
  }
  // Procedural PBR maps, generated on canvas at build time — no
  // downloaded textures, no licence questions, 256px and shared.
  // Each kind gets albedo + roughness + a normal map derived from the
  // same height noise, so light/shadow read as real surface detail.
  var _pbrCache = {};
  function pbrMaps(kind){
    if(_pbrCache[kind]) return _pbrCache[kind];
    var S = 256, seed = kind.length * 977 + 31;
    function rnd(){ seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    // v44 procedural noise: seeded tileable value-noise fBm (octaves of
    // smooth-interpolated random lattices) — asphalt grain, concrete
    // stains, wall variation and grass patches all come from this.
    // Seeded per kind, so the street looks identical on every load.
    var hgt = new Float32Array(S*S);
    [4,8,16,32,64].forEach(function(cells, oct){
      var amp = Math.pow(0.55, oct), lat = [];
      for(var li=0; li<cells*cells; li++) lat.push(rnd());
      for(var y=0;y<S;y++) for(var x=0;x<S;x++){
        var gx = x/S*cells, gy = y/S*cells;
        var x0 = Math.floor(gx), y0 = Math.floor(gy);
        var fx = gx-x0, fy = gy-y0;
        fx = fx*fx*(3-2*fx); fy = fy*fy*(3-2*fy);
        var x1 = (x0+1)%cells, y1 = (y0+1)%cells; x0 %= cells; y0 %= cells;
        var top = lat[y0*cells+x0]*(1-fx) + lat[y0*cells+x1]*fx;
        var bot = lat[y1*cells+x0]*(1-fx) + lat[y1*cells+x1]*fx;
        hgt[y*S+x] += (top*(1-fy) + bot*fy) * amp;
      }
    });
    var hMax = 0; for(var hi=0;hi<S*S;hi++) if(hgt[hi]>hMax) hMax = hgt[hi];
    for(var hj=0;hj<S*S;hj++) hgt[hj] /= (hMax || 1);
    function heightAt(x,y){
      var h = hgt[y*S+x];
      if(kind==='footpath'){ // paving slab grid grooves
        if(x % 64 < 3 || y % 64 < 3) h -= 0.55;
      } else if(kind==='canopy'){ // fabric stripes
        h += Math.sin(x / S * Math.PI * 8) * 0.22;
      } else if(kind==='asphalt'){
        if(rnd() < 0.012) h += 0.5; // aggregate stones
      }
      return h;
    }
    var alb = document.createElement('canvas'); alb.width = alb.height = S;
    var rgh = document.createElement('canvas'); rgh.width = rgh.height = S;
    var nrm = document.createElement('canvas'); nrm.width = nrm.height = S;
    var ga = alb.getContext('2d'), gr = rgh.getContext('2d'), gn = nrm.getContext('2d');
    var ia = ga.createImageData(S,S), ir = gr.createImageData(S,S), inn = gn.createImageData(S,S);
    var base = { asphalt:[43,47,51], concrete:[154,160,166], footpath:[185,179,164], wall:[255,255,255], canopy:[255,255,255], grass:[143,174,124] }[kind] || [200,200,200];
    var strength = kind==='asphalt' ? 2.4 : 1.6;
    for(var yy=0;yy<S;yy++) for(var xx=0;xx<S;xx++){
      var idx = (yy*S+xx)*4, h = heightAt(xx,yy);
      var tone = 0.82 + h * 0.36;
      ia.data[idx] = Math.min(255, base[0]*tone); ia.data[idx+1] = Math.min(255, base[1]*tone);
      ia.data[idx+2] = Math.min(255, base[2]*tone); ia.data[idx+3] = 255;
      var rv = kind==='asphalt' ? 225 - h*40 : 205 - h*55;
      ir.data[idx] = ir.data[idx+1] = ir.data[idx+2] = rv; ir.data[idx+3] = 255;
      var dx = (heightAt((xx+1)%S,yy) - heightAt((xx+S-1)%S,yy)) * strength;
      var dy = (heightAt(xx,(yy+1)%S) - heightAt(xx,(yy+S-1)%S)) * strength;
      var inv = 1 / Math.sqrt(dx*dx + dy*dy + 1);
      inn.data[idx] = (-dx*inv*0.5+0.5)*255; inn.data[idx+1] = (-dy*inv*0.5+0.5)*255;
      inn.data[idx+2] = (inv*0.5+0.5)*255; inn.data[idx+3] = 255;
    }
    ga.putImageData(ia,0,0); gr.putImageData(ir,0,0); gn.putImageData(inn,0,0);
    function tex(cv, srgb){
      var t = new THREE.CanvasTexture(cv);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      if(srgb && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    }
    var maps = { map:tex(alb,true), roughnessMap:tex(rgh,false), normalMap:tex(nrm,false) };
    _pbrCache[kind] = maps;
    return maps;
  }
  var _pbrMatCache = {};
  function pbrMat(kind, rough, rx, ry, tint){
    var key = kind+'|'+rough+'|'+rx+'|'+ry+'|'+(tint||0);
    if(_pbrMatCache[key]) return _pbrMatCache[key];
    var maps = pbrMaps(kind);
    function repTex(t){ var c = t.clone(); c.repeat.set(rx||1, ry||1); c.needsUpdate = true; return c; }
    var m = new THREE.MeshStandardMaterial({
      map: repTex(maps.map), roughnessMap: repTex(maps.roughnessMap),
      normalMap: repTex(maps.normalMap), normalScale: new THREE.Vector2(0.7,0.7),
      roughness: rough==null?0.95:rough, metalness: 0,
      // v45 fake SSS on cloth canopies: light bleeding through fabric
      emissive: kind==='canopy' && tint!=null ? tint : 0x000000,
      emissiveIntensity: kind==='canopy' ? 0.14 : 0,
      color: tint==null?0xffffff:tint });
    _pbrMatCache[key] = m;
    return m;
  }
  // Fake emissive bloom: additive radial-gradient glow sprites. True
  // UnrealBloomPass post-processing would cost several full-screen
  // passes on cheap phones; a halo sprite reads as bloom in daylight
  // at near-zero cost. Kept subtle so Bangla boards stay crisp.
  var _glowTex = null;
  function glowSprite(color, scale, opacity){
    if(!_glowTex){
      var cv = document.createElement('canvas'); cv.width = cv.height = 128;
      var g = cv.getContext('2d');
      var grad = g.createRadialGradient(64,64,2,64,64,64);
      grad.addColorStop(0,'rgba(255,255,255,1)');
      grad.addColorStop(0.35,'rgba(255,255,255,0.45)');
      grad.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle = grad; g.fillRect(0,0,128,128);
      _glowTex = new THREE.CanvasTexture(cv);
    }
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map:_glowTex, color:color, transparent:true, opacity:opacity==null?0.4:opacity,
      blending:THREE.AdditiveBlending, depthWrite:false }));
    sp.scale.set(scale, scale, 1);
    return sp;
  }


  // ----- v45 AMBIENT OCCLUSION (baked / fake, phone-cheap) -----
  // No SSAO full-screen pass: bundled three has no EffectComposer and a
  // post pass would hurt cheap phones. Instead: soft radial contact-
  // shadow discs under every solid prop (instanced from the collider
  // data, so they match collision exactly), under Mama/bikes/bus, plus
  // gradient AO strips at building bases and footpath curbs. Grounding,
  // not dirt: daylight stays bright, opacity kept low.
  var _aoMat = null, _aoStripMat = null;
  function aoMaterial(){
    if(_aoMat) return _aoMat;
    var cv = document.createElement('canvas'); cv.width = cv.height = 128;
    var g = cv.getContext('2d');
    var grad = g.createRadialGradient(64,64,4,64,64,64);
    grad.addColorStop(0,'rgba(12,16,12,0.90)');
    grad.addColorStop(0.55,'rgba(12,16,12,0.42)');
    grad.addColorStop(1,'rgba(12,16,12,0)');
    g.fillStyle = grad; g.fillRect(0,0,128,128);
    _aoMat = new THREE.MeshBasicMaterial({ map:new THREE.CanvasTexture(cv),
      transparent:true, opacity:0.36, depthWrite:false });
    return _aoMat;
  }
  function aoStripMaterial(){
    if(_aoStripMat) return _aoStripMat;
    var cv = document.createElement('canvas'); cv.width = 16; cv.height = 128;
    var g = cv.getContext('2d');
    var grad = g.createLinearGradient(0,0,0,128);
    grad.addColorStop(0,'rgba(12,16,12,0)');
    grad.addColorStop(1,'rgba(12,16,12,0.85)');
    g.fillStyle = grad; g.fillRect(0,0,16,128);
    var tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    _aoStripMat = new THREE.MeshBasicMaterial({ map:tex,
      transparent:true, opacity:0.34, depthWrite:false });
    return _aoStripMat;
  }
  // one soft disc in a moving group (Mama / bike / bus)
  function contactDisc(parent, x, sx, sz){
    var m = new THREE.Mesh(geo('aoDisc', function(){ return new THREE.PlaneGeometry(1,1); }), aoMaterial());
    m.rotation.x = -Math.PI/2; m.position.set(x||0, 0.14, 0);
    m.scale.set(sx, sz, 1); m.renderOrder = 1; m.castShadow = false; m.receiveShadow = false;
    parent.add(m); return m;
  }
  // ground height the disc must sit on: road top 0.06, footpath top 0.12
  function aoGroundY(x, z){
    if(Math.abs(z) <= 6.2) return 0.09;
    if(Math.abs(x - MOR_X) < 5.6 || Math.abs(x - MOR2_X) < 5.6) return 0.09; // cross streets
    return 0.135;
  }
  // instanced discs for a whole collider list (static props / one place)
  function aoDiscsFor(list, parent){
    var spots = list.map(function(c){
      if(c.kind === 'c') return { x:c.x, y:aoGroundY(c.x,c.z), z:c.z,
        sx:(c.r+0.62)*2, sz:(c.r+0.62)*2, rx:-Math.PI/2 };
      return { x:c.x, y:aoGroundY(c.x,c.z), z:c.z,
        sx:(c.hw+0.62)*2, sz:(c.hd+0.62)*2, rx:-Math.PI/2,
        ry:Math.atan2(c.sin, c.cos), order:'YXZ' };
    });
    var im = instanced(geo('aoDisc', function(){ return new THREE.PlaneGeometry(1,1); }),
      aoMaterial(), spots, parent, false, false);
    if(im) im.renderOrder = 1;
    return im;
  }
  // long gradient strip (building base / curb), dark edge toward +z local
  function aoStrip(parent, len, wid, x, y, z, flip){
    var m = new THREE.Mesh(new THREE.PlaneGeometry(len, wid), aoStripMaterial());
    m.rotation.x = -Math.PI/2; if(flip) m.rotation.z = Math.PI;
    m.position.set(x, y, z); m.renderOrder = 1;
    m.castShadow = false; m.receiveShadow = false;
    parent.add(m); return m;
  }


  // ----- v45 PROCEDURAL HDRI SKY -----
  // No downloaded HDRI (licence + size): a 512x256 equirect canvas —
  // vertical sky gradient, sun glow disc, noise clouds — used as a sky
  // dome AND, via PMREM, as scene.environment so PBR surfaces pick up
  // real sky reflections. Per-place grade tints the dome material.
  function makeSkyTexture(){
    var W = 512, H = 256;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    var grad = g.createLinearGradient(0,0,0,H);
    grad.addColorStop(0,'#3f96d8'); grad.addColorStop(0.42,'#7fc2ec');
    grad.addColorStop(0.55,'#c4e6f4'); grad.addColorStop(0.62,'#f0e4c4');
    grad.addColorStop(1,'#8a9478');
    g.fillStyle = grad; g.fillRect(0,0,W,H);
    // sun glow (azimuth matched roughly to the directional sun)
    var sunX = W*0.68, sunY = H*0.30;
    var sg = g.createRadialGradient(sunX,sunY,2,sunX,sunY,90);
    sg.addColorStop(0,'rgba(255,252,230,1)');
    sg.addColorStop(0.12,'rgba(255,244,200,0.85)');
    sg.addColorStop(0.45,'rgba(255,240,190,0.28)');
    sg.addColorStop(1,'rgba(255,240,190,0)');
    g.fillStyle = sg; g.fillRect(0,0,W,H);
    // seeded noise clouds: soft white puffs in the upper half
    var seed = 987654;
    function rnd(){ seed = (seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; }
    for(var ci=0; ci<46; ci++){
      var cx = rnd()*W, cy = H*0.10 + rnd()*H*0.34, cr = 14 + rnd()*42;
      var cg = g.createRadialGradient(cx,cy,1,cx,cy,cr);
      var a = 0.10 + rnd()*0.22;
      cg.addColorStop(0,'rgba(255,255,255,'+a.toFixed(2)+')');
      cg.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle = cg;
      g.beginPath(); g.ellipse(cx,cy,cr*1.7,cr*0.55,0,0,Math.PI*2); g.fill();
      if(cx < cr*2){ g.beginPath(); g.ellipse(cx+W,cy,cr*1.7,cr*0.55,0,0,Math.PI*2); g.fill(); }
      if(cx > W-cr*2){ g.beginPath(); g.ellipse(cx-W,cy,cr*1.7,cr*0.55,0,0,Math.PI*2); g.fill(); }
    }
    var tex = new THREE.CanvasTexture(cv);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    if(THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  function addSkyDome(){
    var tex = makeSkyTexture();
    var dome = new THREE.Mesh(new THREE.SphereGeometry(235, 24, 14),
      new THREE.MeshBasicMaterial({ map:tex, side:THREE.BackSide, fog:false, depthWrite:false }));
    dome.renderOrder = -10;
    scene3.add(dome);
    scene3.userData.skyDome = dome;
    try{
      var pmrem = new THREE.PMREMGenerator(renderer);
      var envRT = pmrem.fromEquirectangular(tex);
      scene3.environment = envRT.texture;
      if('environmentIntensity' in scene3) scene3.environmentIntensity = 0.22;
      pmrem.dispose();
    }catch(e){ /* hemisphere/dir balance already matches the sky */ }
  }

  // ----- v45 PARTICLES (pooled THREE.Points, capped, no alloc/frame) --
  // Ambient dust motes in sunlight, golden catch burst, red wrong puff,
  // bike exhaust wisps, place-change confetti, speed streaks (motion
  // blur fake). One Points draw call, MAXP hard cap.
  var MAXP = IS_COARSE ? 220 : 420, pGeo = null, pPos = null, pCol = null, pVel = null, // v46 phone particle cap
      pLife = null, pMaxLife = null, pGrav = null, pCursor = 0, pPoints = null,
      pExhaustT = 0, pStreakT = 0;
  function initParticles(){
    pPos = new Float32Array(MAXP*3); pCol = new Float32Array(MAXP*3);
    pVel = new Float32Array(MAXP*3); pLife = new Float32Array(MAXP);
    pMaxLife = new Float32Array(MAXP); pGrav = new Float32Array(MAXP);
    for(var i=0;i<MAXP;i++){ pPos[i*3+1] = -50; }
    pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos,3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol,3));
    var cv = document.createElement('canvas'); cv.width = cv.height = 64;
    var g = cv.getContext('2d');
    var grad = g.createRadialGradient(32,32,2,32,32,32);
    grad.addColorStop(0,'rgba(255,255,255,1)');
    grad.addColorStop(0.5,'rgba(255,255,255,0.5)');
    grad.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fillRect(0,0,64,64);
    var matP = new THREE.PointsMaterial({ size:0.16, map:new THREE.CanvasTexture(cv),
      vertexColors:true, transparent:true, opacity:0.85, depthWrite:false,
      sizeAttenuation:true });
    pPoints = new THREE.Points(pGeo, matP);
    pPoints.frustumCulled = false; pPoints.renderOrder = 6;
    scene3.add(pPoints);
  }
  var _pColor = null;
  function spawnParticle(x,y,z,vx,vy,vz,life,grav,hex){
    if(!pPoints) return;
    if(!_pColor) _pColor = new THREE.Color();
    var i = pCursor; pCursor = (pCursor+1) % MAXP;
    pPos[i*3]=x; pPos[i*3+1]=y; pPos[i*3+2]=z;
    pVel[i*3]=vx; pVel[i*3+1]=vy; pVel[i*3+2]=vz;
    pLife[i]=life; pMaxLife[i]=life; pGrav[i]=grav;
    _pColor.setHex(hex);
    pCol[i*3]=_pColor.r; pCol[i*3+1]=_pColor.g; pCol[i*3+2]=_pColor.b;
  }
  function burst(x,y,z,n,hexes,speed,up,life,grav){
    for(var k=0;k<n;k++){
      var a = Math.random()*Math.PI*2, r = Math.random()*speed;
      spawnParticle(x,y,z, Math.cos(a)*r, up*(0.4+Math.random()), Math.sin(a)*r,
        life*(0.6+Math.random()*0.7), grav, hexes[k % hexes.length]);
    }
  }
  function updateParticles(dt){
    if(!pPoints || dt <= 0) return;
    // ambient dust motes drifting in the sunlight around Mama
    if(sgPos && Math.random() < 0.5){
      spawnParticle(sgPos.x + (Math.random()-0.5)*22, 0.4+Math.random()*3.2,
        sgPos.z + (Math.random()-0.5)*18,
        0.25+Math.random()*0.3, 0.05, (Math.random()-0.5)*0.2,
        3.5+Math.random()*2.5, -0.01, 0xfff3c4);
    }
    // exhaust wisps behind moving bikes near Mama
    pExhaustT -= dt;
    if(pExhaustT <= 0){
      pExhaustT = 0.14;
      for(var bi=0; bi<bikes.length; bi++){
        var b = bikes[bi];
        if(b.stopped || b.fadeOut) continue;
        var bp = b.group.position;
        if(sgPos && Math.abs(bp.x-sgPos.x) > 26) continue;
        var back = b.axis==='ns' ? {x:0,z:-Math.sign(b.curSpeed||1)} : {x:-Math.sign(b.curSpeed||1),z:0};
        spawnParticle(bp.x + back.x*1.1, 0.35, bp.z + back.z*1.1,
          back.x*0.7, 0.55, back.z*0.7, 0.9, -0.25, 0xb9c0c4);
      }
    }
    // speed streaks: motion-blur fake when Mama runs fast
    pStreakT -= dt;
    if(sgPos && Math.abs(sgSpeed) > 8 && pStreakT <= 0){
      pStreakT = 0.05;
      var fx2 = Math.sin(sgAngle), fz2 = Math.cos(sgAngle);
      var side = Math.random() < 0.5 ? -1 : 1;
      spawnParticle(sgPos.x - fz2*side*1.6 + fx2*2.5, 0.7+Math.random()*1.3,
        sgPos.z + fx2*side*1.6 + fz2*2.5,
        -fx2*7, 0, -fz2*7, 0.32, 0, 0xffffff);
    }
    for(var i=0;i<MAXP;i++){
      if(pLife[i] <= 0) continue;
      pLife[i] -= dt;
      if(pLife[i] <= 0){ pPos[i*3+1] = -50; continue; }
      pVel[i*3+1] -= pGrav[i]*dt;
      var drag = 1 - 0.6*dt;
      pVel[i*3] *= drag; pVel[i*3+2] *= drag;
      pPos[i*3] += pVel[i*3]*dt;
      pPos[i*3+1] += pVel[i*3+1]*dt;
      pPos[i*3+2] += pVel[i*3+2]*dt;
      if(pPos[i*3+1] < 0.08) pPos[i*3+1] = 0.08;
    }
    pGeo.attributes.position.needsUpdate = true;
    pGeo.attributes.color.needsUpdate = true;
  }

  // ----- v45 VOLUMETRIC LIGHT (fake god-ray shafts) -----
  // Real volumetric pass is too heavy / no composer. A few additive
  // gradient planes aligned with the sun direction through the metro
  // pillars and trees, very low opacity, fade by camera yaw.
  function addLightShafts(){
    if(IS_COARSE){ scene3.userData.shafts = []; scene3.userData.shaftMat = null; return; } // v46: additive overdraw off on phones
    var shafts = [];
    var sunDir = new THREE.Vector3(18,30,12).normalize();
    var q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), sunDir);
    var shaftMat = new THREE.MeshBasicMaterial({ map:aoStripMaterial().map,
      transparent:true, opacity:0.05, depthWrite:false, side:THREE.DoubleSide,
      blending:THREE.AdditiveBlending, color:0xfff0bc, fog:false });
    var spots = [];
    for(var mx=-64; mx<=64; mx+=16) spots.push([mx+3, -13.6]);
    [[-30,9.2],[6,9.2],[42,9.2],[-52,-9.2],[22,-9.2]].forEach(function(sp){ spots.push(sp); });
    var shaftIM = instanced(new THREE.PlaneGeometry(3.4, 17), shaftMat,
      spots.map(function(sp){ return { x:sp[0], y:5.2, z:sp[1],
        rx:0.64, ry:0.98, order:'YXZ' }; }), scene3, false, false);
    if(shaftIM){ shaftIM.renderOrder = 5; shafts.push(shaftIM); (scene3.userData.lowFx = scene3.userData.lowFx || []).push(shaftIM); }
    scene3.userData.shafts = shafts;
    scene3.userData.shaftMat = shaftMat;
  }


  // ----- v45 NOISE DISPLACEMENT + PROCEDURAL MODELING + FOLIAGE + WATER --
  // Vertex displacement precomputed at build (never per-frame): hash of
  // the rounded vertex position, so duplicated vertices move together
  // and the mesh stays watertight. Collision data untouched.
  function displaceGeo(geoD, amt, seed){
    var pos = geoD.attributes.position;
    for(var i=0;i<pos.count;i++){
      var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      var h = Math.sin(x*12.9898 + y*78.233 + z*37.719 + seed) * 43758.5453;
      var n = (h - Math.floor(h)) * 2 - 1;
      var len = Math.sqrt(x*x+y*y+z*z) || 1;
      var d = 1 + n * amt;
      pos.setXYZ(i, x*d, y*d, z*d);
    }
    geoD.computeVertexNormals();
    return geoD;
  }
  var windUniform = { value: 0 };
  function windSway(material, strength){
    material.onBeforeCompile = function(sh){
      sh.uniforms.uWindTime = windUniform;
      sh.vertexShader = 'uniform float uWindTime;\n' + sh.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\n' +
        'float wPh = instanceMatrix[3][0] * 0.7 + instanceMatrix[3][2] * 1.1;\n' +
        '#else\nfloat wPh = 0.0;\n#endif\n' +
        'transformed.x += sin(uWindTime * 1.8 + wPh) * ' + strength.toFixed(3) + ' * max(transformed.y, 0.0);');
    };
    return material;
  }
  function addFoliageAndWater(){
    // instanced grass tufts along footpath edges + building bases
    var tufts = [], bushes = [], rocks = [];
    var seed = 424242;
    function rnd(){ seed = (seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; }
    for(var x=-108; x<=108; x+=2.4){
      [-11.9, 11.9].forEach(function(z){
        if(rnd() < 0.25) return;
        if(Math.abs(x-MOR_X) < 7 || Math.abs(x-MOR2_X) < 7) return;
        tufts.push({ x:x+(rnd()-0.5)*1.6, y:0.16, z:z+(rnd()-0.5)*0.5,
          ry:rnd()*Math.PI, sx:0.7+rnd()*0.6, sy:0.55+rnd()*0.7, sz:0.7+rnd()*0.6,
          color:[0x4a8a3f,0x5da34a,0x3e7d3a,0x6fae4e][Math.floor(rnd()*4)] });
      });
      if(rnd() < 0.30){
        var bz = rnd() < 0.5 ? -11.7 : 11.7;
        if(Math.abs(x-MOR_X) > 8 && Math.abs(x-MOR2_X) > 8)
          bushes.push({ x:x, y:0.42, z:bz, ry:rnd()*Math.PI*2,
            sx:0.8+rnd()*0.8, sy:0.6+rnd()*0.5, sz:0.8+rnd()*0.8,
            color:[0x35703a,0x3e7d3a,0x2f6334][Math.floor(rnd()*3)] });
      }
      if(rnd() < 0.22){
        rocks.push({ x:x+(rnd()-0.5)*2, y:0.10, z:(rnd()<0.5?-6.2:6.2)+(rnd()-0.5)*0.4,
          ry:rnd()*Math.PI*2, sx:0.5+rnd(), sy:0.4+rnd()*0.6, sz:0.5+rnd(),
          color:[0x8a9199,0x7a7f85,0x9aa0a6][Math.floor(rnd()*3)] });
      }
    }
    var tuftMat = windSway(new THREE.MeshStandardMaterial({
      color:0xffffff, roughness:1, emissive:0x2e6b24, emissiveIntensity:0.15 }), 0.10);
    instanced(new THREE.ConeGeometry(0.16, 0.42, 6), tuftMat, tufts, scene3, false);
    var bushMat = windSway(new THREE.MeshStandardMaterial({
      color:0xffffff, roughness:1, emissive:0x2e6b24, emissiveIntensity:0.18 }), 0.03);
    instanced(displaceGeo(new THREE.IcosahedronGeometry(0.55, 1), 0.22, 7),
      bushMat, bushes, scene3, true);
    instanced(displaceGeo(new THREE.DodecahedronGeometry(0.16, 0), 0.35, 13),
      new THREE.MeshStandardMaterial({ color:0xffffff, roughness:0.95 }), rocks, scene3, false);
    // ----- water puddles: sky-reflecting, animated ripple normal -----
    var wcv = document.createElement('canvas'); wcv.width = wcv.height = 128;
    var wg = wcv.getContext('2d');
    wg.fillStyle = 'rgb(128,128,255)'; wg.fillRect(0,0,128,128);
    for(var ri=0; ri<26; ri++){
      var rx2 = rnd()*128, ry2 = rnd()*128, rr2 = 6+rnd()*20;
      var rg = wg.createRadialGradient(rx2,ry2,1,rx2,ry2,rr2);
      rg.addColorStop(0,'rgba(150,170,255,0.55)');
      rg.addColorStop(0.7,'rgba(110,110,255,0.25)');
      rg.addColorStop(1,'rgba(128,128,255,0)');
      wg.fillStyle = rg; wg.beginPath(); wg.arc(rx2,ry2,rr2,0,Math.PI*2); wg.fill();
    }
    var wTex = new THREE.CanvasTexture(wcv);
    wTex.wrapS = wTex.wrapT = THREE.RepeatWrapping;
    var puddleMat = new THREE.MeshStandardMaterial({
      color:0xbfe2f2, roughness:0.04, metalness:0.05, transparent:true, opacity:0.78,
      normalMap:wTex, normalScale:new THREE.Vector2(0.35,0.35),
      envMapIntensity:1.8, polygonOffset:true, polygonOffsetFactor:-2 });
    scene3.userData.puddleMat = puddleMat;
    var puddleIM = instanced(new THREE.CircleGeometry(1, 22), puddleMat,
      [[-18,4.9,1.5,0.75],[9,-4.9,1.9,0.85],[34,4.8,1.3,0.65],[-46,-4.8,1.7,0.8],
       [58,4.9,1.4,0.7],[-74,4.8,1.8,0.8],[84,-4.9,1.5,0.72],[-96,-4.8,1.3,0.62],
       [20,8.9,1.1,0.6],[-34,-8.9,1.2,0.62]].map(function(pd){
        return { x:pd[0], y:Math.abs(pd[1]) > 6 ? 0.145 : 0.092, z:pd[1],
          sx:pd[2], sy:pd[3], rx:-Math.PI/2 };
      }), scene3, false, true);
    if(puddleIM){ puddleIM.renderOrder = 2; (scene3.userData.lowFx = scene3.userData.lowFx || []).push(puddleIM); }
  }


  // ----- v45 DYNAMIC LIGHT flash + FRACTURE (fake, pooled) -----
  function flashAt(x, z, color, power){
    if(!scene3 || !scene3.userData.flashLight) return;
    var fl = scene3.userData.flashLight;
    fl.position.set(x, 2.4, z); fl.color.setHex(color); fl.intensity = power;
  }
  // Breakable clay pots: incidental only, no score. Hard bump splits a
  // pot into pooled tetra chunks (gravity/bounce/spin), collider off
  // while broken, pot respawns after a few seconds.
  var breakables = [], chunkPool = [];
  function addBreakablePots(){
    var potGeo = new THREE.CylinderGeometry(0.30, 0.20, 0.52, 10);
    var rimGeo = new THREE.CylinderGeometry(0.34, 0.32, 0.10, 10);
    [[-7.5,8.9],[7.5,-8.9],[14,8.9],[-15,-8.9],[40,8.9],[-44,-8.9]].forEach(function(pp, idx){
      var pot = new THREE.Group();
      var body = new THREE.Mesh(potGeo, mat(0xb5533c, 0.85)); body.position.y = 0.26; pot.add(body);
      var rim = new THREE.Mesh(rimGeo, mat(0xa34a34, 0.85)); rim.position.y = 0.55; pot.add(rim);
      var plant = new THREE.Mesh(displaceGeo(new THREE.IcosahedronGeometry(0.30, 1), 0.25, idx+21),
        mat(0x3e7d3a, 1)); plant.position.y = 0.82; pot.add(plant);
      pot.traverse(function(o){ if(o.isMesh) o.castShadow = true; });
      pot.userData.noCull = true; // break/respawn toggles visibility itself
      pot.position.set(pp[0], 0.12, pp[1]);
      scene3.add(pot);
      addCircleCollider(pp[0], pp[1], 0.42);
      breakables.push({ group:pot, x:pp[0], z:pp[1], broken:false, respawnT:0,
        collider:colliders[colliders.length-1] });
    });
    var chunkGeo = new THREE.TetrahedronGeometry(0.13);
    for(var ci=0; ci<48; ci++){
      var ch = new THREE.Mesh(chunkGeo, mat(ci % 3 === 0 ? 0x3e7d3a : 0xb5533c, 0.9));
      ch.visible = false; ch.userData.noCull = true; scene3.add(ch);
      chunkPool.push({ mesh:ch, vx:0, vy:0, vz:0, rx:0, rz:0, life:0 });
    }
  }
  function breakPot(bp){
    bp.broken = true; bp.respawnT = 9;
    bp.group.visible = false;
    if(bp.collider) bp.collider.off = true;
    var spawned = 0;
    for(var i=0;i<chunkPool.length && spawned<9;i++){
      var c = chunkPool[i];
      if(c.life > 0) continue;
      spawned++;
      c.life = 1.5 + Math.random()*0.7;
      c.mesh.visible = true;
      c.mesh.position.set(bp.x + (Math.random()-0.5)*0.3, 0.45, bp.z + (Math.random()-0.5)*0.3);
      c.mesh.scale.setScalar(0.8 + Math.random()*0.9);
      var a = Math.random()*Math.PI*2, sp = 1 + Math.random()*2.2;
      c.vx = Math.cos(a)*sp; c.vz = Math.sin(a)*sp; c.vy = 2.2 + Math.random()*2;
      c.rx = (Math.random()-0.5)*9; c.rz = (Math.random()-0.5)*9;
    }
    burst(bp.x, 0.6, bp.z, 10, [0xb5533c,0xd98a6a,0x3e7d3a], 1.2, 1.6, 0.7, 3.0);
  }
  function updateFracture(dt){
    for(var i=0;i<breakables.length;i++){
      var bp = breakables[i];
      if(bp.broken){
        bp.respawnT -= dt;
        if(bp.respawnT <= 0){
          bp.broken = false; bp.group.visible = true;
          if(bp.collider) bp.collider.off = false;
        }
      } else if(sgPos && Math.abs(sgSpeed) > 5.5){
        var dx = sgPos.x - bp.x, dz = sgPos.z - bp.z;
        if(dx*dx + dz*dz < 0.62) breakPot(bp);
      }
    }
    for(var j=0;j<chunkPool.length;j++){
      var c = chunkPool[j];
      if(c.life <= 0) continue;
      c.life -= dt;
      if(c.life <= 0){ c.mesh.visible = false; continue; }
      c.vy -= 9.8*dt;
      c.mesh.position.x += c.vx*dt;
      c.mesh.position.y += c.vy*dt;
      c.mesh.position.z += c.vz*dt;
      if(c.mesh.position.y < 0.16){ c.mesh.position.y = 0.16; c.vy *= -0.42; c.vx *= 0.7; c.vz *= 0.7; }
      c.mesh.rotation.x += c.rx*dt;
      c.mesh.rotation.z += c.rz*dt;
      if(c.life < 0.35) c.mesh.scale.multiplyScalar(Math.max(0, 1 - dt*3));
    }
  }

  function buildingTexture(base, lit){
    var c = document.createElement('canvas'); c.width = 128; c.height = 256;
    var g = c.getContext('2d');
    g.fillStyle = base; g.fillRect(0,0,128,256);
    for(var y=0; y<7; y++){
      for(var x=0; x<4; x++){
        var on = Math.random() < 0.45;
        g.fillStyle = on ? lit : 'rgba(20,26,32,0.55)';
        g.fillRect(12 + x*29, 16 + y*33, 18, 22);
      }
    }
    var t = new THREE.CanvasTexture(c);
    if(THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  function drawSign(placeName){
    if(!signCtx) return;
    var g = signCtx;
    g.fillStyle = '#0b5c42'; g.fillRect(0,0,512,128);
    g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.strokeRect(8,8,496,112);
    g.fillStyle = '#ffffff';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 52px "Hind Siliguri", sans-serif';
    g.fillText(placeName, 256, 50);
    g.font = '600 30px "Hind Siliguri", sans-serif';
    g.fillStyle = '#ffd93b';
    g.fillText('হেলমেট চেক পোস্ট', 256, 98);
    if(signTexture) signTexture.needsUpdate = true;
  }


  // ----- v45 INVERSE KINEMATICS: analytic 2-bone solver -----
  // Root segment points along -Y (length L1), mid joint group sits at
  // (0,-L1,0) in root space, second segment along -Y (length L2).
  // solveIK orients both so the end effector reaches target (in the
  // root's PARENT space), elbow/knee bending toward poleDir. Clamped
  // reach = no hyperextension, pole = no flipping. Cost: a few vector
  // ops per limb per frame.
  var _ikT = null, _ikDir = null, _ikPole = null, _ikElbow = null, _ikQ = null, _ikDown = null;
  function solveIK(root, mid, L1, L2, tx, ty, tz, poleX, poleY, poleZ){
    if(!_ikT){ _ikT = new THREE.Vector3(); _ikDir = new THREE.Vector3();
      _ikPole = new THREE.Vector3(); _ikElbow = new THREE.Vector3();
      _ikQ = new THREE.Quaternion(); _ikDown = new THREE.Vector3(0,-1,0); }
    _ikT.set(tx - root.position.x, ty - root.position.y, tz - root.position.z);
    var d = _ikT.length();
    var maxD = L1 + L2 - 0.001, minD = Math.abs(L1 - L2) + 0.02;
    if(d > maxD){ _ikT.multiplyScalar(maxD / d); d = maxD; }
    if(d < minD){ _ikT.multiplyScalar(minD / (d || 0.001)); d = minD; }
    _ikDir.copy(_ikT).normalize();
    var a = (L1*L1 - L2*L2 + d*d) / (2*d);
    var h = Math.sqrt(Math.max(0, L1*L1 - a*a));
    _ikPole.set(poleX, poleY, poleZ);
    _ikPole.addScaledVector(_ikDir, -_ikPole.dot(_ikDir));
    if(_ikPole.lengthSq() < 0.0001) _ikPole.set(0,0,1);
    _ikPole.normalize();
    _ikElbow.copy(_ikDir).multiplyScalar(a).addScaledVector(_ikPole, h);
    root.quaternion.setFromUnitVectors(_ikDown, _ikElbow.clone().normalize());
    _ikDir.copy(_ikT).sub(_ikElbow).normalize();
    _ikQ.setFromUnitVectors(_ikDown, _ikDir);
    mid.quaternion.copy(root.quaternion).invert().multiply(_ikQ);
  }
  // build a 2-segment limb: returns {root, mid}
  function limb(parent, x, y, z, w1, L1, w2, L2, material){
    var root = new THREE.Group(); root.position.set(x, y, z); parent.add(root);
    var upper = new THREE.Mesh(new THREE.BoxGeometry(w1, L1, w1), material);
    upper.position.y = -L1/2; root.add(upper);
    var mid = new THREE.Group(); mid.position.y = -L1; root.add(mid);
    var lower = new THREE.Mesh(new THREE.BoxGeometry(w2, L2, w2), material);
    lower.position.y = -L2/2; mid.add(lower);
    return { root:root, mid:mid };
  }

  function buildSergeant(){
    // v45 fake SSS on skin: warm back-light tint (shared material)
    var _skinM = mat(0xb07a45, 0.6); _skinM.emissive.setHex(0x4a2110); _skinM.emissiveIntensity = 0.35;
    var g = new THREE.Group();
    var navy = 0x1e3a5f, navyDark = 0x162c4a, skin = 0xb07a45, hiVis = 0xc6e11a;
    // v45 IK legs: thigh + shin with knee joint, shoes on the shin end
    var legLi = limb(g, -0.13, 0.58, 0, 0.18, 0.30, 0.15, 0.28, mat(navyDark));
    var legRi = limb(g,  0.13, 0.58, 0, 0.18, 0.30, 0.15, 0.28, mat(navyDark));
    var legL = legLi.root, legR = legRi.root;
    box(0.2, 0.09, 0.32, 0x111111, 0, -0.30, 0.05, legLi.mid);
    box(0.2, 0.09, 0.32, 0x111111, 0, -0.30, 0.05, legRi.mid);
    // torso: uniform shirt
    box(0.64, 0.74, 0.38, navy, 0, 0.95, 0, g, 0.7);
    // hi-vis vest panels (front + reflective silver stripes) — reads instantly as traffic police
    box(0.66, 0.42, 0.40, hiVis, 0, 1.02, 0, g, 0.55);
    box(0.67, 0.07, 0.41, 0xe8e8e8, 0, 1.10, 0, g, 0.35);
    box(0.67, 0.07, 0.41, 0xe8e8e8, 0, 0.92, 0, g, 0.35);
    box(0.10, 0.74, 0.395, 0xf2f2f2, 0, 0.95, 0, g, 0.6);           // placket
    box(0.66, 0.09, 0.40, 0x111111, 0, 0.60, 0, g, 0.6);           // belt
    box(0.12, 0.07, 0.42, 0xffc61a, 0, 0.60, 0, g, 0.35);           // buckle
    // chest badge + name plate + shoulder epaulettes
    var badge = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 12), mat(0xffc61a, 0.3, 0.8));
    badge.rotation.x = Math.PI/2; badge.position.set(-0.17, 1.18, 0.21); g.add(badge);
    box(0.20, 0.06, 0.02, 0xffffff, 0.16, 1.18, 0.20, g, 0.5);
    box(0.20, 0.05, 0.10, 0xffc61a, -0.34, 1.30, 0, g, 0.5);
    box(0.20, 0.05, 0.10, 0xffc61a,  0.34, 1.30, 0, g, 0.5);
    // arms with skin hands; right arm carries the whistle hand position
    // v45 IK arms: upper arm + forearm with elbow joint
    var armLi = limb(g, -0.41, 1.26, 0, 0.16, 0.30, 0.13, 0.30, mat(navy, 0.7));
    var armRi = limb(g,  0.41, 1.26, 0, 0.16, 0.30, 0.13, 0.30, mat(navy, 0.7));
    var armL = armLi.root, armR = armRi.root;
    var handGeo = new THREE.SphereGeometry(0.075, 10, 8);
    var handL = new THREE.Mesh(handGeo, mat(skin, 0.6)); handL.position.set(0, -0.32, 0); armLi.mid.add(handL);
    var handR = new THREE.Mesh(handGeo, mat(skin, 0.6)); handR.position.set(0, -0.32, 0); armRi.mid.add(handR);
    // baton in left hand + radio on right shoulder
    var baton = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.42, 8), mat(0x222222, 0.5));
    baton.rotation.z = 0.5; baton.position.set(0, -0.36, 0.08); armLi.mid.add(baton);
    box(0.10, 0.16, 0.06, 0x111111, 0.38, 1.24, 0.16, g, 0.5);
    // head + ears + peaked cap with badge (designed character, not a plain ball)
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.215, 20, 16), mat(skin, 0.6));
    head.position.set(0, 1.56, 0); head.scale.set(0.95, 1.05, 0.98); g.add(head);
    [-0.21, 0.21].forEach(function(ex){
      var ear = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), mat(skin, 0.6));
      ear.position.set(ex, 1.56, 0); g.add(ear);
    });
    // sunglasses — Mama's signature look from behind/side too (dark band)
    box(0.34, 0.07, 0.06, 0x111111, 0, 1.60, 0.19, g, 0.3);
    var capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.235, 0.12, 20), mat(navyDark, 0.7));
    capTop.position.set(0, 1.74, 0); g.add(capTop);
    box(0.30, 0.035, 0.22, navyDark, 0, 1.69, 0.25, g, 0.7);        // brim
    var band2 = new THREE.Mesh(new THREE.CylinderGeometry(0.238, 0.238, 0.045, 20), mat(0xffc61a, 0.6));
    band2.position.set(0, 1.685, 0); g.add(band2);
    var capBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 10), mat(0xffc61a, 0.3, 0.8));
    capBadge.rotation.x = Math.PI/2; capBadge.position.set(0, 1.70, 0.24); g.add(capBadge);
    // whistle on a lanyard at the chest
    box(0.03, 0.22, 0.01, 0xd92d20, 0.10, 1.22, 0.20, g, 0.6).rotation.z = 0.25;
    var whistle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 10), mat(0xd9d9d9, 0.25, 0.85));
    whistle.rotation.z = Math.PI/2; whistle.position.set(0.15, 1.10, 0.21); g.add(whistle);
    // soft ground ring so he reads clearly on the road
    var ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.55, 28),
      new THREE.MeshBasicMaterial({ color:0xffc61a, transparent:true, opacity:0.85, side:THREE.DoubleSide }));
    ring.rotation.x = -Math.PI/2; ring.position.y = 0.02; g.add(ring);
    // catch-range disc: shows exactly how close Mama must be; turns green
    // when ANY bike is inside whistle range (it never reveals the helmet)
    var rangeRing = new THREE.Mesh(new THREE.RingGeometry(CATCH_RANGE - 0.14, CATCH_RANGE, 48),
      new THREE.MeshBasicMaterial({ color:0xffffff, transparent:true, opacity:0.30, side:THREE.DoubleSide, depthWrite:false }));
    rangeRing.rotation.x = -Math.PI/2; rangeRing.position.y = 0.03; g.add(rangeRing);
    contactDisc(g, 0, 1.45, 1.45); // v45 AO grounding under Mama
    g.traverse(function(o){ if(o.isMesh) o.castShadow = true; });
    rangeRing.castShadow = false; ring.castShadow = false;
    trimShadows(g); // v46 phone shadow trim
    g.children.forEach(function(o){ if(o.material === aoMaterial()) o.castShadow = false; });
    return { group:g, legL:legL, legR:legR, shinL:legLi.mid, shinR:legRi.mid,
      armL:armL, armR:armR, foreL:armLi.mid, foreR:armRi.mid, rangeRing:rangeRing };
  }

  function buildBikeMesh(color, hasHelmet, riders){
    riders = riders || 1;
    var g = new THREE.Group();
    contactDisc(g, riders >= 3 ? -0.35 : -0.1, riders >= 3 ? 3.6 : 3.0, 1.2); // v45 AO under bike
    var dark = mat(0x171717, 0.55, 0.2);
    var chrome = mat(0xb8bec6, 0.3, 0.85);
    // wheels: tyre + lighter rim + hub so they read as real wheels, not discs
    var wheelGeo = geo('bikeWheel', function(){ return new THREE.CylinderGeometry(0.34, 0.34, 0.10, 20); });
    var rimGeo = geo('bikeRim', function(){ return new THREE.CylinderGeometry(0.20, 0.20, 0.11, 14); });
    var hubGeo = geo('bikeHub', function(){ return new THREE.CylinderGeometry(0.07, 0.07, 0.13, 10); });
    var rearWheelX = riders >= 3 ? -1.34 : (riders >= 2 ? -1.02 : -0.80);
    [rearWheelX, 0.80].forEach(function(wx){
      var w = new THREE.Mesh(wheelGeo, dark);
      w.rotation.x = Math.PI/2; w.position.set(wx, 0.34, 0); w.castShadow = true; g.add(w);
      var rim = detail(new THREE.Mesh(rimGeo, mat(0x8a9199, 0.35, 0.7)));
      rim.rotation.x = Math.PI/2; rim.position.set(wx, 0.34, 0); g.add(rim);
      var hub = detail(new THREE.Mesh(hubGeo, chrome));
      hub.rotation.x = Math.PI/2; hub.position.set(wx, 0.34, 0); g.add(hub);
      // fender arc over each wheel
      var fender = box(0.55, 0.06, 0.24, color, wx, 0.66, 0, g, 0.4);
      fender.rotation.z = wx < 0 ? 0.15 : -0.15;
    });
    var bodyM = mat(color, 0.38, 0.2);
    // engine block + frame spine
    box(0.55, 0.30, 0.28, 0x2b2f33, 0.05, 0.42, 0, g, 0.5);
    var frame = box(1.30, 0.13, 0.13, color, 0, 0.55, 0, g, 0.4);
    frame.material = bodyM;
    // fuel tank: rounded (scaled sphere) so it looks moulded, not a box
    var tank = new THREE.Mesh(new THREE.SphereGeometry(0.30, 14, 10), bodyM);
    tank.scale.set(1.15, 0.62, 0.72); tank.position.set(0.18, 0.72, 0); tank.castShadow = true; g.add(tank);
    var tankCap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 10), chrome);
    detail(tankCap); tankCap.position.set(0.22, 0.90, 0); g.add(tankCap); // v45 tank cap
    box(0.44, 0.20, 0.30, color, -0.28, 0.52, 0, g, 0.4);            // side panel
    detail(box(0.70, 0.10, 0.05, 0x2b2f33, -0.42, 0.34, -0.14, g, 0.5)); // chain cover
    box(0.52, 0.10, 0.30, 0x171717, -0.38, 0.76, 0, g, 0.6);        // seat
    if(riders >= 2) box(0.60, 0.10, 0.30, 0x171717, -0.92, 0.76, 0, g, 0.6); // longer seat for passengers
    if(riders >= 3) box(0.60, 0.10, 0.30, 0x171717, -1.56, 0.76, 0, g, 0.6);
    box(0.22, 0.08, 0.24, color, riders>=3 ? -1.82 : (riders>=2 ? -1.14 : -0.68), 0.80, 0, g, 0.45);          // rear cowl - long tail for 3 riders
    if(riders>=3) box(0.55, 0.07, 0.26, color, -1.60, 0.62, 0, g, 0.45);
    // exhaust pipe along the side + muffler
    var exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.95, 10), chrome);
    exhaust.rotation.z = Math.PI/2 - 0.08; exhaust.position.set(-0.15, 0.30, 0.17); g.add(exhaust);
    var muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.38, 10), mat(0x6b7280, 0.35, 0.8));
    muffler.rotation.z = Math.PI/2; muffler.position.set(-0.62, 0.32, 0.17); g.add(muffler);
    // front fork (twin, angled) + handlebar with mirrors + headlamp + tail lamp
    [-0.07, 0.07].forEach(function(fz){
      var fork = box(0.06, 0.68, 0.06, 0x3a3f44, 0.74, 0.58, fz, g, 0.35);
      fork.rotation.z = -0.32;
    });
    box(0.07, 0.07, 0.56, 0x171717, 0.90, 0.92, 0, g, 0.5);        // handlebar
    [-0.26, 0.26].forEach(function(gz){ detail(box(0.09, 0.09, 0.14, 0x2b2f33, 0.90, 0.92, gz, g, 0.7)); }); // grips
    var lampShell = detail(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.10, 12), chrome));
    lampShell.rotation.z = Math.PI/2; lampShell.position.set(0.90, 0.80, 0); g.add(lampShell); // headlamp housing
    [-0.30, 0.30].forEach(function(mz){
      var stalk = detail(box(0.03, 0.16, 0.03, 0x171717, 0.90, 1.02, mz, g, 0.5));
      stalk.rotation.x = mz > 0 ? -0.3 : 0.3;
      var mir = detail(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), chrome));
      mir.scale.set(0.5, 1, 1.3); mir.position.set(0.90, 1.12, mz * 1.15); g.add(mir);
    });
    var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10),
      new THREE.MeshStandardMaterial({ color:0xfff3b0, emissive:0xffdf6b, emissiveIntensity:0.55, roughness:0.3 }));
    lamp.position.set(0.94, 0.80, 0); g.add(lamp);
    var lampGlow = detail(glowSprite(0xffdf6b, 0.55, 0.35)); // v44 headlight bloom
    lampGlow.position.set(0.98, 0.80, 0); g.add(lampGlow);
    var brakeMat = new THREE.MeshStandardMaterial({ color:0xd92d20, emissive:0xff2d1e, emissiveIntensity:0.25, roughness:0.4 });
    var tailLamp = box(0.06, 0.09, 0.16, 0xd92d20, riders>=3 ? -1.88 : (riders>=2 ? -1.20 : -0.80), 0.72, 0, g, 0.4);       // tail light
    tailLamp.material = brakeMat;
    detail(box(0.03, 0.18, 0.30, 0xffffff, riders>=3 ? -1.92 : (riders>=2 ? -1.24 : -0.84), 0.48, 0, g, 0.5)); // number plate
    // rider (shirt colour varies bike to bike) — leaning forward, arms to bars, legs bent
    var shirt = SHIRTS[Math.floor(Math.random()*SHIRTS.length)];
    var torso = box(0.36, 0.54, 0.32, shirt, -0.16, 1.08, 0, g, 0.8);
    torso.rotation.z = 0.22;
    // v45 IK: rider hands ON the handlebar grips, feet ON the pegs
    [-0.17, 0.17].forEach(function(az){
      var armI = limb(g, 0.02, 1.30, az, 0.12, 0.34, 0.10, 0.34, mat(shirt, 0.7));
      solveIK(armI.root, armI.mid, 0.34, 0.34, 0.90, 0.94, az * 1.45, 0, -1, az > 0 ? 0.6 : -0.6);
      var legI = limb(g, -0.30, 0.88, az * 0.8, 0.14, 0.36, 0.12, 0.36, mat(0x263238, 0.8));
      solveIK(legI.root, legI.mid, 0.36, 0.36, 0.02, 0.40, az * 1.35, 1, 0.2, az > 0 ? 0.5 : -0.5);
      box(0.16, 0.05, 0.09, 0x111111, 0.05, 0.37, az * 1.35, g, 0.6); // shoe on peg
    });
    box(0.05, 0.04, 0.52, 0x3a3f44, 0.02, 0.36, 0, g, 0.5); // foot-peg bar
    var head = new THREE.Mesh(geo('riderHead', function(){ return new THREE.SphereGeometry(0.23, 20, 16); }), mat(0xe8b07a, 0.55));
    head.position.set(-0.02, 1.54, 0); head.scale.set(1,1.05,1); head.castShadow = true; g.add(head);
    if(hasHelmet){
      var helmColors = [0xffb703, 0xff6d00, 0x00c2ff, 0xffe93b];
      var helmColor = helmColors[Math.floor(Math.random()*helmColors.length)];
      // GIANT dome — v17 fix: at phone distance the old dome (r .295 vs head
      // r .23) still read as "coloured hair". The dome is now r .36 (over
      // 1.5x the head), drops lower at the sides, and carries a thick
      // coloured rim around its base, so the silhouette itself — big round
      // bright shell vs small black hair cap — gives the answer at a glance
      // from the front, the side AND from behind.
      var helm = new THREE.Mesh(geo('helmet', function(){ return new THREE.SphereGeometry(0.36, 24, 18, 0, Math.PI*2, 0, Math.PI*0.74); }), mat(helmColor, 0.16, 0.15));
      helm.position.set(-0.02, 1.57, 0); helm.scale.set(1.1,1.02,1.1); helm.castShadow = true; g.add(helm);
      // thick rim band around the dome base (the helmet's bottom edge)
      var rimBand = new THREE.Mesh(new THREE.CylinderGeometry(0.385, 0.395, 0.10, 24), mat(helmColor, 0.25, 0.1));
      rimBand.position.set(-0.02, 1.47, 0); rimBand.castShadow = true; g.add(rimBand);
      box(0.79, 0.045, 0.79, 0xffffff, -0.02, 1.415, 0, g, 0.2).geometry = new THREE.CylinderGeometry(0.398, 0.398, 0.045, 24);
      // wide reflective white stripe over the top (shine band)
      var stripe = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.04, 0.64), new THREE.MeshStandardMaterial({color:0xffffff, roughness:0.12, metalness:0.1, emissive:0xffffff, emissiveIntensity:0.4}));
      stripe.position.set(-0.02, 1.945, 0); g.add(stripe);
      // chunky reflective bands on both sides of the dome
      box(0.66, 0.10, 0.05, 0xffffff, -0.02, 1.74, 0.375, g, 0.2);
      box(0.66, 0.10, 0.05, 0xffffff, -0.02, 1.74, -0.375, g, 0.2);
      // BIG visor - dark tinted shield at front + bigger chin bar
      box(0.24, 0.22, 0.52, 0x102a3a, 0.26, 1.56, 0, g, 0.15);
      box(0.20, 0.17, 0.46, helmColor, 0.22, 1.33, 0, g, 0.35);
      box(0.06, 0.13, 0.54, 0xffffff, 0.31, 1.56, 0, g, 0.2);
    } else {
      // NO helmet: a SMALL, FLAT black hair cap — only the very top of the
      // head, so the head stays visibly smaller than a helmeted one and the
      // whole round skin face / jaw stays bare from every angle.
      var hair = new THREE.Mesh(geo('hair', function(){ return new THREE.SphereGeometry(0.235, 20, 14, 0, Math.PI*2, 0, Math.PI*0.40); }), mat(0x0a0a0a, 0.95));
      hair.position.set(-0.02, 1.58, 0); hair.scale.set(1,0.82,1); g.add(hair);
      // BIG back-of-head hair patch (black from behind too, never a shell):
      // from behind, a no-helmet head must read BLACK vs a bright helmet
      box(0.32, 0.16, 0.42, 0x0a0a0a, -0.12, 1.62, 0, g, 0.9);
      // bare skin ears stick out on both sides — a helmet covers these
      [-0.235, 0.235].forEach(function(ez){
        var ear = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), mat(0xe8b07a, 0.55));
        ear.position.set(-0.02, 1.52, ez); g.add(ear);
      });
    }
    // extra passengers (riders 2 and 3): bright shirts + their own heads in
    // a row behind the driver, so "3 people on one bike" is countable at a
    // glance from behind — no floating label gives the answer away.
    var PASS_SHIRTS = [0xe91e63, 0x00c2ff, 0xffd93b, 0xff6d00];
    for(var pi = 1; pi < riders; pi++){
      // v17 counting fix: spacing widened to .66 and each passenger head is
      // BIGGER (r .26), raised a step higher and nudged to alternate sides.
      // From directly behind (or in front of) the bike the heads used to
      // line up and hide each other — now all 1 / 2 / 3 heads stay visibly
      // separate from every camera angle, so riders can be COUNTED.
      var px = -0.16 - pi * 0.66;
      var pzOff = (pi % 2 === 1) ? 0.15 : -0.15;
      var pyOff = (pi - 1) * 0.12;               // each passenger sits a step higher
      var pShirt = PASS_SHIRTS[(pi - 1) % PASS_SHIRTS.length];
      var pTorso = box(0.40, 0.56, 0.36, pShirt, px, 1.06 + pyOff, pzOff, g, 0.8);
      pTorso.rotation.z = 0.12;
      [-0.16, 0.16].forEach(function(az){
        var pArm = box(0.10, 0.38, 0.10, pShirt, px + 0.24, 1.08 + pyOff, pzOff + az, g, 0.7);
        pArm.rotation.z = -0.9;
        var pLeg = box(0.13, 0.44, 0.14, 0x263238, px - 0.06, 0.62, pzOff + az * 0.75, g, 0.8);
        pLeg.rotation.x = az > 0 ? 0.4 : -0.4; pLeg.rotation.z = 0.22;
      });
      var pHead = new THREE.Mesh(geo('passHead', function(){ return new THREE.SphereGeometry(0.28, 20, 16); }), mat(0xe8b07a, 0.55));
      pHead.position.set(px + 0.10, 1.54 + pyOff, pzOff); pHead.castShadow = true; g.add(pHead);
      var pHair = new THREE.Mesh(geo('passHair', function(){ return new THREE.SphereGeometry(0.288, 20, 14, 0, Math.PI*2, 0, Math.PI*0.46); }), mat(0x0a0a0a, 0.95));
      pHair.position.copy(pHead.position); pHair.position.y += 0.02; g.add(pHair);
      box(0.32, 0.14, 0.46, 0x0a0a0a, px + 0.08, 1.68 + pyOff, pzOff, g, 0.9);
    }
    // invisible fat hit-box for easy tapping (opacity 0 + colourWrite off:
    // renders nothing, but the raycaster still hits it in every browser)
    // — wider for a 3-rider bike so the whole group is tappable.
    var hit = new THREE.Mesh(new THREE.BoxGeometry(riders >= 3 ? 4.1 : (riders >= 2 ? 2.9 : 2.3), 2.1, 1.6),
      new THREE.MeshBasicMaterial({ transparent:true, opacity:0, depthWrite:false, colorWrite:false }));
    hit.position.set(riders >= 3 ? -0.70 : (riders >= 2 ? -0.25 : 0), 0.95, 0);
    g.add(hit);
    // violator marker: pulsing red ring + bobbing cone above the head
    var marker = new THREE.Group();
    var ringM = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.46, 26),
      new THREE.MeshBasicMaterial({ color:0xff2d1e, transparent:true, opacity:0.95, side:THREE.DoubleSide, depthWrite:false }));
    ringM.rotation.x = -Math.PI/2;
    marker.add(ringM);
    var cone = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.34, 4), mat(0xff2d1e, 0.4));
    cone.rotation.x = Math.PI; cone.position.y = 0.32; cone.castShadow = false;
    marker.add(cone);
    marker.position.set(-0.05, 1.95, 0);
    // NO violator marker any more: a red ring over only the helmet-less
    // riders told the player the answer for free. The rider's head — bright
    // helmet vs black hair — is now the only clue, for every bike alike.
    marker.visible = false;
    g.add(marker);
    g.traverse(function(o){ if(o.isMesh && o !== hit && o.material !== aoMaterial() && !o.userData.phoneDetail) o.castShadow = true; });
    trimShadows(g); // v46 phone shadow trim
    return { group:g, hit:hit, marker:marker, brakeMat:brakeMat };
  }

  function initGL(){
    if(renderer) return true;
    if(typeof THREE === 'undefined'){ showError('থ্রি-ডি লাইব্রেরি লোড হয়নি। ইন্টারনেট চেক করে আবার চেষ্টা করো।'); return false; }
    try{
      renderer = new THREE.WebGLRenderer({ antialias:true });
    }catch(e){
      showError('এই ব্রাউজারে থ্রি-ডি (WebGL) চালু করা যাচ্ছে না।');
      return false;
    }
    // phone-smooth: cap pixel ratio + smaller shadow map on touch devices
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, IS_COARSE ? 1.15 : 1.75)); // v46 phone cap
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap; // v45 soft shadows
    // v43: on touch devices re-render the shadow map every 2nd frame —
    // the sun follows Mama so it cannot be frozen, but a one-frame-old
    // shadow is invisible and the shadow pass is a big slice of a cheap
    // phone's frame (one of the "stops sometimes" causes)
    if(IS_COARSE) renderer.shadowMap.autoUpdate = false;
    // v44 colour grading base: ACES filmic + sRGB output; per-place
    // exposure/light balance is applied in applyPlace()
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    if(THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    else if(THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
    glWrap.insertBefore(renderer.domElement, glWrap.firstChild);

    scene3 = new THREE.Scene();
    scene3.background = new THREE.Color(0xbfe6f2);
    scene3.fog = new THREE.Fog(0xbfe6f2, 70, 185);

    camera = new THREE.PerspectiveCamera(58, 1, 0.1, 300);

    var hemi = new THREE.HemisphereLight(0xeaf6ff, 0x5c6650, 0.95);
    scene3.add(hemi);
    scene3.userData.hemi = hemi;
    var sun = new THREE.DirectionalLight(0xfff2d8, 1.6);
    sun.position.set(18, 30, 12);
    sun.castShadow = true;
    var shadowSize = IS_COARSE ? 768 : 2048; // v46 smaller phone shadow map
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    // v45: tighter shadow camera = sharper texels where play happens;
    // normalBias kills acne on the PBR ground without peter-panning
    var shadowHalf = IS_COARSE ? 22 : 26; // v46 tighter phone shadow camera
    sun.shadow.camera.left = -shadowHalf; sun.shadow.camera.right = shadowHalf;
    sun.shadow.camera.top = shadowHalf; sun.shadow.camera.bottom = -shadowHalf;
    sun.shadow.camera.near = 4; sun.shadow.camera.far = 80;
    sun.shadow.bias = -0.0003;
    sun.shadow.normalBias = 0.025;
    sun.shadow.radius = 4;
    scene3.add(sun);
    scene3.userData.sun = sun;
    var fill = new THREE.DirectionalLight(0xcfe8ff, 0.35);
    fill.position.set(-14, 18, -10);
    scene3.add(fill);

    // ----- ground base (grass verges far out) -----
    var ground = new THREE.Mesh(new THREE.PlaneGeometry(340, 190), pbrMat('grass', 1, 42, 24)); // v44 noise grass
    ground.rotation.x = -Math.PI/2; ground.position.y = -0.03; ground.receiveShadow = true;
    scene3.add(ground);
    // sidewalks (split at BOTH mors so the cross streets run clean through)
    [-7.7, 7.7].forEach(function(pz){
      box(86.5, 0.12, 3.4, 0xb9b3a4, -71.75, 0.06, pz, scene3, 1).material = pbrMat('footpath', 1, 40, 2);
      box(61, 0.12, 3.4, 0xb9b3a4, 15, 0.06, pz, scene3, 1).material = pbrMat('footpath', 1, 28, 2);
      box(56.5, 0.12, 3.4, 0xb9b3a4, 86.75, 0.06, pz, scene3, 1).material = pbrMat('footpath', 1, 26, 2);
    });
    // road — v24: stretched from 150 to 230 long
    var road = box(230, 0.06, 12, 0x2b2f33, 0, 0.03, 0, scene3, 0.95);
    road.castShadow = false;
    road.material = pbrMat('asphalt', 0.96, 70, 4); // v44 PBR asphalt
    // v44: ALL road paint (centre line, dashes, zebras, stop lines) is
    // one InstancedMesh of a unit box, scaled/coloured per instance.
    var markings = [{ x:0, y:0.075, z:0, sx:230, sy:0.02, sz:0.16, color:0xffc61a }];
    for(var dx=-112; dx<=112; dx+=6){
      markings.push({ x:dx, y:0.075, z:-3, sx:2.6, sy:0.02, sz:0.14, color:0xf2f2f2 });
      markings.push({ x:dx, y:0.075, z: 3, sx:2.6, sy:0.02, sz:0.14, color:0xf2f2f2 });
    }
    for(var zx=-1.6; zx<=1.6; zx+=0.8){
      markings.push({ x:zx + 6, y:0.075, z:0, sx:0.45, sy:0.02, sz:10.6, color:0xe8e8e8 });
    }
    // ----- 4-way mor zebras + cross streets: BOTH junctions (v24) -----
    // Each mor gets zebras on all 4 arms, stop lines, a 100-long cross
    // street and its own footpaths — same cheap flat boxes as before.
    [MOR_X, MOR2_X].forEach(function(morX){
      for(var mz1=-1.6; mz1<=1.6; mz1+=0.8){
        markings.push({ x:morX - 9 + mz1, y:0.075, z:0, sx:0.45, sy:0.02, sz:10.6, color:0xe8e8e8 });
        markings.push({ x:morX + 9 + mz1, y:0.075, z:0, sx:0.45, sy:0.02, sz:10.6, color:0xe8e8e8 });
        markings.push({ x:morX, y:0.075, z:-9.6 + mz1, sx:10.4, sy:0.02, sz:0.45, color:0xe8e8e8 });
        markings.push({ x:morX, y:0.075, z: 9.6 + mz1, sx:10.4, sy:0.02, sz:0.45, color:0xe8e8e8 });
      }
      markings.push({ x:morX, y:0.075, z:-8.6, sx:10.4, sy:0.02, sz:0.4, color:0xffffff });
      markings.push({ x:morX, y:0.075, z: 8.6, sx:10.4, sy:0.02, sz:0.4, color:0xffffff });
      // cross street (north–south) so the patrol area feels like a real
      // junction Mama can roam across, not a single straight strip
      var crossRoad = box(11, 0.055, 100, 0x2b2f33, morX, 0.028, 0, scene3, 0.95);
      crossRoad.castShadow = false;
      crossRoad.material = pbrMat('asphalt', 0.96, 4, 30);
      for(var cz2=-48; cz2<=48; cz2+=4){
        if(Math.abs(cz2) < 7) continue;
        markings.push({ x:morX, y:0.07, z:cz2, sx:0.16, sy:0.02, sz:2.2, color:0xffc61a });
      }
      [morX - 6.6, morX + 6.6].forEach(function(px3){
        box(2.2, 0.12, 36, 0xb9b3a4, px3, 0.06, -30, scene3, 1).material = pbrMat('footpath', 1, 1, 16);
        box(2.2, 0.12, 36, 0xb9b3a4, px3, 0.06,  30, scene3, 1).material = pbrMat('footpath', 1, 1, 16);
      });
    });
    // footpath extensions around the junctions (gaps where the mors cross)
    [-11.2, 11.2].forEach(function(pz2){
      box(86.5, 0.12, 2.2, 0xb9b3a4, -71.75, 0.06, pz2, scene3, 1).material = pbrMat('footpath', 1, 40, 1);
      box(61, 0.12, 2.2, 0xb9b3a4, 15, 0.06, pz2, scene3, 1).material = pbrMat('footpath', 1, 28, 1);
      box(56.5, 0.12, 2.2, 0xb9b3a4, 86.75, 0.06, pz2, scene3, 1).material = pbrMat('footpath', 1, 26, 1);
    });
    instanced(new THREE.BoxGeometry(1,1,1),
      new THREE.MeshStandardMaterial({ color:0xffffff, roughness:0.8 }), markings, scene3, false, true);
    // checkpoint cones + barrier near the start so the check-post reads instantly
    var coneSpots = [[3.2,-5.4],[3.2,5.4],[-3.4,-5.4],[9.5,0]];
    coneSpots.forEach(function(cs){ addCircleCollider(cs[0], cs[1], 0.30); });
    instanced(new THREE.ConeGeometry(0.22, 0.55, 12), mat(0xe85d1a, 0.6),
      coneSpots.map(function(cs){ return { x:cs[0], y:0.32, z:cs[1] }; }), scene3, true);
    instanced(new THREE.BoxGeometry(0.34, 0.05, 0.34), mat(0xffffff, 0.5),
      coneSpots.map(function(cs){ return { x:cs[0], y:0.30, z:cs[1] }; }), scene3, false);
    instanced(new THREE.BoxGeometry(0.5, 0.05, 0.5), mat(0xe85d1a, 0.6),
      coneSpots.map(function(cs){ return { x:cs[0], y:0.03, z:cs[1] }; }), scene3, false);
    // striped barrier arm
    var barrier = new THREE.Group();
    box(0.18, 1.0, 0.18, 0x3a3f44, 0, 0.5, 0, barrier, 0.5);
    var armBar = box(3.4, 0.14, 0.14, 0xffffff, 1.7, 0.95, 0, barrier, 0.5);
    for(var bs=0; bs<4; bs++) box(0.4, 0.15, 0.15, 0xd92d20, 0.5 + bs*0.8, 0.95, 0, barrier, 0.5);
    barrier.position.set(4.5, 0, -6.2); scene3.add(barrier);
    addCircleCollider(4.5, -6.2, 0.28);
    addBoxCollider(6.2, -6.2, 1.75, 0.22, 0); // striped arm
    // traffic lights at the mor: two corners, one shared cycle — the
    // cross-street bikes actually obey them (see crossTargetSpeed)
    function makeTrafficLight(x, z, rotY){
      var grp = new THREE.Group();
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.6, 8), mat(0x222222, 0.5, 0.5));
      pole.position.y = 1.8; pole.castShadow = true; grp.add(pole);
      box(0.42, 1.05, 0.30, 0x171717, 0, 3.55, 0, grp, 0.5);
      detail(box(0.50, 1.13, 0.06, 0x22262a, 0, 3.55, -0.16, grp, 0.5)); // v45 back plate
      var tlBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 0.22, 10), mat(0x2b2f33, 0.5, 0.4));
      tlBase.position.y = 0.11; grp.add(tlBase);                   // base plinth
      var lamps = [];
      [[0xd92d20, 3.85],[0xffc61a, 3.55],[0x22c55e, 3.25]].forEach(function(lampDef){
        var tl = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 8),
          new THREE.MeshStandardMaterial({ color:lampDef[0], emissive:lampDef[0], emissiveIntensity:0.12 }));
        tl.position.set(0, lampDef[1], 0.17); grp.add(tl);
        var visor = detail(box(0.30, 0.05, 0.26, 0x171717, 0, lampDef[1] + 0.13, 0.24, grp, 0.5)); // v45 lamp visor
        visor.rotation.x = 0.35;
        var halo = detail(glowSprite(lampDef[0], 0.85, 0.0)); // v44 emissive bloom halo
        halo.position.set(0, lampDef[1], 0.24); grp.add(halo);
        tl.userData.halo = halo;
        lamps.push(tl);
      });
      grp.position.set(x, 0, z); grp.rotation.y = rotY || 0;
      scene3.add(grp);
      return lamps;
    }
    var morLamps = makeTrafficLight(-16.2, -6.4, 0).concat(makeTrafficLight(-28.1, 6.4, Math.PI))
      .concat(makeTrafficLight(57.8, -6.4, 0)).concat(makeTrafficLight(45.9, 6.4, Math.PI));
    [[-16.2,-6.4],[-28.1,6.4],[57.8,-6.4],[45.9,6.4]].forEach(function(tp){ addCircleCollider(tp[0], tp[1], 0.32, null, true); });
    scene3.userData.trafficLight = { lamps:morLamps, t:0, phase:0 }; // 0=red, 1=green, 2=yellow
    // bus-stop shelter on the far footpath
    var shelter = new THREE.Group();
    [-1.4, 1.4].forEach(function(sx){
      var sp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.3, 6), mat(0x3a3f44, 0.5, 0.6));
      sp.position.set(sx, 1.15, 0); sp.castShadow = true; shelter.add(sp);
    });
    box(3.4, 0.08, 1.1, 0x0b5c42, 0, 2.35, 0, shelter, 0.6);
    box(3.0, 0.08, 0.5, 0x8d6e63, 0, 0.55, 0.1, shelter, 0.8);
    box(3.2, 0.9, 0.05, 0xbfe6f2, 0, 1.45, -0.45, shelter, 0.2);
    shelter.position.set(18, 0, -8.6); scene3.add(shelter);
    addBoxCollider(18, -8.6, 1.75, 0.60, 0);
    // second shelter on the new east stretch (a clone — no new geometry cost)
    var shelter2 = shelter.clone();
    shelter2.position.set(66, 0, 8.6); shelter2.rotation.y = Math.PI;
    scene3.add(shelter2);
    addBoxCollider(66, 8.6, 1.75, 0.60, 0);
    // ----- simple parked cars + a rickshaw: extra 3D life without heavy cost -----
    function parkedCar(x, z, color, rotY){
      var car = new THREE.Group();
      // v45 hard-surface: shaped body — lower skirt, sloped hood, cabin,
      // bumpers, grille, mirrors, door lines, handles, plate, hubcaps
      box(2.9, 0.42, 1.35, color, 0, 0.48, 0, car, 0.35);
      box(2.94, 0.16, 1.38, 0x22262a, 0, 0.24, 0, car, 0.6);            // skirt
      var hood = box(0.95, 0.10, 1.24, color, 1.02, 0.76, 0, car, 0.35);
      hood.rotation.z = -0.14;                                          // sloped hood
      box(1.6, 0.5, 1.2, color, -0.18, 1.02, 0, car, 0.35);            // cabin
      box(1.44, 0.40, 1.24, 0x9fd8ef, -0.18, 1.04, 0, car, 0.12);      // glass band
      box(0.22, 0.22, 1.40, 0x2b2f33, 1.52, 0.38, 0, car, 0.5);        // front bumper
      box(0.22, 0.22, 1.40, 0x2b2f33, -1.52, 0.38, 0, car, 0.5);       // rear bumper
      detail(box(0.06, 0.20, 0.80, 0x171717, 1.50, 0.60, 0, car, 0.4));        // grille
      detail(box(0.05, 0.18, 0.52, 0xffffff, -1.64, 0.42, 0, car, 0.5));       // number plate
      [-0.69, 0.69].forEach(function(sz){
        detail(box(0.92, 0.03, 0.02, 0x1c1f22, -0.17, 0.74, sz, car, 0.6));    // door shut line
        var mir2 = detail(box(0.06, 0.16, 0.22, color, 0.62, 0.98, sz * 1.08, car, 0.35)); // mirror
      });
      [[-1.0,-0.68],[1.0,-0.68],[-1.0,0.68],[1.0,0.68]].forEach(function(wp){
        var w = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.14, 14), mat(0x171717, 0.6));
        w.rotation.x = Math.PI/2; w.position.set(wp[0], 0.30, wp[1]); car.add(w);
        var hub2 = detail(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.16, 10), mat(0xb8bec6, 0.3, 0.8)));
        hub2.rotation.x = Math.PI/2; hub2.position.set(wp[0], 0.30, wp[1]); car.add(hub2);
      });
      box(0.08, 0.16, 0.42, 0xfff3b0, 1.50, 0.62, -0.42, car, 0.25);
      box(0.08, 0.16, 0.42, 0xfff3b0, 1.50, 0.62, 0.42, car, 0.25);
      box(0.08, 0.14, 0.42, 0xd92d20, -1.50, 0.62, -0.42, car, 0.3);
      box(0.08, 0.14, 0.42, 0xd92d20, -1.50, 0.62, 0.42, car, 0.3);
      car.traverse(function(o){ if(o.isMesh && !o.userData.phoneDetail) o.castShadow = true; });
      car.position.set(x, 0, z); car.rotation.y = rotY || 0;
      scene3.add(car);
      addBoxCollider(x, z, 1.58, 0.80, rotY || 0); // parked car is solid
    }
    parkedCar(-34, -8.9, 0x175cd3, 0); parkedCar(30, 8.9, 0xe9c46a, Math.PI); parkedCar(-36, 10.5, 0xd92d20, Math.PI/2);
    parkedCar(-72, -8.9, 0x2a9d8f, 0); parkedCar(86, 8.9, 0x457b9d, Math.PI);
    parkedCar(45.4, 26, 0xe9c46a, Math.PI/2); parkedCar(-28.6, -26, 0xd92d20, Math.PI/2);
    function rickshaw(x, z, rotY){
      var r = new THREE.Group();
      // cycle wheels + frame
      [-0.55, 0.55].forEach(function(wx){
        var w = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.05, 14), mat(0x171717, 0.5));
        w.rotation.x = Math.PI/2; w.position.set(wx, 0.30, -0.35); r.add(w);
      });
      var rw = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.05, 14), mat(0x171717, 0.5));
      rw.rotation.x = Math.PI/2; rw.position.set(0.55, 0.30, 0.35); r.add(rw);
      box(1.3, 0.08, 0.08, 0x3a3f44, 0, 0.45, -0.35, r, 0.5);
      // passenger bench + colourful hood (Dhaka rickshaw signature)
      box(1.0, 0.12, 0.85, 0xb54708, -0.45, 0.72, 0.25, r, 0.7);
      box(1.0, 0.55, 0.08, 0xb54708, -0.95, 1.0, 0.25, r, 0.7);
      var hood = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.9, 12, 1, false, 0, Math.PI), mat(0x2a9d8f, 0.7));
      hood.rotation.z = Math.PI/2; hood.rotation.y = Math.PI/2; hood.position.set(-0.45, 1.05, 0.25); hood.castShadow = true; r.add(hood);
      box(0.08, 0.5, 0.5, 0x171717, 0.85, 0.75, -0.05, r, 0.5); // handlebar stem area
      r.traverse(function(o){ if(o.isMesh) o.castShadow = true; });
      r.position.set(x, 0, z); r.rotation.y = rotY || 0;
      scene3.add(r);
      addBoxCollider(x, z, 0.98, 0.62, rotY || 0);
    }
    rickshaw(14, 8.8, -0.4); rickshaw(-40, 8.8, 0.3);
    rickshaw(-66, 8.8, 0.2); rickshaw(76, 8.8, -0.3);
    rickshaw(26, -8.9, Math.PI + 0.15); // extra parked rickshaw on the north footpath
    rickshaw(94, -8.9, Math.PI - 0.2); rickshaw(-15.4, -24, Math.PI/2 + 0.2); // far-east + cross-street rickshaws
    // ----- buildings both sides -----
    // v45 procedural architecture: parapets, roof water tanks, AC units
    // and balconies collected during the building loops, drawn instanced
    var archParapet = [], archTank = [], archAC = [], archBalcony = [], archRail = [];
    var bases = ['#e2725b','#2a9d8f','#e9c46a','#457b9d','#bc6c25','#606c38','#8d6e63','#5b8e7d'];
    var litC = '#ffe9a8';
    for(var side=-1; side<=1; side+=2){
      var bx = -112;
      var bi = 0;
      while(bx < 112){
        var bw = 7 + Math.random()*5;
        var bh = 5 + Math.random()*8;
        var bd = 5 + Math.random()*2;
        // leave a gap where each cross street (the mors) cuts through
        if(!((bx + bw > -31 && bx < -13) || (bx + bw > 43 && bx < 61))){
          var tex = buildingTexture(bases[bi % bases.length], litC);
          var bm = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd),
            new THREE.MeshStandardMaterial({ map:tex, roughness:0.95,
              roughnessMap:pbrMaps('wall').roughnessMap, normalMap:pbrMaps('wall').normalMap,
              normalScale:new THREE.Vector2(0.35,0.35) }));
          bm.position.set(bx + bw/2, bh/2, side * (12.6 + bd/2));
          bm.castShadow = true; bm.receiveShadow = true;
          scene3.add(bm);
          var bcx = bx + bw/2;
          archParapet.push({ x:bcx, y:bh + 0.16, z:side * (12.6 + bd/2),
            sx:bw + 0.25, sy:0.32, sz:bd + 0.25,
            color:[0x8a7a68,0x7a6a5c,0x9a8a76][bi % 3] });
          if(srand() < 0.75) archTank.push({ x:bcx + (srand()-0.5)*bw*0.5,
            y:bh + 0.72, z:side * (12.6 + bd/2) + (srand()-0.5)*2,
            sx:0.9+srand()*0.5, sy:0.9+srand()*0.4, sz:0.9+srand()*0.5,
            color:[0x171717,0x2b2f33,0x175cd3][Math.floor(srand()*3)] });
          var nAC = 1 + Math.floor(srand()*3);
          for(var aci=0; aci<nAC; aci++)
            archAC.push({ x:bcx + (srand()-0.5)*(bw-1.4),
              y:1.8 + srand()*(bh-2.6), z:side * 12.42, color:0xd9d9d9 });
          var nBal = Math.floor(srand()*3);
          for(var bali=0; bali<nBal; bali++){
            var balX = bcx + (srand()-0.5)*(bw-2.2);
            var balY = 2.6 + srand()*(bh-3.6);
            archBalcony.push({ x:balX, y:balY, z:side * 12.25 });
            archRail.push({ x:balX, y:balY + 0.42, z:side * 11.92 });
          }
        }
        bx += bw + 1.2; bi++;
      }
    }
    // buildings along BOTH cross streets (both sides, beyond the main road)
    // so each mor street reads as a real Dhaka side road, not a gap
    [MOR_X, MOR2_X].forEach(function(morBX){
      for(var cs=-1; cs<=1; cs+=2){
        for(var czs=-1; czs<=1; czs+=2){
          var cz = 14.5;
          while(cz < 44){
            var cbw = 5 + Math.random()*2;   // depth (x)
            var cbh = 5 + Math.random()*8;   // height
            var cbd = 6 + Math.random()*4;   // width along the street (z)
            var ctex = buildingTexture(bases[Math.floor(Math.random()*bases.length)], litC);
            var cm = new THREE.Mesh(new THREE.BoxGeometry(cbw, cbh, cbd),
              new THREE.MeshStandardMaterial({ map:ctex, roughness:0.95,
                roughnessMap:pbrMaps('wall').roughnessMap, normalMap:pbrMaps('wall').normalMap,
                normalScale:new THREE.Vector2(0.35,0.35) }));
            cm.position.set(morBX + cs * (7.7 + cbw/2), cbh/2, czs * (cz + cbd/2));
            cm.castShadow = true; cm.receiveShadow = true;
            scene3.add(cm);
            cz += cbd + 1.2;
          }
        }
      }
    });
    instanced(new THREE.BoxGeometry(1,1,1),
      new THREE.MeshStandardMaterial({ color:0xffffff, roughness:0.95 }), archParapet, scene3, true);
    instanced(new THREE.CylinderGeometry(0.55, 0.55, 0.85, 12),
      new THREE.MeshStandardMaterial({ color:0xffffff, roughness:0.6 }), archTank, scene3, true);
    instanced(new THREE.BoxGeometry(0.58, 0.46, 0.26),
      new THREE.MeshStandardMaterial({ color:0xffffff, roughness:0.55, metalness:0.25 }), archAC, scene3, false);
    instanced(new THREE.BoxGeometry(1.7, 0.12, 0.75),
      mat(0xb9b3a4, 0.95), archBalcony, scene3, true);
    instanced(new THREE.BoxGeometry(1.7, 0.5, 0.05),
      mat(0x3a3f44, 0.5, 0.5), archRail, scene3, false);
    // shop awnings at street level so buildings feel like Dhaka shops, not plain blocks
    [-14, 8, 34, -70, 64, 92, -96].forEach(function(ax){
      var awn1 = box(4.2, 0.08, 1.4, 0xd92d20, ax, 2.1, -10.6, scene3, 0.6);
      awn1.rotation.x = 0.25; awn1.material = pbrMat('canopy', 0.75, 3, 1, 0xd92d20);
      var awn2 = box(4.2, 0.08, 1.4, 0x175cd3, ax + 6, 2.1, 10.6, scene3, 0.6);
      awn2.rotation.x = -0.25; awn2.material = pbrMat('canopy', 0.75, 3, 1, 0x175cd3);
    });
    // ----- Dhaka shop signboards: our OWN Bangla boards (canvas textures) -----
    // Same street feeling as the viral Dhaka games — familiar shop names,
    // tea stalls, biriyani houses — drawn here, not copied assets.
    function shopTexture(name, sub, bg, fg){
      var cv = document.createElement('canvas'); cv.width = 512; cv.height = 144;
      var gg = cv.getContext('2d');
      gg.fillStyle = bg; gg.fillRect(0,0,512,144);
      gg.strokeStyle = fg; gg.lineWidth = 8; gg.strokeRect(8,8,496,128);
      gg.fillStyle = fg; gg.textAlign = 'center'; gg.textBaseline = 'middle';
      gg.font = '900 54px "Hind Siliguri", sans-serif';
      gg.fillText(name, 256, sub ? 58 : 72);
      if(sub){ gg.font = '700 30px "Hind Siliguri", sans-serif'; gg.fillText(sub, 256, 108); }
      var tt = new THREE.CanvasTexture(cv);
      if(THREE.SRGBColorSpace) tt.colorSpace = THREE.SRGBColorSpace;
      return tt;
    }
    var shopBoards = [];
    function shopBoard(name, sub, bg, fg, x, z, faceSouth){
      var tex = shopTexture(name, sub, bg, fg);
      var face = new THREE.MeshStandardMaterial({ map:tex, roughness:0.7,
        emissive:0xffffff, emissiveMap:tex, emissiveIntensity:0.16 }); // v44 lit board
      registerEmissive(face); // v45 per-place emissive grade
      // v46: textured plane (1 draw call) instead of a 6-material box
      // (6 draw calls). Same size, same facing, same Bangla text; the
      // dark frame plate behind it is the board's back and border.
      var mesh = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.45), face);
      var fb = new THREE.Mesh(new THREE.BoxGeometry(5.42, 1.67, 0.10), mat(0x2b2f33, 0.45, 0.5));
      fb.position.set(x, 3.05, z + (faceSouth ? -0.045 : 0.045)); scene3.add(fb);
      mesh.position.set(x, 3.05, z + 0.075);
      mesh.castShadow = false;
      scene3.add(mesh);
      shopBoards.push({ mesh:mesh, name:name, sub:sub, bg:bg, fg:fg, faceSouth:faceSouth });
    }
    scene3.userData.shopBoards = shopBoards;
    scene3.userData.shopTexture = shopTexture;
    shopBoard('মায়ের দোয়া স্টোর', 'চা • পান • সিগারেট ছাড়া সব', '#0b5c42', '#ffffff', -30, -11.15, true);
    shopBoard('তাজ বিরিয়ানি হাউস', 'কাচ্চি • মোরগ পোলাও', '#7a1f12', '#ffd93b', -8, -11.15, true);
    shopBoard('ভাই ভাই ট্রেডার্স', 'সব পাইকারি দামে', '#175cd3', '#ffffff', 16, -11.15, true);
    shopBoard('শাহবাগ ফুলের দোকান', 'তাজা গোলাপ প্রতিদিন', '#b54708', '#ffffff', 38, -11.15, true);
    shopBoard('ঢাকা টি স্টল', 'দুধ চা ২০ টাকা', '#5b3a1a', '#ffe9a8', -37, 11.15, false);
    shopBoard('হেলমেট ঘর', 'হেলমেট কিনলেই চালান মাফের পথ', '#111111', '#ffc61a', 6, 11.15, false);
    shopBoard('কারওয়ান বাজার মার্কেট', 'পাইকারি বাজার', '#12805c', '#ffffff', 30, 11.15, false);
    shopBoard('সেবা ফার্মেসি', 'ঔষধ • দিন-রাত খোলা', '#0e7490', '#ffffff', -52, -11.15, true);
    shopBoard('মিষ্টি ঘর', 'রসগোল্লা • চমচম • দই', '#ad1457', '#ffffff', 54, -11.15, true);
    shopBoard('মোবাইল বাজার', 'নতুন ও পুরনো সব ফোন', '#4a148c', '#ffd93b', -44, 11.15, false);
    shopBoard('ঢাকা পোশাক ঘর', 'শাড়ি • পাঞ্জাবি • থ্রি-পিস', '#00695c', '#ffffff', 50, 11.15, false);
    // ----- v24: boards for the NEW stretches of the bigger map -----
    shopBoard('কারওয়ান বাজার সদর', 'সবজি • মাছ • মাংস', '#00695c', '#ffffff', -72, -11.15, true);
    shopBoard('তেজগাঁও চা ঘর', 'গরম চা • সিঙ্গাড়া', '#5b3a1a', '#ffe9a8', -88, -11.15, true);
    shopBoard('গুলিস্তান বাস টার্মিনাল', 'সব রুটের বাস এখানে', '#7a1f12', '#ffffff', 78, -11.15, true);
    shopBoard('বঙ্গবাজার মার্কেট', 'পোশাকের পাইকারি বাজার', '#ad1457', '#ffffff', 96, -11.15, true);
    shopBoard('নীলক্ষেত বই বাজার', 'পুরনো ও নতুন সব বই', '#0b5c42', '#ffd93b', -64, 11.15, false);
    shopBoard('জুতা ঘর', 'সব সাইজের জুতা পাইকারি দামে', '#4a148c', '#ffffff', 70, 11.15, false);
    shopBoard('ঢাকা মিষ্টান্ন ভাণ্ডার', 'মিষ্টি • দই • সন্দেশ', '#b54708', '#ffffff', 88, 11.15, false);
    shopBoard('ফার্মগেট মেট্রো স্টেশন', 'মেট্রো রেল • গেট ২', '#175cd3', '#ffffff', -100, 11.15, false);
    // ----- v24 landmarks: cheap boxes, big Dhaka identity -----
    // জাতীয় সংসদ ভবন — wide cream stepped block at the far west end
    var parl = new THREE.Group();
    box(16, 3.2, 9, 0xe8e0cc, 0, 1.6, 0, parl, 0.95);
    box(12, 2.6, 7.5, 0xded4bc, 0, 4.5, 0, parl, 0.95);
    box(8, 2.2, 6, 0xd4c8ac, 0, 6.9, 0, parl, 0.95);
    for(var pc=-6; pc<=6; pc+=2){ box(0.5, 3.2, 0.5, 0xcfc4a8, pc, 1.6, 4.7, parl, 0.9); }
    parl.position.set(-96, 0, -24); scene3.add(parl);
    // জাতীয় স্টেডিয়াম গেট — two pillars + signed beam at the far east end
    var gateSideM = mat(0x222222, 0.8);
    var gate = new THREE.Group();
    box(1.1, 5.2, 1.1, 0x8d6e63, -5.2, 2.6, 0, gate, 0.9);
    box(1.1, 5.2, 1.1, 0x8d6e63, 5.2, 2.6, 0, gate, 0.9);
    var gateFace = new THREE.MeshStandardMaterial({ map:shopTexture('জাতীয় স্টেডিয়াম', 'গুলিস্তান গেট', '#7a1f12', '#ffd93b'), roughness:0.7 });
    box(11.6, 1.5, 0.16, 0x222222, 0, 4.6, 0, gate, 0.8); // v46 beam back
    var gateBeam = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 1.5), gateFace);
    gateBeam.rotation.y = Math.PI; gateBeam.position.set(0, 4.6, -0.09); gate.add(gateBeam);
    shopBoards.push({ mesh:gateBeam, name:'জাতীয় স্টেডিয়াম', sub:'গুলিস্তান গেট', bg:'#7a1f12', fg:'#ffd93b', faceSouth:false });
    gate.position.set(98, 0, 12.2); scene3.add(gate);
    addCircleCollider(92.8, 12.2, 0.78, null, true); addCircleCollider(103.2, 12.2, 0.78, null, true);
    // ঢাকা বিশ্ববিদ্যালয় গেট — pillars + signed beam across the 2nd cross street
    var gate2 = new THREE.Group();
    box(1.0, 4.6, 1.0, 0x457b9d, -5.6, 2.3, 0, gate2, 0.9);
    box(1.0, 4.6, 1.0, 0x457b9d, 5.6, 2.3, 0, gate2, 0.9);
    var gate2Face = new THREE.MeshStandardMaterial({ map:shopTexture('ঢাকা বিশ্ববিদ্যালয়', 'শাহবাগ গেট', '#175cd3', '#ffffff'), roughness:0.7 });
    box(12.4, 1.4, 0.16, 0x222222, 0, 4.1, 0, gate2, 0.8); // v46 beam back
    var gate2Beam = new THREE.Mesh(new THREE.PlaneGeometry(12.4, 1.4), gate2Face);
    gate2Beam.rotation.y = Math.PI; gate2Beam.position.set(0, 4.1, -0.09); gate2.add(gate2Beam);
    shopBoards.push({ mesh:gate2Beam, name:'ঢাকা বিশ্ববিদ্যালয়', sub:'শাহবাগ গেট', bg:'#175cd3', fg:'#ffffff', faceSouth:false });
    gate2.position.set(MOR2_X, 0, 14.5); scene3.add(gate2);
    addCircleCollider(MOR2_X - 5.6, 14.5, 0.72, null, true); addCircleCollider(MOR2_X + 5.6, 14.5, 0.72, null, true);
    // ----- wall posters / hand-painted ad panels on the buildings -----
    function posterTexture(title, sub, bg, fg){
      var cv = document.createElement('canvas'); cv.width = 256; cv.height = 320;
      var pg = cv.getContext('2d');
      pg.fillStyle = bg; pg.fillRect(0,0,256,320);
      pg.strokeStyle = fg; pg.lineWidth = 10; pg.strokeRect(10,10,236,300);
      pg.fillStyle = fg; pg.textAlign = 'center'; pg.textBaseline = 'middle';
      pg.font = '900 44px "Hind Siliguri", sans-serif';
      var words = String(title).split(' ');
      words.forEach(function(w, wi){ pg.fillText(w, 128, 92 + wi * 52); });
      if(sub){ pg.font = '700 30px "Hind Siliguri", sans-serif'; pg.fillText(sub, 128, 92 + words.length * 52 + 8); }
      var pt = new THREE.CanvasTexture(cv);
      if(THREE.SRGBColorSpace) pt.colorSpace = THREE.SRGBColorSpace;
      return pt;
    }
    function posterPanel(title, sub, bg, fg, x, z, faceSouth){
      var ptex = posterTexture(title, sub, bg, fg);
      var pface = new THREE.MeshStandardMaterial({ map:ptex, roughness:0.85 });
      box(1.9, 2.4, 0.08, 0x333333, x, 1.55, z, scene3, 0.9); // v46 poster back
      var pm = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.4), pface);
      pm.position.set(x, 1.55, z + 0.05);
      pm.castShadow = false;
      scene3.add(pm);
    }
    posterPanel('হেলমেট পরো', 'জীবন বাঁচাও', '#ffc61a', '#17211a', -33, -11.05, true);
    posterPanel('ভর্তি চলছে', 'কোচিং সেন্টার', '#ffffff', '#175cd3', 24, -11.05, true);
    posterPanel('বাসা ভাড়া', 'যোগাযোগ: দোকানে', '#fff7d6', '#7a1f12', -49, 11.05, false);
    posterPanel('ঈদ কালেকশন', 'নতুন পোশাক এসেছে', '#ffe4e0', '#ad1457', 14, 11.05, false);
    // ----- fuchka cart (street life, south-east footpath) -----
    var fuchka = new THREE.Group();
    box(1.8, 0.12, 1.0, 0x8d6e63, 0, 0.82, 0, fuchka, 0.8);
    box(1.6, 0.5, 0.85, 0xe2725b, 0, 0.52, 0, fuchka, 0.7);
    var fPot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.42, 12), mat(0xb8bec6, 0.3, 0.8));
    fPot.position.set(-0.35, 1.1, 0); fPot.castShadow = true; fuchka.add(fPot);
    var fBowl = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), mat(0xffc61a, 0.5));
    fBowl.scale.y = 0.55; fBowl.position.set(0.42, 1.02, 0); fuchka.add(fBowl);
    [-0.6, 0.6].forEach(function(fwx){
      var fw = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.06, 12), mat(0x171717, 0.6));
      fw.rotation.x = Math.PI/2; fw.position.set(fwx, 0.27, 0.52); fuchka.add(fw);
      var fw2 = fw.clone(); fw2.position.z = -0.52; fuchka.add(fw2);
    });
    var fPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.7, 6), mat(0x3a3f44, 0.5));
    fPole.position.set(0, 1.65, 0); fuchka.add(fPole);
    var fUmb = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.45, 10), mat(0x2a9d8f, 0.7));
    fUmb.position.set(0, 2.55, 0); fUmb.castShadow = true; fuchka.add(fUmb);
    [[-0.9,0.85],[0,0.9],[0.9,0.85]].forEach(function(st){
      box(0.34, 0.34, 0.34, 0x175cd3, st[0], 0.17, st[1], fuchka, 0.7);
    });
    fuchka.position.set(44, 0, 8.9); fuchka.rotation.y = -0.35;
    scene3.add(fuchka);
    addBoxCollider(44, 8.9, 1.05, 0.70, -0.35);
    // ----- second tea stall with a bench (south footpath) -----
    var tea2 = new THREE.Group();
    box(2.2, 0.1, 1.1, 0x6d4c2f, 0, 0.95, 0, tea2, 0.8);
    box(2.0, 0.75, 0.9, 0x5b3a1a, 0, 0.5, -0.08, tea2, 0.85);
    [-1.0, 1.0].forEach(function(tpx){
      var tp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), mat(0x3a3f44, 0.5));
      tp.position.set(tpx, 1.1, 0.35); tp.castShadow = true; tea2.add(tp);
    });
    var teaRoof = box(2.5, 0.08, 1.3, 0x12805c, 0, 2.22, 0, tea2, 0.6); teaRoof.rotation.x = 0.12;
    var kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.3, 10), mat(0xb8bec6, 0.3, 0.8));
    kettle.position.set(-0.5, 1.16, 0); kettle.castShadow = true; tea2.add(kettle);
    [-0.05, 0.22, 0.49].forEach(function(cx2){
      var cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.09, 8), mat(0xffffff, 0.4));
      cup.position.set(cx2, 1.05, 0.18); tea2.add(cup);
    });
    box(1.9, 0.09, 0.42, 0x8d6e63, 0, 0.48, 1.05, tea2, 0.8); // bench seat
    box(1.9, 0.4, 0.07, 0x8d6e63, 0, 0.78, 1.24, tea2, 0.8);  // bench back
    tea2.position.set(-6, 0, 8.9); tea2.rotation.y = Math.PI;
    scene3.add(tea2);
    addBoxCollider(-6, 8.65, 1.25, 1.0, 0); // stall + bench
    scene3.userData.teaStallPos = { x:-6, z:8.9 };
    if(document.fonts && document.fonts.ready){
      document.fonts.ready.then(function(){
        // redraw shop boards once Hind Siliguri arrives so Bangla is crisp
        try{
          shopBoards.forEach(function(sb){
            var nt = shopTexture(sb.name, sb.sub, sb.bg, sb.fg);
            var faceMat = sb.mesh.material;
            if(faceMat){ faceMat.map = nt; if(faceMat.emissiveMap) faceMat.emissiveMap = nt; faceMat.needsUpdate = true; }
          });
        }catch(e){}
      });
    }
    // ----- metro rail pillars + elevated beam crossing the far end -----
    // Dhaka's metro is the skyline everyone recognises; simple grey pillars
    // and one beam give that feel with 10 cheap meshes.
    var pillarSpots = [];
    for(var mx=-104; mx<=104; mx+=16){
      pillarSpots.push(mx);
      addCircleCollider(mx, -14.5, 0.66, null, true); // metro pillar is solid
    }
    instanced(new THREE.CylinderGeometry(0.42, 0.5, 7.5, 10), pbrMat('concrete', 0.9, 2, 6),
      pillarSpots.map(function(px){ return { x:px, y:3.75, z:-14.5 }; }), scene3, true);
    instanced(new THREE.BoxGeometry(2.6, 0.5, 1.6), pbrMat('concrete', 0.9, 2, 1),
      pillarSpots.map(function(px){ return { x:px, y:7.6, z:-14.5 }; }), scene3, false);
    instanced(new THREE.CylinderGeometry(0.72, 0.85, 0.55, 12), pbrMat('concrete', 0.9, 2, 1),
      pillarSpots.map(function(px){ return { x:px, y:0.27, z:-14.5 }; }), scene3, true); // v45 pillar plinths
    box(216, 0.7, 2.2, 0x8a9199, 0, 8.15, -14.5, scene3, 0.9).castShadow = false;
    box(216, 0.9, 0.18, 0x175cd3, 0, 8.7, -13.35, scene3, 0.7).castShadow = false;
    // roadside hawker cart + umbrella near the junction (street life)
    var cart = new THREE.Group();
    box(1.7, 0.12, 0.95, 0x8d6e63, 0, 0.78, 0, cart, 0.8);
    box(1.5, 0.45, 0.8, 0xe9c46a, 0, 1.05, 0, cart, 0.7);
    [-0.6, 0.6].forEach(function(wx2){
      var cw = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 12), mat(0x171717, 0.6));
      cw.rotation.x = Math.PI/2; cw.position.set(wx2, 0.26, 0.5); cart.add(cw);
      var cw2 = cw.clone(); cw2.position.z = -0.5; cart.add(cw2);
    });
    var umbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.7, 6), mat(0x3a3f44, 0.5));
    umbPole.position.set(0, 1.6, 0); cart.add(umbPole);
    var umb = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.45, 10), mat(0xd92d20, 0.7));
    umb.position.set(0, 2.5, 0); umb.castShadow = true; cart.add(umb);
    cart.position.set(-14.5, 0, 8.9); cart.rotation.y = 0.5;
    scene3.add(cart);
    addBoxCollider(-14.5, 8.9, 0.95, 0.58, 0.5);
    // pothole patches + scattered paper on the asphalt (worn Dhaka road feel)
    [[-10,1.8],[12,-1.6],[26,2.2],[-34,-2.0],[44,1.4],[-62,1.8],[68,-1.8],[88,2.0],[-88,-1.4],[104,1.6]].forEach(function(ph){
      var hole = new THREE.Mesh(new THREE.CircleGeometry(0.55 + Math.random()*0.3, 12), mat(0x1c1f22, 1));
      hole.rotation.x = -Math.PI/2; hole.position.set(ph[0], 0.085, ph[1]); scene3.add(hole);
    });
    // ----- trees on sidewalks -----
    var treeSpots = [];
    for(var tx=-108; tx<=108; tx+=12){
      [-9.6, 9.6].forEach(function(tz){
        var treeX = tx + (tz>0 ? 3 : 0);
        if(Math.abs(treeX - MOR_X) < 7.5 || Math.abs(treeX - MOR2_X) < 7.5) return;
        // procedural variation: seeded scale/rotation per tree
        treeSpots.push({ x:treeX, z:tz, s:0.88 + srand()*0.3, ry:srand()*Math.PI*2,
          leaf:[0x3e7d3a,0x4a8a3f,0x35703a,0x559544][Math.floor(srand()*4)],
          trunk:[0x6d4c2f,0x7a5636,0x5f4229][Math.floor(srand()*3)] });
        addCircleCollider(treeX, tz, 0.34, null, true);
      });
    }
    instanced(new THREE.CylinderGeometry(0.09, 0.13, 1.1, 7),
      new THREE.MeshStandardMaterial({ color:0xffffff, roughness:1 }),
      treeSpots.map(function(t){ return { x:t.x, y:0.55*t.s, z:t.z, ry:t.ry, sx:t.s, sy:t.s, sz:t.s, color:t.trunk }; }), scene3, true);
    instanced(displaceGeo(new THREE.IcosahedronGeometry(0.85, 1), 0.20, 3), // v45 noise-displaced canopy
      // v45 fake SSS: sun-through-leaves emissive translucency
      new THREE.MeshStandardMaterial({ color:0xffffff, roughness:1, emissive:0x2e6b24, emissiveIntensity:0.22 }),
      treeSpots.map(function(t){ return { x:t.x, y:1.6*t.s, z:t.z, ry:t.ry, sx:t.s, sy:t.s, sz:t.s, color:t.leaf }; }), scene3, true);
    // v45 procedural modeling: two angled branches per tree, instanced
    var branchSpots = [];
    treeSpots.forEach(function(t){
      branchSpots.push({ x:t.x+0.22*t.s, y:1.15*t.s, z:t.z, rz:-0.7, ry:t.ry, sx:t.s, sy:t.s, sz:t.s, color:t.trunk });
      branchSpots.push({ x:t.x-0.20*t.s, y:1.25*t.s, z:t.z+0.1, rz:0.75, ry:t.ry+1.2, sx:t.s, sy:t.s, sz:t.s, color:t.trunk });
    });
    instanced(new THREE.CylinderGeometry(0.035, 0.055, 0.85, 6),
      new THREE.MeshStandardMaterial({ color:0xffffff, roughness:1 }), branchSpots, scene3, false);
    // ----- street lights -----
    var lampSpots = [];
    for(var lx=-96; lx<=96; lx+=24){
      [-6.6, 6.6].forEach(function(lz){
        if(Math.abs(lx - MOR_X) < 7.5 || Math.abs(lx - MOR2_X) < 7.5) return;
        lampSpots.push({ x:lx, z:lz });
        addCircleCollider(lx, lz, 0.26, null, true);
      });
    }
    instanced(new THREE.CylinderGeometry(0.05, 0.05, 3.4, 6), mat(0x3a3f44, 0.5, 0.6),
      lampSpots.map(function(l){ return { x:l.x, y:1.7, z:l.z }; }), scene3, true);
    instanced(new THREE.SphereGeometry(0.13, 8, 8),
      registerEmissive(new THREE.MeshStandardMaterial({ color:0xfff3b0, emissive:0xffdf6b, emissiveIntensity:1.1 })),
      lampSpots.map(function(l){ return { x:l.x, y:3.45, z:l.z }; }), scene3, false);
    // v44 bloom halo around every street lamp — one additive instanced sphere set
    instanced(new THREE.SphereGeometry(0.42, 10, 8),
      new THREE.MeshBasicMaterial({ color:0xffdf6b, transparent:true, opacity:0.16,
        blending:THREE.AdditiveBlending, depthWrite:false }),
      lampSpots.map(function(l){ return { x:l.x, y:3.45, z:l.z }; }), scene3, false, false);
    // ----- clouds drifting over the skyline -----
    var clouds = [];
    var cloudM = new THREE.MeshStandardMaterial({ color:0xffffff, roughness:1 });
    for(var ci=0; ci<7; ci++){
      var cloud = new THREE.Group();
      var puffs = 3 + Math.floor(Math.random()*2);
      for(var cp=0; cp<puffs; cp++){
        var puff = new THREE.Mesh(new THREE.SphereGeometry(1.1 + Math.random()*0.9, 10, 8), cloudM);
        puff.scale.y = 0.45;
        puff.position.set(cp*1.5 - puffs*0.7, Math.random()*0.3, Math.random()*0.6);
        cloud.add(puff);
      }
      cloud.position.set(-70 + ci*20 + Math.random()*6, 15 + Math.random()*5, -20 - Math.random()*14);
      cloud.userData.noCull = true; // drifts, so static culling must skip it
      if(IS_COARSE) cloud.visible = false; // v46: sky texture already has clouds
      scene3.add(cloud);
      (scene3.userData.lowFx = scene3.userData.lowFx || []).push(cloud);
      clouds.push(cloud);
    }
    scene3.userData.clouds = clouds;
    // ----- roadside billboard (Dhaka street furniture) -----
    var bb = new THREE.Group();
    [-1.9, 1.9].forEach(function(bx2){
      var bp = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 4.6, 6), mat(0x3a3f44, 0.5, 0.6));
      bp.position.set(bx2, 2.3, 0); bp.castShadow = true; bb.add(bp);
    });
    box(4.6, 1.7, 0.1, 0xffc61a, 0, 4.6, 0, bb, 0.6);
    box(4.3, 1.4, 0.12, 0x17211a, 0, 4.6, 0.01, bb, 0.6);
    box(3.4, 0.28, 0.13, 0xffc61a, 0, 4.85, 0.02, bb, 0.5);
    box(2.6, 0.28, 0.13, 0xffffff, 0, 4.35, 0.02, bb, 0.5);
    bb.position.set(-46, 0, -10.8);
    scene3.add(bb);
    addCircleCollider(-47.9, -10.8, 0.26, null, true); addCircleCollider(-44.1, -10.8, 0.26, null, true);
    // second billboard on the new east stretch (clone — no new geometry)
    var bb2 = bb.clone();
    bb2.position.set(76, 0, -10.8);
    scene3.add(bb2);
    addCircleCollider(74.1, -10.8, 0.26, null, true); addCircleCollider(77.9, -10.8, 0.26, null, true);
    // ----- a city bus that rolls through the far lane now and then -----
    var bus = new THREE.Group();
    box(6.4, 2.0, 1.7, 0x2a9d8f, 0, 1.55, 0, bus, 0.45);
    box(6.45, 0.55, 1.72, 0xe9c46a, 0, 1.15, 0, bus, 0.5);
    box(5.6, 0.7, 1.74, 0x9fd8ef, 0, 2.05, 0, bus, 0.15);
    box(0.5, 0.9, 1.74, 0x9fd8ef, 3.05, 1.85, 0, bus, 0.15);
    [[-2.3,-0.87],[2.3,-0.87],[-2.3,0.87],[2.3,0.87]].forEach(function(wp){
      var bw2 = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.16, 14), mat(0x171717, 0.6));
      bw2.rotation.x = Math.PI/2; bw2.position.set(wp[0], 0.48, wp[1]); bus.add(bw2);
    });
    contactDisc(bus, 0, 7.6, 2.6); // v45 AO under bus
    // v45 hard-surface bus: panel lines, vents, mirrors, plate, hubs
    for(var bpx=-2.4; bpx<=2.4; bpx+=1.2) detail(box(0.05, 1.7, 0.03, 0x1f7a6d, bpx, 1.5, 0.87, bus, 0.5));
    for(var bvx=0; bvx<4; bvx++) detail(box(0.5, 0.05, 0.03, 0x14524a, -2.7, 0.75 + bvx*0.14, 0.87, bus, 0.6));
    detail(box(0.3, 0.5, 0.08, 0x171717, 3.3, 1.95, 0.95, bus, 0.4));       // mirror R
    detail(box(0.3, 0.5, 0.08, 0x171717, 3.3, 1.95, -0.95, bus, 0.4));      // mirror L
    detail(box(0.06, 0.24, 0.7, 0xffffff, 3.24, 0.75, 0, bus, 0.5));        // plate
    detail(box(1.8, 0.34, 0.06, 0x0b5c42, 2.2, 2.62, 0.88, bus, 0.5));      // destination board
    [[-2.3,-0.87],[2.3,-0.87],[-2.3,0.87],[2.3,0.87]].forEach(function(wp){
      var bh2 = detail(new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.18, 10), mat(0xb8bec6, 0.3, 0.8)));
      bh2.rotation.x = Math.PI/2; bh2.position.set(wp[0], 0.48, wp[1]); bus.add(bh2);
    });
    bus.position.set(-125, 0, -4.6);
    bus.userData.noCull = true; // moving vehicle
    bus.traverse(function(o){ if(o.isMesh && o.material !== aoMaterial() && !o.userData.phoneDetail) o.castShadow = true; });
    scene3.add(bus);
    scene3.userData.bus = bus;
    // ----- check-post signboard (place name drawn on canvas) -----
    var signCanvas = document.createElement('canvas');
    signCanvas.width = 512; signCanvas.height = 128;
    signCtx = signCanvas.getContext('2d');
    signTexture = new THREE.CanvasTexture(signCanvas);
    if(THREE.SRGBColorSpace) signTexture.colorSpace = THREE.SRGBColorSpace;
    var sign = new THREE.Group();
    box(5.4, 1.35, 0.12, 0x0b5c42, 0, 3.1, 0, sign, 0.6).castShadow = true; // v46 board back
    var board = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.35),
      new THREE.MeshStandardMaterial({ map:signTexture, roughness:0.6 }));
    board.position.set(0, 3.1, 0.07); sign.add(board);
    [-2.2, 2.2].forEach(function(px){
      var p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.1, 6), mat(0x3a3f44, 0.5, 0.6));
      p.position.set(px, 1.55, 0); p.castShadow = true; sign.add(p);
    });
    sign.position.set(0, 0, -6.9);
    scene3.add(sign);
    addBoxCollider(0, -6.9, 2.75, 0.38, 0, null, true); // check-post board + posts
    drawSign(PLACES[0].name);
    if(document.fonts && document.fonts.ready){
      document.fonts.ready.then(function(){ drawSign(PLACES[placeIndex].name); });
    }

    // ----- sergeant -----
    var built = buildSergeant();
    sergeant = built.group; sgParts = built;
    sergeant.userData.noCull = true;
    sergeant.position.set(0, 0, 4.6);
    scene3.add(sergeant);

    // ----- PLACE IDENTITY (v28): one decoration group per place -----
    // Only the current place's group is visible (see applyPlace). Every
    // group is spread along the whole road, so the change is visible
    // wherever Mama patrols — cheap low-poly boxes/spheres only, ~20-40
    // meshes per group, one group visible at a time (light on cheap phones).
    function flowerBlob(x, y, z, color, parent){
      var f = new THREE.Mesh(new THREE.SphereGeometry(0.17, 6, 5), mat(color, 0.7));
      f.position.set(x, y, z); f.castShadow = false; parent.add(f); return f;
    }
    var placeGroups = [];
    // 0 — FARMGATE: footbridges over the road + green bus-stop shelters
    var gFarm = new THREE.Group();
    [-40, 65].forEach(function(bx){
      box(1.8, 0.35, 24, 0x8a9199, bx, 4.4, 0, gFarm, 0.9).castShadow = true; // deck
      box(1.8, 0.12, 24, 0x175cd3, bx, 4.62, 0, gFarm, 0.7);        // blue stripe
      box(0.7, 4.4, 0.7, 0x8a9199, bx, 2.2, -11.6, gFarm, 0.9).castShadow = true; // pillars
      box(0.7, 4.4, 0.7, 0x8a9199, bx, 2.2, 11.6, gFarm, 0.9).castShadow = true;
      addCircleCollider(bx, -11.6, 0.58, 0, true); addCircleCollider(bx, 11.6, 0.58, 0, true);
      box(1.8, 0.5, 0.08, 0x9aa0a6, bx, 4.85, -0.85, gFarm, 0.9);   // railings
      box(1.8, 0.5, 0.08, 0x9aa0a6, bx, 4.85, 0.85, gFarm, 0.9);
    });
    [[-72,-8.9],[-8,8.9],[30,-8.9],[88,8.9],[17,-8.9]].forEach(function(sp){ // +1 near spawn so Farmgate reads at the check-post
      var sh = new THREE.Group();
      box(3.2, 0.1, 1.5, 0x12805c, 0, 2.3, 0, sh, 0.6);              // green roof
      box(0.09, 2.3, 0.09, 0x3a3f44, -1.4, 1.15, 0.6, sh, 0.5);
      box(0.09, 2.3, 0.09, 0x3a3f44, 1.4, 1.15, 0.6, sh, 0.5);
      box(2.6, 0.09, 0.4, 0x8d6e63, 0, 0.48, 0.4, sh, 0.8);          // bench
      sh.position.set(sp[0], 0, sp[1]); gFarm.add(sh);
      addBoxCollider(sp[0], sp[1], 1.65, 0.62, 0, 0);
    });
    placeGroups.push(gFarm);
    // 1 — BIJOY SARANI: tall flag poles (Bangladesh flag) + roundabout planters
    var gBijoy = new THREE.Group();
    var flagSpots = [[-95,-8.9],[-60,8.9],[-38,-8.9],[5,8.9],[25,-8.9],[85,8.9],[-6,-8.9],[17,-8.9]];
    flagSpots.forEach(function(fp){ addCircleCollider(fp[0], fp[1], 0.26, 1, true); });
    instanced(new THREE.CylinderGeometry(0.06, 0.08, 4.6, 8), mat(0xe8e8e8, 0.5, 0.4),
      flagSpots.map(function(fp){ return { x:fp[0], y:2.3, z:fp[1] }; }), gBijoy, true);
    instanced(new THREE.BoxGeometry(1.15, 0.7, 0.04), mat(0x006a4e, 0.6),
      flagSpots.map(function(fp){ return { x:fp[0] + 0.6, y:4.15, z:fp[1] }; }), gBijoy, false);
    instanced(new THREE.CircleGeometry(0.19, 12),
      new THREE.MeshStandardMaterial({ color:0xf42a41, roughness:0.6, side:THREE.DoubleSide }),
      flagSpots.map(function(fp){ return { x:fp[0] + 0.6, y:4.15, z:fp[1] + (fp[1] < 0 ? 0.03 : -0.03),
        ry: fp[1] > 0 ? Math.PI : 0 }; }), gBijoy, false);
    [[-70,-8.9],[68,8.9]].forEach(function(pp){
      var pl = new THREE.Group();
      var base = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 0.5, 12), mat(0xb9b3a4, 1));
      base.position.y = 0.25; base.castShadow = true; pl.add(base);
      var bush = new THREE.Mesh(new THREE.SphereGeometry(1.15, 10, 8), mat(0x3e7d3a, 1));
      bush.scale.y = 0.7; bush.position.y = 0.95; bush.castShadow = true; pl.add(bush);
      flowerBlob(0.4, 1.45, 0.3, 0xe75480, pl);
      flowerBlob(-0.5, 1.4, -0.2, 0xffc61a, pl);
      pl.position.set(pp[0], 0, pp[1]); gBijoy.add(pl);
      addCircleCollider(pp[0], pp[1], 1.78, 1);
    });
    placeGroups.push(gBijoy);
    // 2 — SHAHBAGH: flower stalls with colourful flower blobs + buckets
    var gShah = new THREE.Group();
    var flowerCols = [0xe75480, 0xd92d20, 0xffc61a, 0xffffff, 0xad1457];
    var flowerSpots = [], bucketSpots = [];
    [[-85,-8.9,'#e75480'],[-48,8.9,'#f2c200'],[12,-8.9,'#e75480'],[72,8.9,'#f2c200'],[-6,-8.9,'#e75480']].forEach(function(fs, fi){ // last stall near spawn
      var st = new THREE.Group();
      box(2.4, 0.8, 1.1, 0x8d6e63, 0, 0.4, 0, st, 0.8);               // table
      var aw = box(2.8, 0.08, 1.5, parseInt(fs[2].slice(1), 16), 0, 2.1, 0, st, 0.6);
      aw.rotation.x = fs[1] < 0 ? 0.25 : -0.25;                        // awning
      box(0.08, 2.1, 0.08, 0x3a3f44, -1.2, 1.05, 0.6, st, 0.5);
      box(0.08, 2.1, 0.08, 0x3a3f44, 1.2, 1.05, 0.6, st, 0.5);
      flowerSpots.push({ x:fs[0]-0.7, y:0.95, z:fs[1], color:flowerCols[fi % 5] });
      flowerSpots.push({ x:fs[0], y:0.98, z:fs[1]+0.1, color:flowerCols[(fi + 2) % 5] });
      flowerSpots.push({ x:fs[0]+0.7, y:0.95, z:fs[1]-0.05, color:flowerCols[(fi + 4) % 5] });
      st.position.set(fs[0], 0, fs[1]); gShah.add(st);
      addBoxCollider(fs[0], fs[1], 1.38, 0.68, 0, 2);
    });
    [[-68,8.9],[-35,-8.9],[38,8.9],[95,-8.9],[17,-8.9]].forEach(function(bk, bi){
      bucketSpots.push({ x:bk[0], y:0.35, z:bk[1] });
      flowerSpots.push({ x:bk[0]-0.12, y:0.85, z:bk[1]+0.05, color:flowerCols[bi % 5] });
      flowerSpots.push({ x:bk[0]+0.14, y:0.88, z:bk[1]-0.08, color:flowerCols[(bi + 2) % 5] });
      addCircleCollider(bk[0], bk[1], 0.56, 2);
    });
    instanced(new THREE.CylinderGeometry(0.42, 0.34, 0.7, 10), mat(0x175cd3, 0.7), bucketSpots, gShah, true);
    instanced(new THREE.SphereGeometry(0.17, 6, 5),
      new THREE.MeshStandardMaterial({ color:0xffffff, roughness:0.7, emissive:0x8a3a52, emissiveIntensity:0.16 }), flowerSpots, gShah, false); // v45 petal SSS
    placeGroups.push(gShah);
    // 3 — GULISTAN: market stalls with awnings + crates + a footpath crowd
    var gGul = new THREE.Group();
    var crateSpots = [], crowdSpots = [];
    [[-78,-8.9,0xd92d20],[-35,8.9,0x175cd3],[18,-8.9,0xd92d20],[82,8.9,0x175cd3],[6,-8.9,0xd92d20]].forEach(function(ms){ // last stall near spawn
      var mk = new THREE.Group();
      box(2.4, 0.9, 1.1, 0x6d4c2f, 0, 0.45, 0, mk, 0.8);              // counter
      var aw2 = box(2.8, 0.08, 1.5, ms[2], 0, 2.15, 0, mk, 0.6);     // awning
      aw2.rotation.x = ms[1] < 0 ? 0.25 : -0.25;
      box(0.08, 2.15, 0.08, 0x3a3f44, -1.2, 1.07, 0.6, mk, 0.5);
      box(0.08, 2.15, 0.08, 0x3a3f44, 1.2, 1.07, 0.6, mk, 0.5);
      crateSpots.push({ x:ms[0]-0.6, y:1.1, z:ms[1], sx:0.5, sy:0.4, sz:0.5, color:0xc9a227 });
      crateSpots.push({ x:ms[0]+0.55, y:1.08, z:ms[1]+0.1, sx:0.45, sy:0.35, sz:0.45, color:0x8d6e63 });
      mk.position.set(ms[0], 0, ms[1]); gGul.add(mk);
      addBoxCollider(ms[0], ms[1], 1.38, 0.68, 0, 3);
    });
    [[-95,8.9],[-62,-8.9],[-8,8.9],[8,-8.9],[33,8.9],[70,-8.9],[92,8.9],[104,-8.9],[-6,-8.9],[16,-8.9]].forEach(function(cp, ci){
      crowdSpots.push({ x:cp[0], z:cp[1], color:SHIRTS[ci % SHIRTS.length] });
      addCircleCollider(cp[0], cp[1], 0.34, 3);
    });
    instanced(new THREE.BoxGeometry(1,1,1),
      new THREE.MeshStandardMaterial({ color:0xffffff, roughness:0.8 }), crateSpots, gGul, false);
    instanced(new THREE.CylinderGeometry(0.17, 0.19, 0.78, 8),
      new THREE.MeshStandardMaterial({ color:0xffffff, roughness:0.8 }),
      crowdSpots.map(function(c){ return { x:c.x, y:0.39, z:c.z, color:c.color }; }), gGul, true);
    instanced(new THREE.SphereGeometry(0.12, 8, 8), mat(0xb07a45, 0.6),
      crowdSpots.map(function(c){ return { x:c.x, y:0.9, z:c.z }; }), gGul, false);
    placeGroups.push(gGul);
    placeGroups.forEach(function(pg, pgi){
      pg.visible = (pgi === 0);
      scene3.add(pg);
    });
    scene3.userData.placeGroups = placeGroups;

    // ----- v45 AO: contact discs under every solid prop, instanced from
    // the collider lists (place discs live in their place group, so they
    // show/hide with the decorations). + building-base and curb strips.
    aoDiscsFor(colliders, scene3);
    placeGroups.forEach(function(pg, pgi){ aoDiscsFor(placeColliders[pgi], pg); });
    aoStrip(scene3, 230, 2.0, 0, 0.135, -11.7, true);   // north building bases
    aoStrip(scene3, 230, 2.0, 0, 0.135,  11.7, false);  // south building bases
    aoStrip(scene3, 230, 0.9, 0, 0.09, -6.35, false);   // north curb crevice
    aoStrip(scene3, 230, 0.9, 0, 0.09,  6.35, true);    // south curb crevice
    addSkyDome();       // v45 HDRI-style sky + environment light
    initParticles();    // v45 pooled particles
    addLightShafts();   // v45 fake volumetric sun shafts
    addFoliageAndWater(); // v45 instanced foliage + puddles
    // v45 dynamic lights: exactly 2 pooled point lights, no shadows —
    // a warm fill that follows Mama and a flash for catch/wrong
    var mamaLight = new THREE.PointLight(0xffe6b8, 6, 11, 1.8);
    mamaLight.position.set(0, 3.2, 4.6); scene3.add(mamaLight);
    scene3.userData.mamaLight = mamaLight;
    var flashLight = new THREE.PointLight(0xffc61a, 0, 13, 1.6);
    flashLight.position.set(0, 2.4, 0); scene3.add(flashLight);
    scene3.userData.flashLight = flashLight;
    addBreakablePots(); // v45 fracture props
    buildCullRegistry(); // v46: hide far static detail, see below

    groundReady = true;
    resizeGL();
    return true;
  }

  function resizeGL(){
    if(!renderer || !camera) return;
    var w = glWrap.clientWidth || 300, h = glWrap.clientHeight || 420;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // portrait phones get a wider field of view so the road ahead and the
    // bikes on both sides stay visible — the "ratio" fix for phone play
    camera.fov = camera.aspect < 0.8 ? 74 : (camera.aspect < 1.2 ? 66 : 58);
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resizeGL);
  // ---------- mobile Chrome URL bar (v31) ----------
  // 100dvh alone still jumps when Chrome's address bar hides/shows, and
  // 100svh leaves the small-viewport gap forever. Measure the REAL visible
  // height (visualViewport when available, else innerHeight) and pin the
  // app to it with --app-h, so the game uses the full visible height and
  // does not jump when the URL bar hides or shows.
  function fitAppHeight(){
    var h = 0;
    try{ if(window.visualViewport && window.visualViewport.height) h = window.visualViewport.height; }catch(e){}
    if(!h) h = window.innerHeight || 0;
    if(h > 0){ var hv = Math.round(h) + 'px'; if(document.documentElement.style.getPropertyValue('--app-h') !== hv) document.documentElement.style.setProperty('--app-h', hv); }
  }
  requestAnimationFrame(fitAppHeight);
  window.addEventListener('resize', fitAppHeight);
  window.addEventListener('orientationchange', function(){ setTimeout(fitAppHeight, 120); });
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize', function(){ fitAppHeight(); resizeGL(); });
    window.visualViewport.addEventListener('scroll', fitAppHeight);
  }
  function applyPixScale(){
    if(!renderer) return;
    var cap = IS_COARSE ? 1.15 : 1.75; // v46
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap) * pixScale);
    resizeGL();
  }

  // ---------- floating HTML labels over the 3D view ----------
  var labels = []; // {el, obj|pos, yOff, until, float}
  function addLabel(objOrPos, yOff, text, cls, dur, isFloat, color){
    var el = document.createElement('div');
    el.className = isFloat ? 'float-score' : ('tag3d' + (cls ? ' ' + cls : ''));
    el.textContent = text;
    if(color) el.style.color = color;
    labelsEl.appendChild(el);
    // v43: measure ONCE here — reading offsetWidth/Height for every
    // label every frame forced layout and stuttered on cheap phones
    var lw0 = el.offsetWidth || 120, lh0 = el.offsetHeight || 64;
    labels.push({ el:el, lw:lw0, lh:lh0, obj:(objOrPos && objOrPos.isObject3D) ? objOrPos : null,
                  pos:(objOrPos && objOrPos.isVector3) ? objOrPos.clone() : null,
                  yOff:yOff, until:performance.now() + dur, born:performance.now(), isFloat:!!isFloat });
  }
  var _v = null;
  var _placedSpeech = [];
  function updateLabels(now){
    if(!_v && typeof THREE !== 'undefined') _v = new THREE.Vector3();
    if(!_v) return;
    var placedSpeech = _placedSpeech; placedSpeech.length = 0; // reused, no per-frame alloc
    var w = glWrap.clientWidth, h = glWrap.clientHeight;
    for(var i=labels.length-1; i>=0; i--){
      var L = labels[i];
      if(now > L.until){ L.el.remove(); labels.splice(i,1); continue; }
      if(L.obj) _v.copy(L.obj.position); else _v.copy(L.pos);
      _v.y += L.yOff;
      if(L.isFloat) _v.y += (now - L.born) / 850 * 1.1; // rise while alive
      _v.project(camera);
      if(_v.z > 1){ L.el.style.display = 'none'; continue; }
      L.el.style.display = '';
      // clamp inside the 3D view: labels are anchored by their bottom edge
      // (translate -100%) and centered (translate -50%), so the anchor must
      // sit at least one full label height below the top and half a label
      // width inside each side — fixed 64px/72px guesses still cut wide
      // 3-line speech bubbles. Use the element's own size instead.
      var lh = L.lh || 64;
      var lw = L.lw || 120;
      var lx = (_v.x*0.5+0.5)*w, ly = (-_v.y*0.5+0.5)*h;
      lx = Math.max(lw/2 + 6, Math.min(w - lw/2 - 6, lx));
      ly = Math.max(lh + 10, Math.min(h-8, ly));
      // speech bubbles used to pile on the same top-centre spot and clip
      // each other: stack them apart vertically when they would overlap
      if(L.el.classList.contains('speech-tag')){
        for(var si=0; si<placedSpeech.length; si++){
          var P = placedSpeech[si];
          var overlapX = lx - lw/2 < P.right && lx + lw/2 > P.left;
          var overlapY = ly - lh < P.bottom && ly > P.top;
          if(overlapX && overlapY){ ly = Math.min(h-8, P.bottom + lh + 8); }
        }
        placedSpeech.push({ left: lx - lw/2, right: lx + lw/2, top: ly - lh, bottom: ly });
      }
      L.el.style.transform = 'translate(' + lx.toFixed(1) + 'px,' + ly.toFixed(1) + 'px) translate(-50%,-100%)';
      if(L.isFloat){
        var t = (now - L.born) / 850;
        L.el.style.opacity = String(Math.max(0, 1 - t));
      }
    }
  }
  function clearLabels(){
    labels.forEach(function(L){ L.el.remove(); });
    labels = [];
  }

  // =====================================================================
  //  GAME LOGIC
  // =====================================================================
  var sgPos = null;      // THREE.Vector3 for sergeant
  var sgAngle = Math.PI; // facing (PI = towards -z, away from the start camera)
  var camYaw = Math.PI;  // smoothed camera yaw — trails sgAngle so the camera stays behind Mama
  var walkPhase = 0;
  var sgSpeed = 0;       // smoothed forward speed (ramps up/down, car-feel)
  var sgTurnVel = 0;     // smoothed turn rate — turning itself eases in/out
  var sgLean = 0;        // smoothed body lean into a turn
  var sgSwing = 0;       // smoothed walk-swing amplitude (legs settle, never snap)
  var drive = { left:false, right:false, fwd:false, back:false }; // phone drive buttons

  function spawnBike(opts){
    if(!groundReady) return;
    opts = opts || {};
    var lane = (opts.lane!=null ? opts.lane : (Math.random() < 0.5 ? 0 : 1));
    var hasHelmet = (opts.hasHelmet!=null ? opts.hasHelmet : Math.random() < 0.5);
    var rr = Math.random();
    var riders = (opts.riders!=null ? opts.riders : (rr < 0.30 ? 3 : (rr < 0.62 ? 2 : 1)));
    var color = BIKE_COLORS[Math.floor(Math.random()*BIKE_COLORS.length)];
    var dir = lane===0 ? 1 : -1;
    var mag = (opts.speedMag!=null ? opts.speedMag : Math.min(12.6, 6.8 + Math.random()*2.6 + Math.min(2.2, elapsed*0.035) + PLACES[placeIndex].speedBonus * 0.55));
    var speed = mag * dir;
    var built = buildBikeMesh(color, hasHelmet, riders);
    var x;
    if(opts.x != null){ x = opts.x; }
    else {
      // v24 bigger map: spawn RELATIVE to Mama (24-36 units away in the
      // bike's travel direction) so patrol density feels the same
      // everywhere on the long road — he never walks a minute to find
      // the next bike, and the compass always has a reachable target.
      var baseX = sgPos ? sgPos.x : 0;
      var off = 24 + Math.random()*12;
      x = dir===1 ? baseX - off : baseX + off;
      if(x < -108) x = baseX + off;
      if(x > 108) x = baseX - off;
      x = Math.max(-110, Math.min(110, x));
    }
    built.group.position.set(x, 0, lane===0 ? -2.8 : 2.8);
    built.group.rotation.y = dir===1 ? 0 : Math.PI;
    scene3.add(built.group);
    var bike = { group:built.group, hit:built.hit, marker:built.marker, x:x, z:(lane===0 ? -2.8 : 2.8), speed:speed, curSpeed:0,
                 dir:dir, axis:'ew', hasHelmet:hasHelmet, riders:riders, stopped:false, id:nextId++, farCooldown:0, fade:1, minDist:9999 };
    built.hit.userData.bike = bike;
    bike.brakeMat = built.brakeMat; bike.laneOff = 0; bike.laneTarget = 0; bike.overtakeT = 0;
    bikes.push(bike);
    return bike;
  }
  function spawnOpeningBikes(){
    // First 30 seconds fix: 2 bikes CLOSE to Mama (about 16-19m away, 1 world unit = 1.6m)
    // One violator (no helmet, 1 rider) coming from the west, one legal (helmet, 2 riders) from the east.
    // Mama starts at (0,4.6) facing -z, so both are visible / reachable in seconds.
    // They roll in SLOWLY (speedMag ~4.4, about half the normal pace) so the
    // player gets a real 2-3 seconds to READ the heads — big helmet vs black
    // hair, and count 1 vs 2 riders — before deciding, instead of guessing
    // at a bike flashing past in one second.
    spawnBike({ lane:0, hasHelmet:false, riders:1, x:-10.2, speedMag:4.4 });
    spawnBike({ lane:1, hasHelmet:true, riders:2, x:10.5, speedMag:4.2 });
  }
  // Cross traffic for the 4-way mor: bikes roll along the cross street
  // (north–south), in the left-hand lane just like Dhaka traffic. Same
  // mesh, same 2 rules, same catch logic — only the axis differs.
  function spawnCrossBike(fixedMorX){
    if(!groundReady) return;
    var dirZ = Math.random() < 0.5 ? 1 : -1;   // +1 travels towards +z
    var hasHelmet = Math.random() < 0.5;
    var rr = Math.random();
    var riders = rr < 0.30 ? 3 : (rr < 0.62 ? 2 : 1);
    var color = BIKE_COLORS[Math.floor(Math.random()*BIKE_COLORS.length)];
    var mag = Math.min(11.5, 6.4 + Math.random()*2.4 + PLACES[placeIndex].speedBonus * 0.5);
    var built = buildBikeMesh(color, hasHelmet, riders);
    var morX = (fixedMorX != null) ? fixedMorX : (Math.random() < 0.5 ? MOR_X : MOR2_X);   // either mor gets cross traffic
    var laneX = dirZ === 1 ? morX + 2.6 : morX - 2.6;   // left-hand traffic
    var z = dirZ === 1 ? -44 : 44;
    built.group.position.set(laneX, 0, z);
    built.group.rotation.y = dirZ === 1 ? -Math.PI/2 : Math.PI/2;
    scene3.add(built.group);
    var bike = { group:built.group, hit:built.hit, marker:built.marker, x:laneX, z:z, speed:mag * dirZ, curSpeed:0,
                 dir:dirZ, dirZ:dirZ, axis:'ns', hasHelmet:hasHelmet, riders:riders, stopped:false, id:nextId++, farCooldown:0, fade:1, passedStop:false, minDist:9999 };
    built.hit.userData.bike = bike;
    bike.brakeMat = built.brakeMat; bike.laneOff = 0; bike.laneTarget = 0; bike.overtakeT = 0;
    bikes.push(bike);
  }
  // ----- the mor light: cross bikes may roll only on green -----
  // Phases: 0 = red, 1 = green, 2 = yellow. On red/yellow a cross bike
  // glides to its stop line and waits; once its nose is past the line it
  // keeps going (no slamming the brakes inside the junction).
  function crossTargetSpeed(b){
    var tl = scene3 ? scene3.userData.trafficLight : null;
    if(!tl || tl.phase === 1 || b.passedStop) return b.speed;
    var stopZ = b.dirZ === 1 ? -9.6 : 9.6;
    var gap = (stopZ - b.z) * b.dirZ;   // distance left to the stop line
    if(gap <= 0.02){ b.passedStop = true; return b.speed; }
    if(gap > 8) return b.speed;
    return b.speed * Math.max(0, (gap - 0.15) / 8);
  }
  function crossBikeInJunction(){
    for(var i=0;i<bikes.length;i++){
      var b = bikes[i];
      if(b.axis === 'ns' && !b.stopped && Math.abs(b.z) < 8.5) return true;
    }
    return false;
  }
  function removeBike(bike){
    if(bike.group && bike.group.parent) bike.group.parent.remove(bike.group);
    if(chaseBike === bike) chaseBike = null;
    bikes = bikes.filter(function(b){ return b.id!==bike.id; });
  }
  function distToSergeant(bike){
    var dx = bike.group.position.x - sgPos.x;
    var dz = bike.group.position.z - sgPos.z;
    return Math.sqrt(dx*dx + dz*dz);
  }

  // The rider hands the fine over: a green banknote flies from the bike
  // to Mama's hand. Purely visual — the 500 taka is already counted.
  function spawnMoneyNote(fromPos){
    if(!scene3 || typeof THREE === 'undefined') return;
    var note = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.22),
      new THREE.MeshBasicMaterial({ color:0x2f9e44, side:THREE.DoubleSide }));
    // white centre stripe so it reads as a banknote, not a leaf
    var stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.10, 0.22),
      new THREE.MeshBasicMaterial({ color:0xd3f9d8, side:THREE.DoubleSide }));
    stripe.position.z = 0.002; note.add(stripe);
    var catchGlow = glowSprite(0x7be495, 1.1, 0.5); // v44 catch flash bloom
    note.add(catchGlow);
    note.position.copy(fromPos); note.position.y = 1.15;
    scene3.add(note);
    moneyAnims.push({ mesh:note, t:0, from:fromPos.clone() });
  }
  function updateMoney(dt){
    for(var i=moneyAnims.length-1; i>=0; i--){
      var m = moneyAnims[i];
      m.t += dt * 1.6;
      if(m.t >= 1 || !sgPos){
        if(m.mesh.parent) m.mesh.parent.remove(m.mesh);
        moneyAnims.splice(i,1); continue;
      }
      var targetX = sgPos.x, targetZ = sgPos.z;
      m.mesh.position.x = m.from.x + (targetX - m.from.x) * m.t;
      m.mesh.position.z = m.from.z + (targetZ - m.from.z) * m.t;
      m.mesh.position.y = 1.15 + Math.sin(m.t * Math.PI) * 0.55;
      m.mesh.rotation.y += dt * 9; m.mesh.rotation.x = Math.sin(m.t * 6) * 0.5;
    }
  }

  function onCatchBike(bike){
    compactHint(); // v42: player has it — shrink the hint bar
    if(!playing || bike.stopped) return;
    if(distToSergeant(bike) > CATCH_RANGE){
      chaseBike = bike; // sergeant runs after it himself
      if(bike.farCooldown > 0) return;
      bike.farCooldown = 0.9;
      addLabel(bike.group, 2.6, 'মামা দূরে! কাছে যাও', 'far-tag', 700);
      addLabel(bike.group.position.clone(), 3.1, 'কাছে যাও!', null, 800, true, '#b54708');
      return;
    }
    if(chaseBike === bike) chaseBike = null;
    bike.stopped = true;
    if(isViolator(bike)){
      caught += 1; fine += 500;
      streak += 1; if(streak > bestStreak) bestStreak = streak;
      // RANK (v28): lifetime catches grow on every violator catch; a new
      // rank mid-game gets a gold banner + jingle right away.
      var _rankBefore = rankForLifetime(loadLifetime());
      var _life = _rankBefore.total + 1; saveLifetime(_life);
      var _rankAfter = rankForLifetime(_life);
      if(_rankAfter.idx > _rankBefore.idx){
        rankUpThisGame = _rankAfter.t;
        showRankBanner(_rankAfter);
        sfxJingle();
        addLabel(sergeant, 3.0, 'নতুন পদবি: ' + _rankAfter.t + '!', 'whistle-tag', 1400);
      }
      // DAILY CHALLENGE (v27): today's total + best streak grow live
      dailyState.caught += 1;
      if(streak > dailyState.streakBest) dailyState.streakBest = streak;
      saveDaily(dailyState);
      dailyCheckDone(true);
      // JAM MISSION (v27): only violators caught NEAR the jammed mor count
      if(jamActive && Math.abs(bike.group.position.x - jamMorX) <= 20 && Math.abs(bike.group.position.z) <= 12){
        jamCaught++;
        renderJamBanner();
        if(jamCaught >= JAM_TARGET) endJam(true);
      }
      armRaise = 1;
      // v31: voices queue in order — whistle, then Mama's catch shout,
      // then the streak line, then the rider's excuse, then Mama's reply.
      // The queue starts each line only when the previous one really ends.
      // v33: a new catch interrupts the previous bike's voices at once,
      // so the whistle + new lines are heard immediately, never delayed.
      stopVoiceQueue();
      playVoiceSlot('whistle_blow');
      playVoiceSlot('catch_shout');
      if(streak === 3) playVoiceSlot('streak_form');
      else if(streak > 3) sfxStreakSting();
      try{ if(navigator.vibrate) navigator.vibrate(35); }catch(e){}
      renderHUD();
      checkPlaceAdvance();
      // DUTY SHIFT (v29): reaching the target WINS the shift right away —
      // the player must not wait out the rest of the 90 seconds.
      if(gameMode === 'shift' && caught >= SHIFT_TARGET){
        sfxJingle();
        setTimeout(function(){ if(playing) gameOver(); }, 900);
      }
      bike.marker.visible = false;
      spawnMoneyNote(bike.group.position.clone());
      burst(bike.group.position.x, 1.3, bike.group.position.z, 26,
        [0xffc61a,0xffe27a,0x7be495,0xffffff], 1.7, 2.6, 0.85, 3.2); // v45 golden catch burst
      flashAt(bike.group.position.x, bike.group.position.z, 0xffc61a, 42); // v45 dynamic flash
      // tell the player WHY this bike was a catch, so the 2nd rule is learned
      var reason = bike.riders >= 3
        ? (bike.hasHelmet ? '৩ জন এক বাইকে! চালান ৫০০' : 'হেলমেট নেই + ৩ জন! চালান ৫০০')
        : 'হেলমেট নেই! চালান ৫০০';
      addLabel(bike.group, 2.6, 'টাকা দিয়ে দিলো! ' + reason, '', 800);
      addLabel(bike.group.position.clone(), 3.2, '+৫০০ টাকা', null, 850, true);
      addLabel(sergeant, 2.3, 'বাঁশি! থামো!', 'whistle-tag', 650);
      // the caught rider pleads a funny excuse, Mama answers — random pair
      // (3-rider bikes get the 3-rider excuses, helmet-less ones the old ones)
      var exPool = bike.riders >= 3 ? THREE_EXCUSES : EXCUSES;
      var exIdx = Math.floor(Math.random()*exPool.length);
      var exPair = exPool[exIdx];
      markDiarySeen((bike.riders >= 3 ? 't' : 'h') + exIdx);
      sfxComedy();
      playVoiceSlot(bike.riders >= 3 ? 'excuse_three_brothers' : (Math.random() < 0.5 ? 'excuse_home' : 'excuse_5min'));
      if(bike.riders >= 3) playVoiceSlot('uncle_three_bikes');
      addLabel(bike.group, 3.35, 'রাইডার: ' + exPair.rider, 'speech-tag', 2400);
      addLabel(sergeant, 3.05, 'মামা: ' + exPair.reply, 'speech-tag', 2400);
      suppressNwUntil = performance.now() + 2600;
      if(dhakaMomentEl) dhakaMomentEl.classList.remove('show');
      if([3,5,7,10,15,20].indexOf(streak) >= 0){
        addLabel(sergeant, 3.0, 'ধারাবাহিক ×' + bn(streak) + '!', 'whistle-tag', 850);
      }
    } else {
      hearts -= 1; wrong += 1; streak = 0;
      burst(bike.group.position.x, 1.2, bike.group.position.z, 14,
        [0xd92d20,0xff8a7a], 0.9, 1.1, 0.6, 1.2); // v45 wrong-whistle red puff
      flashAt(bike.group.position.x, bike.group.position.z, 0xff4a3a, 30);
      sfxBuzz();
      stopVoiceQueue(); // v33: wrong-whistle line is immediate too
      playVoiceSlot('wrong_helmet');
      try{ if(navigator.vibrate) navigator.vibrate([70, 40, 70]); }catch(e){}
      renderHUD();
      addLabel(bike.group, 2.6, 'ভুল! এই বাইক বৈধ — হেলমেট আছে, ' + bn(bike.riders) + ' জনই আছে', 'wrong-tag', 750);
      try{ var llIdx = Math.floor(Math.random()*LEGAL_LINES.length); var ll = LEGAL_LINES[llIdx]; markDiarySeen('l' + llIdx); addLabel(bike.group, 3.35, 'রাইডার: ' + ll, 'speech-tag', 2100); addLabel(sergeant, 3.05, 'মামা: সরি ভাই, চোখে ধুলো গেছিল!', 'speech-tag', 2100); suppressNwUntil = performance.now() + 2400; if(dhakaMomentEl) dhakaMomentEl.classList.remove('show'); }catch(e){}
      addLabel(bike.group.position.clone(), 3.2, '-১ হার্ট', null, 850, true, '#d92d20');
      flashRed.classList.remove('on'); void flashRed.offsetWidth; flashRed.classList.add('on');
      setTimeout(function(){ if(bike.group.parent) removeBike(bike); }, 600);
      if(hearts <= 0){ setTimeout(gameOver, 550); }
      return;
    }
    // caught bike fades out shortly after
    setTimeout(function(){ bike.fadeOut = true; }, 620);
  }

  function whistleCatch(){
    if(!playing || paused) return;
    var best = null, bestD = 1e9;
    for(var i=0;i<bikes.length;i++){
      var b = bikes[i];
      if(b.stopped) continue;
      var d = distToSergeant(b);
      if(d < bestD){ bestD = d; best = b; }
    }
    if(best && bestD <= CATCH_RANGE){ onCatchBike(best); }
    else {
      armRaise = Math.max(armRaise, 0.7); sfxPeep();
      addLabel(sergeant, 2.3, 'কেউ কাছে নেই!', 'far-tag', 650);
    }
  }
  // PHONE FIX (v18): fire on pointerdown, NOT click. A tap only becomes a
  // "click" if the finger lifts on the very same element — on a pulsing
  // button under a moving thumb that often fails silently. pointerdown
  // fires the instant the finger touches; a timestamp guard keeps the
  // trailing click (or keyboard activation) from double-firing.
  var whistleGuardUntil = 0;
  function fireWhistle(){
    var nowMs = performance.now();
    if(nowMs < whistleGuardUntil) return;
    whistleGuardUntil = nowMs + 400;
    whistleCatch(); // catch feedback (sound + vibration + money) happens inside
    // drop focus so a later Space press is a whistle, not a re-click of
    // this button (which would double-fire and steal WASD focus)
    if(btnWhistle && btnWhistle.blur) btnWhistle.blur();
  }
  // The old bottom-bar whistle button was removed (v23): on phone the
  // floating button above the bike's head is the whistle, on PC Space is.
  // btnWhistle is null now, so these listeners simply never attach.
  if(btnWhistle){
    btnWhistle.addEventListener('pointerdown', function(e){
      e.preventDefault();
      fireWhistle();
    });
    btnWhistle.addEventListener('click', fireWhistle);
  }
  // Floating whistle above the rider's head (phone-first): appears when
  // Mama is within challan range of ANY bike — helmet or not. The button
  // never gives the answer away: the player must read the rider's head
  // first, because whistling a helmeted rider costs a heart.
  if(btnNearWhistle){
    // PHONE FIX (v18): this button MOVES with the bike every frame, so by
    // the time the finger lifts it has slid away from under the finger
    // and the click event never fires — the #1 reason "the whistle button
    // does nothing" on phones. Fire on pointerdown instead: the challan
    // is cut the instant the finger touches, wherever the button slides
    // afterwards. The guard stops the trailing click double-firing.
    var nearGuardUntil = 0;
    function fireNearWhistle(){
      var nowMs = performance.now();
      if(nowMs < nearGuardUntil) return;
      nearGuardUntil = nowMs + 400;
      if(nearWhistleBike && !nearWhistleBike.stopped) onCatchBike(nearWhistleBike);
      else whistleCatch();
      if(btnNearWhistle.blur) btnNearWhistle.blur();
    }
    btnNearWhistle.addEventListener('pointerdown', function(e){
      e.preventDefault(); e.stopPropagation();
      fireNearWhistle();
    });
    btnNearWhistle.addEventListener('click', function(e){
      e.stopPropagation();
      fireNearWhistle();
    });
  }
  function hideNearWhistle(){
    nearWhistleBike = null;
    if(btnNearWhistle) btnNearWhistle.classList.remove('show');
  }

  // ---------- input: keyboard ----------
  // Use e.code (physical key position), NOT e.key: with a Bengali keyboard
  // layout active, e.key for the W key is not "w" at all — that is why WASD
  // silently failed while the arrow keys worked. e.code is layout-proof.
  var keys = {};
  function codeOf(e){ return e.code || ''; }
  document.addEventListener('keydown', function(e){
    var code = codeOf(e);
    if(code) keys[code] = true;
    // fallback for browsers without code
    if(e.key && e.key.length === 1) keys['Key' + e.key.toUpperCase()] = true;
    if(playing && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].indexOf(code) >= 0) e.preventDefault();
    if(playing && code === 'Space' && !e.repeat) whistleCatch();
  });
  document.addEventListener('keyup', function(e){
    var code = codeOf(e);
    if(code) keys[code] = false;
    if(e.key && e.key.length === 1) keys['Key' + e.key.toUpperCase()] = false;
  });
  function keyDown(code){ return !!keys[code]; }
  // if the window loses focus mid-keypress the keyup never arrives and Mama
  // would keep walking forever — clear all movement input on blur
  window.addEventListener('blur', function(){
    keys = {};
    clearDrive();
  });
  function clearDrive(){
    drive.left = drive.right = drive.fwd = drive.back = false;
    if(typeof joyTurn !== 'undefined'){ joyTurn = 0; joyThrust = 0; }
    var kn1 = document.getElementById('joyTurnKnob'), kn2 = document.getElementById('joyMoveKnob');
    if(kn1) kn1.style.transform = 'translate(0px,0px)';
    if(kn2) kn2.style.transform = 'translate(0px,0px)';
    var act = document.querySelectorAll('.drive-btn.active');
    for(var i=0;i<act.length;i++) act[i].classList.remove('active');
  }

  // ---------- input: car-style drive buttons (phone) ----------
  // Each button tracks its own pointer, so সামনে + বাম can be held together
  // (drive while turning) — real multi-touch, like a car game.
  function bindDrive(id, prop){
    var el = document.getElementById(id);
    if(!el) return;
    el.addEventListener('pointerdown', function(e){
      e.preventDefault(); e.stopPropagation();
      drive[prop] = true; el.classList.add('active');
      chaseBike = null; // manual control wins over auto-chase
      try{ el.setPointerCapture(e.pointerId); }catch(err){}
    });
    function off(e){
      if(e) e.stopPropagation();
      drive[prop] = false; el.classList.remove('active');
    }
    el.addEventListener('pointerup', off);
    el.addEventListener('pointercancel', off);
    el.addEventListener('lostpointercapture', function(){ off(null); });
    el.addEventListener('contextmenu', function(e){ e.preventDefault(); });
  }
  bindDrive('btnTurnLeft', 'left');
  bindDrive('btnTurnRight', 'right');
  bindDrive('btnFwd', 'fwd');
  bindDrive('btnBack', 'back');

  // ---------- settings: button vs joystick control (v31) ----------
  // Free Fire style: LEFT joystick turns Mama, RIGHT joystick drives
  // forward/back. Buttons stay the DEFAULT — joystick is an extra option
  // in Settings, saved on this phone (localStorage), so the player's
  // choice survives closing the game.
  var CONTROL_KEY = 'sergeantMamaControlV1';
  var controlMode = 'buttons';
  var joyTurn = 0, joyThrust = 0; // -1..1 analog values from the joysticks
  function loadControlMode(){
    try{ var m = localStorage.getItem(CONTROL_KEY); if(m === 'joystick' || m === 'buttons') return m; }catch(e){}
    return 'buttons';
  }
  function applyControlMode(){
    var appEl = document.querySelector('.app');
    if(appEl) appEl.classList.toggle('joy-on', controlMode === 'joystick');
    var jt = document.getElementById('joyTurn'), jm = document.getElementById('joyMove');
    if(jt) jt.classList.toggle('on', controlMode === 'joystick');
    if(jm) jm.classList.toggle('on', controlMode === 'joystick');
    var cb = document.getElementById('ctrlButtons'), cj = document.getElementById('ctrlJoystick');
    if(cb) cb.classList.toggle('sel', controlMode === 'buttons');
    if(cj) cj.classList.toggle('sel', controlMode === 'joystick');
    var n = document.getElementById('ctrlNote');
    if(n) n.textContent = controlMode === 'joystick'
      ? 'এখন জয়স্টিক চালু আছে — বাম জয়স্টিক দিয়ে ঘোরাও, ডান জয়স্টিক দিয়ে সামনে / পেছনে যাও।'
      : 'এখন বোতাম চালু আছে। জয়স্টিক চালু করলে গেমের ভেতরে দুইটা জয়স্টিক দেখা যাবে।';
  }
  function setControlMode(m){
    if(m !== 'joystick' && m !== 'buttons') return;
    controlMode = m;
    try{ localStorage.setItem(CONTROL_KEY, m); }catch(e){}
    joyTurn = 0; joyThrust = 0;
    drive.left = drive.right = drive.fwd = drive.back = false;
    applyControlMode();
  }
  controlMode = loadControlMode();
  function bindJoystick(baseId, knobId, kind){
    var base = document.getElementById(baseId), knob = document.getElementById(knobId);
    if(!base || !knob) return;
    var pid = null, R = 42; // knob travel radius in px
    function update(e){
      var r = base.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dx = e.clientX - cx, dy = e.clientY - cy;
      var len = Math.sqrt(dx * dx + dy * dy);
      if(len > R){ dx = dx / len * R; dy = dy / len * R; }
      knob.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      var nx = dx / R, ny = dy / R;
      if(kind === 'turn'){
        joyTurn = Math.abs(nx) < 0.18 ? 0 : nx;
        drive.left = joyTurn < -0.18; drive.right = joyTurn > 0.18;
      } else {
        joyThrust = Math.abs(ny) < 0.18 ? 0 : -ny; // up = forward
        drive.fwd = joyThrust > 0.18; drive.back = joyThrust < -0.18;
      }
      if(joyTurn !== 0 || joyThrust !== 0) chaseBike = null; // manual wins
    }
    function reset(){
      pid = null;
      if(kind === 'turn'){ joyTurn = 0; drive.left = drive.right = false; }
      else { joyThrust = 0; drive.fwd = drive.back = false; }
      knob.style.transform = 'translate(0px,0px)';
    }
    base.addEventListener('pointerdown', function(e){
      e.preventDefault(); e.stopPropagation();
      pid = e.pointerId;
      try{ base.setPointerCapture(pid); }catch(err){}
      update(e);
    });
    base.addEventListener('pointermove', function(e){ if(pid !== null && e.pointerId === pid) update(e); });
    function up(e){ if(pid !== null && e.pointerId === pid){ e.stopPropagation(); reset(); } }
    base.addEventListener('pointerup', up);
    base.addEventListener('pointercancel', up);
    base.addEventListener('lostpointercapture', function(){ reset(); });
    base.addEventListener('contextmenu', function(e){ e.preventDefault(); });
  }
  bindJoystick('joyTurn', 'joyTurnKnob', 'turn');
  bindJoystick('joyMove', 'joyMoveKnob', 'move');
  // ---------- settings overlay ----------
  var settingsWasPaused = false;
  function openSettings(){
    applyControlMode();
    var ov = document.getElementById('settingsOverlay');
    if(ov) ov.classList.add('show');
    if(playing && !paused){ settingsWasPaused = true; setPaused(true); }
  }
  function closeSettings(){
    var ov = document.getElementById('settingsOverlay');
    if(ov) ov.classList.remove('show');
    if(settingsWasPaused){ settingsWasPaused = false; setPaused(false); }
  }
  var _btnSettings = document.getElementById('btnSettings');
  if(_btnSettings) _btnSettings.addEventListener('click', function(){ openSettings(); if(_btnSettings.blur) _btnSettings.blur(); });
  var _btnSettingsHud = document.getElementById('btnSettingsHud');
  if(_btnSettingsHud) _btnSettingsHud.addEventListener('click', function(){ openSettings(); if(_btnSettingsHud.blur) _btnSettingsHud.blur(); });
  var _btnSettingsClose = document.getElementById('btnSettingsClose');
  if(_btnSettingsClose) _btnSettingsClose.addEventListener('click', closeSettings);
  var _settingsOv = document.getElementById('settingsOverlay');
  if(_settingsOv) _settingsOv.addEventListener('click', function(e){ if(e.target === _settingsOv) closeSettings(); });
  var _ctrlB = document.getElementById('ctrlButtons');
  if(_ctrlB) _ctrlB.addEventListener('click', function(){ setControlMode('buttons'); });
  var _ctrlJ = document.getElementById('ctrlJoystick');
  if(_ctrlJ) _ctrlJ.addEventListener('click', function(){ setControlMode('joystick'); });

  // ---------- pause ----------
  function setPaused(p){
    if(!playing) { paused = false; if(pauseOverlay) pauseOverlay.classList.remove('show'); return; }
    paused = !!p;
    if(pauseOverlay) pauseOverlay.classList.toggle('show', paused);
    if(paused){ clearDrive(); stopLoop(); }
    else if(playing) startLoop();
  }
  if(btnPause) btnPause.addEventListener('click', function(){ setPaused(!paused); if(btnPause.blur) btnPause.blur(); });
  var btnResume = document.getElementById('btnResume');
  if(btnResume) btnResume.addEventListener('click', function(){ setPaused(false); });
  document.addEventListener('keydown', function(e){
    if(e.code !== 'Escape') return;
    var so = document.getElementById('settingsOverlay');
    var dyo = document.getElementById('diaryOverlay');
    if(so && so.classList.contains('show')){ closeSettings(); return; }
    if(dyo && dyo.classList.contains('show')){ closeDiary(); return; }
    if(playing) setPaused(!paused);
  });
  document.addEventListener('visibilitychange', function(){
    if(document.hidden && playing && !paused) setPaused(true);
  });

  // ---------- rotate gate: touch phones play in LANDSCAPE only ----------
  // A browser cannot read the phone's auto-rotate setting, so the gate
  // watches the REAL orientation instead: portrait on a touch phone shows
  // the rotate overlay, the game cannot start, and a running game
  // auto-pauses until the phone is turned back to landscape (then it
  // resumes by itself). Desktop/laptop (fine pointer) is never gated.
  var rotateOverlay = document.getElementById('rotateOverlay');
  var rotBlocked = false, rotAutoPaused = false;
  function isPortraitNow(){
    if(window.matchMedia){
      var mq = window.matchMedia('(orientation: portrait)');
      if(mq) return !!mq.matches;
    }
    return window.innerHeight >= window.innerWidth;
  }
  function isTouchPhone(){
    if(!IS_COARSE) return false;
    var sw = (window.screen && window.screen.width) || 0;
    var sh = (window.screen && window.screen.height) || 0;
    var shortSide = Math.min(sw || 9999, sh || 9999);
    if(shortSide > 900) shortSide = Math.min(window.innerWidth || 9999, window.innerHeight || 9999);
    return shortSide <= 700; // phones only — tablets and laptops stay ungated
  }
  function updateRotateGate(){
    var blocked = isTouchPhone() && isPortraitNow();
    rotBlocked = blocked;
    if(rotateOverlay) rotateOverlay.classList.toggle('show', blocked);
    if(blocked){
      if(playing && !paused){ rotAutoPaused = true; setPaused(true); }
    } else if(rotAutoPaused){
      rotAutoPaused = false;
      if(playing) setPaused(false);
    }
  }
  window.addEventListener('resize', updateRotateGate);
  window.addEventListener('orientationchange', updateRotateGate);

  // ---------- input: tap-to-catch on the 3D view (raycast) ----------
  // Movement is on the drive buttons now; a short tap on the scene still
  // targets a bike (Mama auto-chases it), a drag does nothing accidental.
  var tapTrack = { id:null, x:0, y:0, at:0, valid:false };
  var raycaster = null, pointerV = null;
  function ensureRay(){ if(!raycaster && typeof THREE !== 'undefined'){ raycaster = new THREE.Raycaster(); pointerV = new THREE.Vector2(); } }
  glWrap.addEventListener('pointerdown', function(e){
    if(!playing || paused) return;
    // only taps on the 3D canvas itself count — taps on the drive buttons
    // or the pause card must never turn into a bike tap
    if(renderer && e.target !== renderer.domElement) return;
    tapTrack.id = e.pointerId; tapTrack.x = e.clientX; tapTrack.y = e.clientY;
    tapTrack.at = performance.now(); tapTrack.valid = true;
  });
  glWrap.addEventListener('pointermove', function(e){
    if(!tapTrack.valid || e.pointerId !== tapTrack.id) return;
    var dx = e.clientX - tapTrack.x, dy = e.clientY - tapTrack.y;
    if(dx*dx + dy*dy > 196) tapTrack.valid = false; // it was a drag, not a tap
  });
  function pointerEnd(e){
    if(e.pointerId !== tapTrack.id) return;
    var wasTap = tapTrack.valid && (performance.now() - tapTrack.at) < 400;
    tapTrack.valid = false; tapTrack.id = null;
    if(wasTap && playing && !paused) tapCatch(e.clientX, e.clientY);
  }
  glWrap.addEventListener('pointerup', pointerEnd);
  glWrap.addEventListener('pointercancel', pointerEnd);

  function tapCatch(cx, cy){
    ensureRay();
    if(!raycaster || !camera) return;
    var r = glWrap.getBoundingClientRect();
    pointerV.x = ((cx - r.left) / r.width) * 2 - 1;
    pointerV.y = -((cy - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(pointerV, camera);
    var hitsArr = [];
    bikes.forEach(function(b){ if(!b.stopped) hitsArr.push(b.hit); });
    var hits = raycaster.intersectObjects(hitsArr, false);
    if(hits.length && hits[0].object.userData.bike){
      onCatchBike(hits[0].object.userData.bike);
    }
  }

  // ---------- main loop ----------
  // v34: the loop runs ONLY while playing. It used to run from page load,
  // behind the start screen, burning CPU/GPU nobody could see.
  function startLoop(){ if(rafId == null){ lastTime = 0; lastFrameAt = 0; rafId = requestAnimationFrame(frame); } }
  function stopLoop(){ if(rafId != null){ cancelAnimationFrame(rafId); rafId = null; } }
  function frame(now){
    rafId = requestAnimationFrame(frame);
    try{
      if(!lastTime) lastTime = now;
      var dt = Math.min(0.05, (now - lastTime)/1000);
      lastTime = now;
      // ----- adaptive resolution: if a cheap phone cannot hold the frame
      // rate, quietly step the render scale down (and back up when it can)
      // so movement stays smooth instead of stuttering -----
      if(lastFrameAt) emaFrame = emaFrame * 0.95 + Math.min(0.1, (now - lastFrameAt)/1000) * 0.05;
      lastFrameAt = now;
      pixCooldown -= dt;
      if(pixCooldown <= 0 && renderer){
        var pixFloor = IS_COARSE ? 0.6 : 0.7;
        if(emaFrame > 0.027 && pixScale > pixFloor){ pixScale = Math.max(pixFloor, pixScale - 0.15); applyPixScale(); pixCooldown = 1.2; }
        else if(emaFrame > 0.034 && !lowFxOff){
          // v46 emergency step-down: resolution alone was not enough, so
          // freeze the shadow map and drop the cheapest-looking effects.
          // One-way per session (no flicker), gameplay untouched.
          lowFxOff = true;
          renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false;
          if(scene3 && scene3.userData.lowFx) scene3.userData.lowFx.forEach(function(o){ o.visible = false; });
          pixCooldown = 2;
        }
        else if(emaFrame < 0.0135 && pixScale < 1){ pixScale = Math.min(1, pixScale + 0.1); applyPixScale(); pixCooldown = 1.2; }
      }
      if(!groundReady || !renderer) return;
      // the start / game-over screens cover the canvas — don't burn GPU
      // rendering a scene nobody can see
      if(gameScreen.classList.contains('hidden')) return;

      if(playing && !paused){
        elapsed += dt;
        // DUTY SHIFT countdown — ticks only while actually playing, so
        // pause and the rotate gate freeze it along with everything else.
        // Time up = the shift ends (win or not-won), never a heart loss.
        if(gameMode === 'shift'){
          shiftTimeLeft -= dt;
          renderShiftTimer();
          if(shiftTimeLeft <= 0){
            shiftTimeLeft = 0;
            shiftEndedByTime = true;
            gameOver();
            return;
          }
        }
        // JAM MISSION (v27): countdown + trigger — ticks only while
        // actually playing, so pause and the rotate gate freeze it too.
        if(jamActive){
          jamTimeLeft -= dt;
          renderJamBanner();
          if(jamTimeLeft <= 0){ jamTimeLeft = 0; endJam(false); }
        } else {
          jamCooldown -= dt;
          if(elapsed > 15 && jamCooldown <= 0 && sgPos){
            if(jamMorNear(sgPos.x, sgPos.z)) startJam();
            else {
              jamWait += dt;
              if(jamWait >= 25) startJam();
            }
          }
        }
        // spawn
        spawnTimer -= dt;
        var interval = Math.max(0.9, 1.7 - elapsed*0.012);
        if(spawnTimer <= 0 && bikes.length < (IS_COARSE ? 6 : 7)){
          spawnBike();
          spawnTimer = interval * (0.75 + Math.random()*0.5);
        }
        // cross traffic for the 4-way mor: a bike rolls along the cross
        // street every few seconds (never more than 2 at once)
        crossSpawnTimer -= dt;
        if(crossSpawnTimer <= 0){
          var nsAlive = 0;
          for(var ci3=0; ci3<bikes.length; ci3++) if(bikes[ci3].axis === 'ns') nsAlive++;
          if(nsAlive < 3 && bikes.length < 9) spawnCrossBike();
          crossSpawnTimer = 6.5 + Math.random()*5;
        }
        // ----- sergeant movement: car-style controls -----
        // Left/right TURN Mama, forward/back move him along the way he
        // faces — one mapping for the phone drive buttons AND the keys
        // (W/▲ = সামনে, S/▼ = পেছনে, A/◀ = বামে ঘোরো, D/▶ = ডানে ঘোরো).
        var turn = 0, thrust = 0;
        if(keyDown('ArrowLeft') || keyDown('KeyA') || drive.left) turn += 1;
        if(keyDown('ArrowRight') || keyDown('KeyD') || drive.right) turn -= 1;
        if(keyDown('ArrowUp') || keyDown('KeyW') || drive.fwd) thrust += 1;
        if(keyDown('ArrowDown') || keyDown('KeyS') || drive.back) thrust -= 1;
        // v31: joystick analog values — how far the knob is pushed sets
        // how fast Mama turns / walks (a small push = a slow turn)
        turn += joyTurn; thrust += joyThrust;
        if(turn !== 0 || thrust !== 0) chaseBike = null;
        var chasing = false, chaseFactor = 1;
        if(turn === 0 && thrust === 0 && chaseBike && !chaseBike.stopped && chaseBike.group.parent){
          var bpx = chaseBike.group.position.x - sgPos.x;
          var bpz = chaseBike.group.position.z - sgPos.z;
          var td = Math.sqrt(bpx*bpx + bpz*bpz);
          if(td > CATCH_RANGE * 0.8){
            chasing = true;
            // steer at the point where the bike is heading, not where it is now
            var lead = Math.min(0.55, td / 17.5);
            var cvx = chaseBike.axis === 'ns' ? 0 : chaseBike.curSpeed;
            var cvz = chaseBike.axis === 'ns' ? chaseBike.curSpeed : 0;
            var tx = chaseBike.group.position.x + cvx * lead - sgPos.x;
            var tz = chaseBike.group.position.z + cvz * lead - sgPos.z;
            var wantAngle = Math.atan2(tx, tz);
            var adiff = wantAngle - sgAngle;
            while(adiff > Math.PI) adiff -= Math.PI*2;
            while(adiff < -Math.PI) adiff += Math.PI*2;
            var maxTurn = 5.2 * dt;
            sgAngle += Math.max(-maxTurn, Math.min(maxTurn, adiff));
            chaseFactor = Math.abs(adiff) > 1.1 ? 0.4 : 1; // ease off while swinging round
          }
          else {
            // he ran all the way to the bike — the whistle blows by itself,
            // no second tap needed while the bike is speeding away
            var arrived = chaseBike;
            chaseBike = null;
            onCatchBike(arrived);
          }
        }
        // ----- smooth turning: the turn RATE itself ramps up and settles,
        // so Mama never snaps round — and he leans a little into the turn
        if(chasing){
          sgTurnVel = 0; // chase steering above already rotated sgAngle
        } else {
          var targetTurn = turn * 3.0;
          sgTurnVel += (targetTurn - sgTurnVel) * (1 - Math.exp(-9 * dt));
          if(turn === 0 && Math.abs(sgTurnVel) < 0.02) sgTurnVel = 0;
          sgAngle += sgTurnVel * dt;
        }
        // ----- smooth speed: frame-rate independent ramp — same glide at
        // 30fps on a cheap phone and 120fps on a laptop; starts are eager,
        // stops a touch quicker, like real steps
        var targetSpeed = chasing ? 17.5 * chaseFactor : (thrust > 0 ? 11 * Math.min(1, thrust) : (thrust < 0 ? -6.5 * Math.min(1, -thrust) : 0));
        var speedLambda = targetSpeed === 0 ? 8.5 : ((targetSpeed * sgSpeed < 0) ? 10 : 4.6);
        sgSpeed += (targetSpeed - sgSpeed) * (1 - Math.exp(-speedLambda * dt));
        if(Math.abs(sgSpeed) < 0.03 && thrust === 0 && !chasing) sgSpeed = 0;
        var moving = Math.abs(sgSpeed) > 0.4;
        if(Math.abs(sgSpeed) > 0.05) walkPhase += dt * Math.abs(sgSpeed);
        if(moving){
          // axis-separated move against the walkable area (main strip +
          // the mor corridor): he slides along an edge instead of the
          // position snapping when he leaves the cross street
          var stepX = Math.sin(sgAngle) * sgSpeed * dt;
          var stepZ = Math.cos(sgAngle) * sgSpeed * dt;
          if(isWalkable(sgPos.x + stepX, sgPos.z)) sgPos.x += stepX;
          if(isWalkable(sgPos.x, sgPos.z + stepZ)) sgPos.z += stepZ;
          patrolMeters += Math.abs(sgSpeed) * dt * 1.6;
        }
        // v43: solid props — pillars, parked cars, carts, stalls, poles,
        // signboard, moving bikes and the bus all block Mama now; he
        // slides along the edge and must go round (player review).
        var hitN = resolveColliders();
        if(hitN && Math.abs(sgSpeed) > 0.05){
          // running head-on into something: kill most of the speed so he
          // stops against it instead of jittering/running on the spot;
          // a glancing hit keeps the slide along the edge
          var mvx = Math.sin(sgAngle) * (sgSpeed > 0 ? 1 : -1);
          var mvz = Math.cos(sgAngle) * (sgSpeed > 0 ? 1 : -1);
          if(mvx*hitN.x + mvz*hitN.z < -0.72) sgSpeed *= 0.22;
        }
        sergeant.position.copy(sgPos);
        sergeant.rotation.y = sgAngle;
        // lean into the turn, settling back upright — sells the smooth turn
        var leanTarget = Math.max(-0.16, Math.min(0.16, -sgTurnVel * 0.055));
        sgLean += (leanTarget - sgLean) * (1 - Math.exp(-8 * dt));
        sergeant.rotation.z = sgLean;
        // walk swing amplitude follows the speed and settles to zero, so
        // the legs glide to a stop instead of freezing mid-stride
        var spdFrac = Math.min(1, Math.abs(sgSpeed) / 10);
        var swingTarget = (!REDUCED && moving) ? 0.55 * (0.3 + 0.7 * spdFrac) : 0;
        sgSwing += (swingTarget - sgSwing) * (1 - Math.exp(-10 * dt));
        var swing = Math.sin(walkPhase) * sgSwing;
        var bob = Math.abs(Math.sin(walkPhase)) * 0.07 * (sgSwing / 0.55);
        // v45 IK: feet plant on the ground through the stride (no
        // sliding through the road), knee bends forward; right hand
        // rises to the mouth for the whistle, left arm counter-swings
        var stride = 0.34 * (0.3 + 0.7 * spdFrac) * (moving ? 1 : 0);
        var lift = 0.16 * spdFrac * (moving ? 1 : 0);
        var phL = walkPhase, phR = walkPhase + Math.PI;
        solveIK(sgParts.legL, sgParts.shinL, 0.30, 0.30,
          -0.13, 0.04 + Math.max(0, Math.sin(phL + Math.PI/2)) * lift,
          Math.sin(phL) * stride, 0, 0, 1);
        solveIK(sgParts.legR, sgParts.shinR, 0.30, 0.30,
          0.13, 0.04 + Math.max(0, Math.sin(phR + Math.PI/2)) * lift,
          Math.sin(phR) * stride, 0, 0, 1);
        if(armRaise > 0) armRaise = Math.max(0, armRaise - dt * 1.7);
        solveIK(sgParts.armL, sgParts.foreL, 0.30, 0.32,
          -0.46, 0.74, -Math.sin(phL) * stride * 0.7, -0.4, -0.3, -1);
        var raiseK = Math.min(1, armRaise * 1.6);
        solveIK(sgParts.armR, sgParts.foreR, 0.30, 0.32,
          0.46 + (0.16 - 0.46) * raiseK,
          0.74 + (1.44 - 0.74) * raiseK,
          Math.sin(phL) * stride * 0.7 * (1 - raiseK) + 0.30 * raiseK,
          0.7, -0.4, -0.6);
        sergeant.position.y = bob;
        // ----- bikes -----
        for(var i=bikes.length-1;i>=0;i--){
          var b = bikes[i];
          if(!b) continue;
          if(b.farCooldown > 0) b.farCooldown -= dt;
          try{ var _md = distToSergeant(b); if(_md < b.minDist) b.minDist = _md; }catch(e){}
          if(b.fadeOut){
            b.fade -= dt * 2.4;
            b.group.traverse(function(o){
              if(o.isMesh && o.material && o.material.transparent !== true){
                o.material = o.material.clone(); o.material.transparent = true;
              }
              if(o.isMesh && o.material) o.material.opacity = Math.max(0, b.fade);
            });
            if(b.fade <= 0){ removeBike(b); continue; }
          }
          if(b.stopped) continue;
          // ----- smooth bike speed: ramps up from spawn instead of popping
          // in at full pace; cross bikes ease to a stop at the mor light,
          // and main-road bikes ease off while a cross bike is in the mor
          var targetSpeed = b.speed;
          if(b.axis === 'ns'){
            targetSpeed = crossTargetSpeed(b);
          } else if(crossBikeInJunction()){
            if((b.dir===1 && ((b.x > -42 && b.x < -29.5) || (b.x > 32 && b.x < 44.5))) || (b.dir===-1 && ((b.x < -2 && b.x > -14.5) || (b.x < 72 && b.x > 59.5)))) targetSpeed = b.speed * 0.3;
          }
          // v45 traffic AI: follow distance — brake behind a slower
          // bike in the same lane; sometimes pull out and overtake
          var braking = Math.abs(targetSpeed) < Math.abs(b.curSpeed) - 0.4;
          for(var fi=0; fi<bikes.length; fi++){
            var ob = bikes[fi];
            if(ob === b || ob.stopped || ob.axis !== b.axis || ob.dir !== b.dir) continue;
            var gap = b.axis === 'ns' ? (ob.z - b.z) * b.dir : (ob.x - b.x) * b.dir;
            var lat = b.axis === 'ns' ? Math.abs(ob.x - b.x) : Math.abs((ob.z + (ob.laneOff||0)) - (b.z + (b.laneOff||0)));
            if(gap > 0.5 && gap < 5.2 && lat < 1.15){
              var follow = Math.abs(ob.curSpeed) * (gap < 2.6 ? 0.55 : 0.92);
              if(Math.abs(targetSpeed) > follow){
                targetSpeed = Math.sign(targetSpeed) * follow;
                braking = true;
                if(b.axis === 'ew' && gap < 3.4 && b.overtakeT <= 0 && Math.random() < 0.012){
                  b.laneTarget = (b.z < 0 ? 1.15 : -1.15); // pull toward road centre
                  b.overtakeT = 2.6;
                }
              }
            }
          }
          if(b.overtakeT > 0){ b.overtakeT -= dt; if(b.overtakeT <= 0) b.laneTarget = 0; }
          b.laneOff += ((b.laneTarget||0) - (b.laneOff||0)) * (1 - Math.exp(-1.8*dt));
          if(b.brakeMat) b.brakeMat.emissiveIntensity = braking ? 2.2 : 0.25;
          var spdK = 1 - Math.exp(-(Math.abs(targetSpeed) < Math.abs(b.curSpeed) ? 3.0 : 1.6) * dt);
          b.curSpeed += (targetSpeed - b.curSpeed) * spdK;
          var out = false;
          if(b.axis === 'ns'){
            b.z += b.curSpeed * dt;
            b.group.position.z = b.z;
            out = Math.abs(b.z) > 52;
          } else {
            b.x += b.curSpeed * dt;
            b.group.position.x = b.x;
            b.group.position.z = b.z + (b.laneOff || 0); // v45 lane keeping + overtake offset
            out = (b.dir===1 && b.x > 114) || (b.dir===-1 && b.x < -114);
          }
          if(out){
            if(isViolator(b)){
              // NEW ESCAPE RULE (v18): an escape NEVER costs a heart and can
              // never end the game — hearts are lost ONLY by whistling a
              // legal bike (3 wrong whistles = game over, as before). The
              // old "3 escapes = 1 heart" rule punished the player for
              // escapes on the far side of the area while he was chasing
              // someone else. Now a reachable bike that got away only
              // breaks the streak, adds 1 to the report card's escaped
              // count and shows a small warning. A bike that never came
              // within reach (~25m) could never have been caught, so it
              // costs nothing beyond the streak break.
              var fairEscape = (b.minDist!=null && b.minDist <= 15.6);
              streak = 0;
              if(fairEscape){
                escaped += 1;
                sfxEscape();
                addLabel(sergeant, 2.6, 'একটা পালিয়ে গেল! ধারাবাহিক ভাঙল — হার্ট যাবে না', 'far-tag', 1150);
              }
              renderHUD();
            }
            removeBike(b);
          }
        }
        resolveColliders();
        sergeant.position.x = sgPos.x; sergeant.position.z = sgPos.z;
        // whistle button readiness glow — ANY bike in range lights it up;
        // whether it SHOULD be blown is the player's judgement call
        var nearBike = false;
        for(var j=0;j<bikes.length;j++){
          if(!bikes[j].stopped && distToSergeant(bikes[j]) <= CATCH_RANGE){ nearBike = true; break; }
        }
        if(btnWhistle) btnWhistle.classList.toggle('ready', nearBike);
        if(sgParts && sgParts.rangeRing){
          var rm = sgParts.rangeRing.material;
          if(nearBike){ rm.color.setHex(0x22c55e); rm.opacity = 0.9; }
          else { rm.color.setHex(0xffffff); rm.opacity = 0.35; }
        }
        // violator marker pulse
        if(!REDUCED){
          var pulse = 1 + Math.sin(now * 0.006) * 0.18;
          for(var k=0;k<bikes.length;k++){
            if(bikes[k].marker.visible) bikes[k].marker.scale.set(pulse, 1, pulse);
          }
        }
      }
      // ----- money notes fly to Mama -----
      if(playing && !paused) updateMoney(dt);
      // ----- ambient motion: clouds drift, the bus rolls through -----
      if(playing && !paused && !REDUCED){
        var cl = scene3.userData.clouds;
        if(cl) for(var ci2=0; ci2<cl.length; ci2++){
          cl[ci2].position.x += dt * 0.55;
          if(cl[ci2].position.x > 125) cl[ci2].position.x = -125;
        }
        var busObj = scene3.userData.bus;
        if(busObj){
          // v45 traffic: bus eases to a stop at the shelter, waits, pulls away
          if(busStopT > 0){ busStopT -= dt; }
          else {
            var busTarget = 7.5;
            if(!busStoppedOnce && busObj.position.x > 8 && busObj.position.x < 18)
              busTarget = Math.max(0, (18 - busObj.position.x) * 1.1);
            busSpeed += (busTarget - busSpeed) * (1 - Math.exp(-1.6*dt));
            if(!busStoppedOnce && busObj.position.x >= 17.6 && busSpeed < 1.2){
              busStopT = 2.6; busStoppedOnce = true; busSpeed = 0;
              showDhakaMoment('বাসটা স্টপেজে থামলো, যাত্রী উঠছে');
            }
            busObj.position.x += dt * busSpeed;
          }
          if(busObj.position.x > 135){ busObj.position.x = -135 - Math.random()*40; busHornArmed = true; busStoppedOnce = false; busSpeed = 7.5; }
          // bus horn + Dhaka moment as the bus rolls into the patrol area
          if(busHornArmed && busObj.position.x > -34){
            busHornArmed = false;
            if(now - lastHornAt > 9000){ lastHornAt = now; sfxBusHorn(); showDhakaMoment('বাসটা হর্ন দিয়ে মোড় ঘুরে গেল'); }
          }
        }
        // traffic light cycle: red 4s -> green 4s -> yellow 1.2s
        var tlObj = scene3.userData.trafficLight;
        if(tlObj && tlObj.lamps){
          tlObj.t += dt;
          var dur = tlObj.phase === 2 ? 1.2 : 4;
          if(tlObj.t >= dur){ tlObj.t = 0; tlObj.phase = (tlObj.phase + 1) % 3; }
          var activeIdx = tlObj.phase === 0 ? 0 : (tlObj.phase === 1 ? 2 : 1);
          for(var tli=0; tli<tlObj.lamps.length; tli++){
            // two lights share the cycle: lamps repeat [red, yellow, green]
            var lampOn = (tli % 3 === activeIdx);
            tlObj.lamps[tli].material.emissiveIntensity = (lampOn ? 1.9 : 0.1) * _emissiveFactor;
            if(tlObj.lamps[tli].userData.halo)
              tlObj.lamps[tli].userData.halo.material.opacity = lampOn ? 0.55 : 0.0;
          }
        }
        // rickshaw bell when a bike passes close + hawker call near the tea stall
        if(playing && !paused && sgPos){
          if(now - lastBellAt > 7000){
            for(var bi2=0; bi2<bikes.length; bi2++){
              if(!bikes[bi2].stopped && distToSergeant(bikes[bi2]) < 5.2 && distToSergeant(bikes[bi2]) > 1.2){
                lastBellAt = now; sfxRickshawBell();
                if(Math.random() < 0.45) showDhakaMoment('রিকশাওয়ালা মামা ঘণ্টা বাজিয়ে পাশ কাটালেন');
                break;
              }
            }
          }
          if(now - lastMomentAt > 24000 && playing && !paused){
            showDhakaMoment(DHAKA_MOMENTS[Math.floor(Math.random()*DHAKA_MOMENTS.length)]);
          }
          var teaPos = scene3.userData.teaStallPos;
          if(teaPos && now - lastHawkerAt > 14000){
            var tdx = sgPos.x - teaPos.x, tdz = sgPos.z - teaPos.z;
            if(tdx*tdx + tdz*tdz < 49){
              lastHawkerAt = now; sfxHawkerCall(); showDhakaMoment('চায়ের দোকানে আড্ডা জমে উঠেছে');
            }
          }
        }
      }
      // ----- third-person camera BEHIND the sergeant (Baper Rasta style) -----
      // camYaw trails the facing angle with the shortest arc, so turns swing
      // the camera smoothly around behind him instead of snapping.
      var yawDiff = sgAngle - camYaw;
      while(yawDiff > Math.PI) yawDiff -= Math.PI*2;
      while(yawDiff < -Math.PI) yawDiff += Math.PI*2;
      camYaw += yawDiff * (1 - Math.exp(-3.4 * dt));
      var fx = Math.sin(camYaw), fz = Math.cos(camYaw);
      var sx = sergeant ? sergeant.position.x : 0;
      var sz = sergeant ? sergeant.position.z : 0;
      var desiredX = sx - fx * 6.8;
      var desiredZ = sz - fz * 6.8;
      if(!camSmooth) camSmooth = new THREE.Vector3(desiredX, 3.3, desiredZ);
      // frame-rate independent follow: the same glide at 30fps and 120fps
      var camK = 1 - Math.exp(-6 * dt);
      camSmooth.x += (desiredX - camSmooth.x) * camK;
      camSmooth.z += (desiredZ - camSmooth.z) * camK;
      camSmooth.y = 3.3;
      // the camera's street corridor widens SMOOTHLY over the mor so it can
      // follow Mama up the cross street without a snap at the corner, and
      // stays out of the buildings everywhere else
      var boundTarget = (Math.abs(camSmooth.x - MOR_X) <= 9 || Math.abs(camSmooth.x - MOR2_X) <= 9) ? 40 : 11.6;
      camBoundZ += (boundTarget - camBoundZ) * (1 - Math.exp(-2.5 * dt));
      camSmooth.x = Math.max(-108, Math.min(108, camSmooth.x));
      camSmooth.z = Math.max(-camBoundZ, Math.min(camBoundZ, camSmooth.z));
      // never clip through tall props (signboard, pillars, poles): the
      // camera slides round them like Mama does; it still flies over
      // cars/carts/stalls, which are below its height
      resolveCameraColliders();
      camera.position.copy(camSmooth);
      // smoothed look target too — aiming at Mama's raw position jitters
      // on every step he takes
      if(!camLook) camLook = new THREE.Vector3(sx + fx * 5.5, 1.15, sz + fz * 5.5);
      var lookK = 1 - Math.exp(-9 * dt);
      camLook.x += ((sx + fx * 5.5) - camLook.x) * lookK;
      camLook.y += (1.15 - camLook.y) * lookK;
      camLook.z += ((sz + fz * 5.5) - camLook.z) * lookK;
      camera.lookAt(camLook);
      camX = sx; camZ = sz;
      if(scene3.userData.sun){
        // v45 dynamic sun: azimuth drifts slowly through the shift
        var sunAz = Math.atan2(18, 12) + Math.sin(elapsed * 0.01) * 0.14;
        scene3.userData.sun.position.set(sx + Math.sin(sunAz)*21.6, 30, sz + Math.cos(sunAz)*21.6);
        scene3.userData.sun.target.position.set(sx, 0, sz);
        scene3.userData.sun.target.updateMatrixWorld();
      }
      // ----- nearest-bike compass: points Mama at the closest bike of any
      // kind — it must not single out the helmet-less ones -----
      if(navArrow && sgPos){
        var nv = null, nvD = 1e9;
        if(playing && !paused){
          for(var ni=0; ni<bikes.length; ni++){
            var nb = bikes[ni];
            if(nb.stopped) continue;
            var nd = distToSergeant(nb);
            if(nd < nvD){ nvD = nd; nv = nb; }
          }
        }
        if(nv){
          navArrow.classList.add('show');
          var ndx = nv.group.position.x - sgPos.x, ndz = nv.group.position.z - sgPos.z;
          var fcomp = ndx * Math.sin(camYaw) + ndz * Math.cos(camYaw);
          var rcomp = ndx * (-Math.cos(camYaw)) + ndz * Math.sin(camYaw);
          var deg = Math.atan2(rcomp, fcomp) * 180 / Math.PI;
          navArrowSvg.style.transform = 'rotate(' + deg.toFixed(1) + 'deg)';
          var navM = Math.max(1, Math.round(nvD * 1.6));
          if(navM !== lastNavM){ lastNavM = navM; navArrowText.textContent = 'কাছের বাইক • ' + bn(navM) + ' মি'; }
        } else {
          navArrow.classList.remove('show');
        }
      }
      // ----- floating whistle button above the nearest in-range bike -----
      // Phone rule from Porbo: get close to a bike and the challan button
      // comes TO the bike (above the rider's head) — never hunt at the
      // bottom. It appears over EVERY bike in range, helmet or not, so the
      // player still has to look at the rider's head before tapping.
      if(btnNearWhistle && sgPos){
        var nwBest = null, nwD = 1e9;
        if(playing && !paused){
          for(var nwi=0; nwi<bikes.length; nwi++){
            var nwb = bikes[nwi];
            if(nwb.stopped) continue;
            var nwd = distToSergeant(nwb);
            if(nwd <= CATCH_RANGE && nwd < nwD){ nwD = nwd; nwBest = nwb; }
          }
        }
        if(nwBest){
          nearWhistleBike = nwBest;
          // while a speech bubble is showing, keep the button hidden so it
          // can never land on top of the excuse text
          if(now < suppressNwUntil){ btnNearWhistle.classList.remove('show'); }
          else {
            if(!_v && typeof THREE !== 'undefined') _v = new THREE.Vector3();
            if(_v){
              _v.copy(nwBest.group.position); _v.y += 2.55; _v.project(camera);
              // only show the button for a bike the player can SEE: a bike
              // off-screen (or behind the camera) must not get a button
              // floating over empty road — the player could never judge it.
              if(_v.z < 1 && Math.abs(_v.x) <= 1.05 && Math.abs(_v.y) <= 1.05){
                var nwW = glWrap.clientWidth, nwH = glWrap.clientHeight;
                var tx = (_v.x*0.5+0.5)*nwW, ty = (-_v.y*0.5+0.5)*nwH;
                tx = Math.max(78, Math.min(nwW-78, tx));
                ty = Math.max(64, Math.min(nwH-10, ty));
                // glide after the bike instead of snapping to it every
                // frame: the button stays on the bike but never jumps
                // under the finger, and it never goes stale like the old
                // frozen spot did.
                if(nwCurX == null){ nwCurX = tx; nwCurY = ty; }
                else { var nk = 1 - Math.exp(-10 * dt); nwCurX += (tx - nwCurX) * nk; nwCurY += (ty - nwCurY) * nk; }
                btnNearWhistle.style.left = nwCurX.toFixed(1)+'px';
                btnNearWhistle.style.top = nwCurY.toFixed(1)+'px';
                btnNearWhistle.classList.add('show');
              } else btnNearWhistle.classList.remove('show');
            }
          }
        } else {
          nearWhistleBike = null; nwCurX = null; nwCurY = null;
          btnNearWhistle.classList.remove('show');
        }
      }
      // v45: particles, shaft fade by camera yaw, motion-blur FOV kick
      _cullT -= dt; if(_cullT <= 0){ _cullT = 0.25; updateCull(); } // v46
      if(playing && !paused) updateParticles(dt);
      windUniform.value += dt; // v45 foliage sway clock
      if(playing && !paused) updateFracture(dt);
      if(scene3.userData.mamaLight && sgPos)
        scene3.userData.mamaLight.position.set(sgPos.x, 3.2, sgPos.z);
      if(scene3.userData.flashLight && scene3.userData.flashLight.intensity > 0)
        scene3.userData.flashLight.intensity = Math.max(0, scene3.userData.flashLight.intensity - dt*130);
      if(scene3.userData.puddleMat && scene3.userData.puddleMat.normalMap){
        var pn = scene3.userData.puddleMat.normalMap;
        pn.offset.x = (pn.offset.x + dt*0.018) % 1;
        pn.offset.y = (pn.offset.y + dt*0.011) % 1;
      }
      if(scene3.userData.shaftMat){
        var shaftF = 0.5 + 0.5*Math.cos(camYaw - Math.atan2(18,12));
        scene3.userData.shaftMat.opacity = 0.028 + 0.04*shaftF;
      }
      if(camera){
        var baseFov = camera.aspect < 0.8 ? 74 : (camera.aspect < 1.2 ? 66 : 58);
        var kick = REDUCED ? 0 : Math.min(1, Math.abs(sgSpeed)/17.5) * 5;
        var wantFov = baseFov + kick;
        if(Math.abs(camera.fov - wantFov) > 0.02){
          camera.fov += (wantFov - camera.fov) * (1 - Math.exp(-5*dt));
          camera.updateProjectionMatrix();
        }
      }
      if(renderer.shadowMap.autoUpdate === false){
        shadowTick = !shadowTick;
        renderer.shadowMap.needsUpdate = shadowTick;
      }
      renderer.render(scene3, camera);
      updateLabels(now);
    }catch(err){
      showError('থ্রি-ডি সিনে সমস্যা: ' + (err && err.message ? err.message : err));
    }
  }

  // ---------- game flow ----------
  function startGame(mode){
    if(rotBlocked) return;
    if(window.__smShowDuty) window.__smShowDuty();
    audio(); // unlock sound inside the Play tap, before any async work
    if(typeof THREE !== 'undefined'){
      // yield one frame so the duty loading animation actually paints
      // before initGL builds the world (no artificial delay beyond that)
      requestAnimationFrame(function(){ setTimeout(function(){ startGameNow(mode); }, 0); });
      return;
    }
    if(startPending) return;
    startPending = true; setPlayLoading(true);
    loadThree().then(function(ok){
      startPending = false; setPlayLoading(false);
      if(ok) requestAnimationFrame(function(){ setTimeout(function(){ startGameNow(mode); }, 0); });
      else { if(window.__smHideDuty) window.__smHideDuty(); showScreen('game'); showError('থ্রি-ডি লাইব্রেরি লোড হয়নি। ইন্টারনেট চেক করে আবার চেষ্টা করো।'); }
    });
  }
  var hintTimer = null;
  function compactHint(){
    var hb = document.getElementById('hintBar');
    if(hb) hb.classList.add('compact');
    if(hintTimer){ clearTimeout(hintTimer); hintTimer = null; }
  }
  function startGameNow(mode){
    // the tapped button must not keep focus: a focused Play/Restart button
    // would swallow Space (re-click) and fight the WASD keys
    if(document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if(rotBlocked){ if(window.__smHideDuty) window.__smHideDuty(); return; } // touch phone held in portrait
    gameMode = (mode === 'shift') ? 'shift' : 'endless';
    shiftTimeLeft = gameMode === 'shift' ? SHIFT_SECONDS : 0;
    shiftEndedByTime = false; lastTimerShown = -1;
    audio(); // unlock sound inside the Play tap (browser autoplay rule)
    if(!initGL()){
      // WebGL unavailable: still show the game screen with the error note
      if(window.__smHideDuty) window.__smHideDuty();
      showScreen('game');
      return;
    }
    bikes.slice().forEach(removeBike);
    moneyAnims.forEach(function(m){ if(m.mesh.parent) m.mesh.parent.remove(m.mesh); });
    moneyAnims = [];
    clearLabels();
    hearts=3; caught=0; fine=0; wrong=0; escaped=0; elapsed=0; spawnTimer=2.2; lastTime=0; rankUpThisGame='';
    patrolMeters=0; placeIndex=0; chaseBike=null; camX = 0; camZ = 4.6;
    streak=0; bestStreak=0; armRaise=0;
    jamActive=false; jamCooldown=20; jamCleared=0; jamWait=0; dailyDoneThisGame=false; renderJamBanner();
    sgSpeed=0; sgTurnVel=0; sgLean=0; sgSwing=0; crossSpawnTimer=3.2; paused=false; clearDrive(); hideNearWhistle();
    if(pauseOverlay) pauseOverlay.classList.remove('show');
    if(navArrow) navArrow.classList.remove('show');
    if(!sgPos) sgPos = new THREE.Vector3();
    sgPos.set(0, 0, 4.6);
    sgAngle = Math.PI; // face away (-z) so the behind-camera starts in the right place
    camYaw = Math.PI;
    camSmooth = null; camLook = null; camBoundZ = 11.6;
    sergeant.position.copy(sgPos);
    sergeant.rotation.y = sgAngle;
    renderHUD();
    showScreen('game');
    resizeGL();
    // give the stage keyboard focus so WASD works without an extra click
    try{ glWrap.setAttribute('tabindex','0'); glWrap.focus({ preventScroll:true }); }catch(e){}
    applyPlace(false);
    playing = true;
    var hb0 = document.getElementById('hintBar');
    if(hb0) hb0.classList.remove('compact');
    if(hintTimer) clearTimeout(hintTimer);
    hintTimer = setTimeout(compactHint, 15000);
    startLoop();
    preloadVoices();
    playVoiceSlot('duty_start');
    spawnOpeningBikes();
    if(window.__smHideDuty) window.__smHideDuty();
  }

  function rankFor(c){
    if(c >= 20) return { t:"আসলি সার্জেন্ট মামা", s:"আজকে পুরো এলাকায় কেউ পার হতে পারে নাই।" };
    if(c >= 12) return { t:"পাক্কা মামা", s:"চোখ খুব তীক্ষ্ণ — চালান কাটা হাতের খেলা।" };
    if(c >= 6)  return { t:"ডিউটি মামা", s:"ভালো ডিউটি হয়েছে, মামা।" };
    if(c >= 1)  return { t:"নতুন সার্জেন্ট", s:"একটু একটু করে হাত পাকবে, মামা।" };
    return { t:"ঘুমন্ত মামা", s:"একটা বাইকও ধরতে পারলেন না।" };
  }

  function gameOver(){
    if(!playing) return;
    playing = false; paused = false; clearDrive(); hideNearWhistle(); stopLoop();
    // personal best (local, guarded)
    var _best = loadBest();
    _best.games += 1;
    if(caught > _best.caught) _best.caught = caught;
    if(fine > _best.fine) _best.fine = fine;
    if(bestStreak > _best.streak) _best.streak = bestStreak;
    saveBest(_best);
    renderStartBest();
    // WEEKLY PERSONAL BEST (v29): this week's own best on this phone
    if(weeklyState.week !== weekKey()) weeklyState = loadWeekly();
    if(caught > weeklyState.bestCaught) weeklyState.bestCaught = caught;
    if(fine > weeklyState.bestFine) weeklyState.bestFine = fine;
    weeklyState.games += 1;
    saveWeekly(weeklyState);
    renderWeeklyBox();
    // DAILY CHALLENGE (v27): best-in-one-shift is only known at game over
    if(gameMode === 'shift' && caught > dailyState.shiftBest) dailyState.shiftBest = caught;
    if(bestStreak > dailyState.streakBest) dailyState.streakBest = bestStreak;
    saveDaily(dailyState);
    dailyCheckDone(false);
    renderDailyBox();
    jamActive = false; renderJamBanner();
    if(pauseOverlay) pauseOverlay.classList.remove('show');
    if(navArrow) navArrow.classList.remove('show');
    if(btnWhistle) btnWhistle.classList.remove('ready');
    playVoiceSlot('duty_end');
    // RANK (v28): the report card shows the LIFETIME rank, not the
    // one-game rank — plus lifetime catches and the road to the next rank.
    var lifeTotal = loadLifetime();
    var lr = rankForLifetime(lifeTotal);
    var rankSmall = 'মোট ' + bn(lifeTotal) + 'টা ধরা' + (lr.next ? ' • পরের পদবি ' + lr.next.t + ' — আরও ' + bn(lr.need) + 'টা' : ' • সবচেয়ে বড় পদবি!');
    if(rankUpThisGame) rankSmall = 'এই খেলায় নতুন পদবি পেয়েছো: ' + rankUpThisGame + '! • ' + rankSmall;
    document.getElementById('rankText').innerHTML = lr.t + '<small>' + rankSmall + '</small>';
    var frEl = document.getElementById('finalRank'); if(frEl) frEl.textContent = lr.t;
    var flEl = document.getElementById('finalLifetime'); if(flEl) flEl.textContent = bn(lifeTotal);
    renderRankBox();
    // ----- DUTY SHIFT result — shown on the report card only in shift
    // mode: time, caught, target and whether the shift was won. Time
    // running out below target is NOT a game-over loss. -----
    var shiftBox = document.getElementById('shiftResult');
    if(shiftBox){
      if(gameMode === 'shift'){
        var wonShift = caught >= SHIFT_TARGET;
        shiftBox.className = 'shift-result show ' + (wonShift ? 'won' : 'lost');
        document.getElementById('shiftResultTitle').textContent = wonShift ? 'শিফট জেতা হয়েছে!' : 'শিফট জেতা হয়নি';
        var shiftWhy = wonShift
          ? 'লক্ষ্য পূরণ — দারুণ ডিউটি হয়েছে, মামা!'
          : (shiftEndedByTime
              ? 'সময় শেষ হয়ে গেছে, তাই লক্ষ্যে পৌঁছানো যায়নি। এটা গেম ওভারের মতো হার নয় — পরের শিফটে আবার চেষ্টা করো!'
              : '৩ বার ভুল বাঁশিতে শিফট আগেই শেষ হয়ে গেছে। পরের শিফটে মাথা দেখে বাঁশি বাজিও, মামা!');
        document.getElementById('shiftResultBody').innerHTML =
          'মোড: <b>ডিউটি শিফট</b> • সময়: <b class="shift-nums">' + bn(SHIFT_SECONDS) + ' সেকেন্ড</b> • ধরা: <b class="shift-nums">' + bn(caught) + 'টা</b> • লক্ষ্য: <b class="shift-nums">' + bn(SHIFT_TARGET) + 'টা</b><br>' + shiftWhy;
      } else {
        shiftBox.className = 'shift-result';
      }
    }
    // DAILY CHALLENGE result box on the report card (v27)
    var dailyBoxEl = document.getElementById('dailyResult');
    if(dailyBoxEl){
      var dDef = DAILY_DEFS[dailyState.def];
      if(dailyState.done){
        dailyBoxEl.className = 'shift-result daily-result show won';
        document.getElementById('dailyResultTitle').textContent = 'আজকের চ্যালেঞ্জ শেষ হয়েছে!';
        document.getElementById('dailyResultBody').textContent = dDef.doneLine + ' (' + dDef.text + ' — ' + bn(dailyProgress()) + '/' + bn(dDef.target) + ')';
      } else {
        dailyBoxEl.className = 'shift-result daily-result show lost';
        document.getElementById('dailyResultTitle').textContent = 'আজকের চ্যালেঞ্জ চলছে';
        document.getElementById('dailyResultBody').textContent = dDef.text + ' — এখন ' + bn(dailyProgress()) + '/' + bn(dDef.target) + 'টা হয়েছে।';
      }
    }
    var fjEl = document.getElementById('finalJam'); if(fjEl) fjEl.textContent = bn(jamCleared);
    var fdEl = document.getElementById('finalDaily'); if(fdEl) fdEl.textContent = dailyState.done ? 'শেষ হয়েছে!' : bn(dailyProgress()) + '/' + bn(DAILY_DEFS[dailyState.def].target);
    var fwEl = document.getElementById('finalWeekly'); if(fwEl) fwEl.textContent = weeklyState.games>0 ? ('ধরা '+bn(weeklyState.bestCaught)+'টা • '+bn(weeklyState.bestFine)+' টাকা') : '—';
    var nfEl = document.getElementById('newsFoot'); if(nfEl && GAME_URL) nfEl.innerHTML = 'তৈরি করেছেন: মো. মাজহারুল ইসলাম পর্ব • © ২০২৬ মো. মাজহারুল ইসলাম পর্ব — সর্বস্বত্ব সংরক্ষিত<br>' + GAME_URL;
    document.getElementById('finalCaught').textContent = bn(caught);
    document.getElementById('finalFine').textContent = bn(fine);
    document.getElementById('finalWrong').textContent = bn(wrong);
    document.getElementById('finalEscaped').textContent = bn(escaped);
    document.getElementById('finalStreak').textContent = bn(bestStreak);
    document.getElementById('finalDistance').textContent = bn(Math.round(patrolMeters));
    document.getElementById('finalPlace').textContent = PLACES[placeIndex].name;
    try{ document.getElementById('finalBestCaught').textContent = bn(_best.caught); document.getElementById('finalBestFine').textContent = bn(_best.fine); document.getElementById('finalGames').textContent = bn(_best.games); }catch(e){}
    var funny;
    if(caught===0) funny = "আজ সব হেলমেট-ছাড়া বাইক মামাকে ফাঁকি দিল।";
    else if(fine>=5000) funny = bn(caught) + "টা চালান মানে আজ রাস্তায় নিয়ম চলেছে।";
    else funny = "হেলমেট ছাড়া বের হলে মামা থাকে — আজ " + bn(caught) + " জন ধরা!";
    document.getElementById('funnyLine').textContent = funny;
    // ----- newspaper headline: SHORT on purpose — max 2 lines on a
    // 360px phone (place + count + one punch line, nothing more) -----
    var placeName = PLACES[placeIndex].name;
    var headline;
    if(caught===0) headline = placeName + " — আজ একটাও ধরা পড়েনি";
    else headline = placeName + " — আজ " + bn(caught) + " বাইক ধরা, কারো রক্ষা নাই";
    var hlEl = document.getElementById('newsHeadline'); if(hlEl) hlEl.textContent = headline;
    var deckEl = document.getElementById('newsDeck');
    if(deckEl) deckEl.textContent = caught===0
      ? "হেলমেট-ছাড়া বাইকগুলো আজ ভাগ্যবান — সবাই মামার চোখ ফাঁকি দিয়ে পালিয়েছে।"
      : "হেলমেট ছাড়া বের হলেই বিপদ — মামা আজ " + placeName + " এলাকায় ছিলেন একদম সতর্ক।";
    try{
      var todayStr = new Date().toLocaleDateString('bn-BD', { day:'numeric', month:'long', year:'numeric' });
      document.getElementById('overDate').textContent = todayStr;
    }catch(e){ document.getElementById('overDate').textContent = "আজকের সংস্করণ"; }
    // ----- share text (game name + score; the shell owns the game link) -----
    var shiftShareLine = gameMode === 'shift'
      ? 'মোড: ডিউটি শিফট (' + bn(SHIFT_SECONDS) + ' সেকেন্ড) — ' + (caught >= SHIFT_TARGET ? 'শিফট জেতা হয়েছে!' : 'শিফট জেতা হয়নি') + ' (ধরা ' + bn(caught) + '/' + bn(SHIFT_TARGET) + ')\n'
      : '';
    var dailyShareLine = 'আজকের চ্যালেঞ্জ: ' + DAILY_DEFS[dailyState.def].text + ' — ' + (dailyState.done ? 'শেষ হয়েছে!' : bn(dailyProgress()) + '/' + bn(DAILY_DEFS[dailyState.def].target)) + '\n' +
      'জ্যাম ছাড়ানো হয়েছে: ' + bn(jamCleared) + ' বার\n';
    var shareUrl = GAME_URL || 'https://sergeant-mama.pages.dev/';
    lastResultText = 'আজকের চালান খাতা — সার্জেন্ট মামা: হুইসেল ওয়ালা\n' +
      headline + '\n' +
      'পদবি: ' + lr.t + ' (মোট ' + bn(lifeTotal) + 'টা ধরা)\n' +
      shiftShareLine +
      dailyShareLine +
      'বাইক ধরা: ' + bn(caught) + 'টা • জরিমানা: ' + bn(fine) + ' টাকা\n' +
      'সেরা ধারাবাহিক: ' + bn(bestStreak) + ' বার • পালিয়েছে: ' + bn(escaped) + 'টা • শেষ এলাকা: ' + PLACES[placeIndex].name + '\n' +
      'তোমার সেরা: ধরা ' + bn(_best.caught) + 'টা • জরিমানা ' + bn(_best.fine) + ' টাকা\n' +
      'নিয়ম ২টা: হেলমেট নেই, আর এক বাইকে ৩ জন।\n' +
      'তুমি কয়টা ধরতে পারো? সার্জেন্ট মামা: হুইসেল ওয়ালা খেলে দেখো!' +
      '\nতৈরি করেছেন: মো. মাজহারুল ইসলাম পর্ব • © ২০২৬ সর্বস্বত্ব সংরক্ষিত' +
      '\nএই সপ্তাহের সেরা (আমার ফোনে): ধরা ' + bn(weeklyState.bestCaught) + 'টা • জরিমানা ' + bn(weeklyState.bestFine) + ' টাকা' +
      '\nগেমের লিংক: ' + shareUrl;
    var enc = encodeURIComponent(lastResultText);
    document.getElementById('btnShareWA').href = 'https://api.whatsapp.com/send?text=' + enc;
    document.getElementById('btnShareFB').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(shareUrl) + '&quote=' + enc;
    document.getElementById('shareNote').textContent = '';
    showScreen('over');
  }

  // ---------- share actions ----------
  function shareNote(msg){
    var el = document.getElementById('shareNote');
    if(el) el.textContent = msg;
  }
  var btnShareNative = document.getElementById('btnShareNative');
  if(btnShareNative){
    btnShareNative.addEventListener('click', function(){
      var data = { title:'সার্জেন্ট মামা: হুইসেল ওয়ালা', text:lastResultText };
      if(GAME_URL) data.url = GAME_URL;
      if(navigator.share){
        navigator.share(data).then(function(){ shareNote('শেয়ার হয়ে গেছে!'); })
          .catch(function(){ /* user closed the sheet — nothing to do */ });
      } else if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(lastResultText).then(function(){
          shareNote('শেয়ার এই ফোনে সরাসরি হয় না — লেখাটা কপি করে দিলাম, পেস্ট করে পাঠাও।');
        }).catch(function(){ shareNote('নিচের হোয়াটসঅ্যাপ / ফেসবুক বোতাম দিয়ে শেয়ার করো।'); });
      } else {
        shareNote('নিচের হোয়াটসঅ্যাপ / ফেসবুক বোতাম দিয়ে শেয়ার করো।');
      }
    });
  }
  var btnCopyResult = document.getElementById('btnCopyResult');
  if(btnCopyResult){
    btnCopyResult.addEventListener('click', function(){
      function done(){ shareNote('লেখা কপি হয়ে গেছে — যেখানে খুশি পেস্ট করো।'); }
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(lastResultText).then(done).catch(function(){ shareNote('কপি হলো না — ছবি সেভ করে শেয়ার করো।'); });
      } else { shareNote('কপি এই ব্রাউজারে হয় না — ছবি সেভ করে শেয়ার করো।'); }
    });
  }
  var btnDownloadCard = document.getElementById('btnDownloadCard');
  if(btnDownloadCard){
    btnDownloadCard.addEventListener('click', function(){
      // CHALLAN REPORT as a shareable image — exactly 1080 x 1350
      // (4:5 portrait, the size that fills a phone feed). All type is kept
      // large (30px+) so every stat stays readable on a phone screen.
      var c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
      var g = c.getContext('2d');
      function wrap(text, maxW){
        var words = String(text).split(' '), lines = [], cur = '';
        for(var i=0;i<words.length;i++){
          var test = cur ? cur + ' ' + words[i] : words[i];
          if(g.measureText(test).width <= maxW || !cur) cur = test;
          else { lines.push(cur); cur = words[i]; }
        }
        if(cur) lines.push(cur);
        return lines;
      }
      g.fillStyle = '#fffef8'; g.fillRect(0, 0, 1080, 1350);
      g.strokeStyle = '#111111'; g.lineWidth = 10; g.strokeRect(24, 24, 1032, 1302);
      g.lineWidth = 2; g.strokeRect(40, 40, 1000, 1270);
      g.textAlign = 'center'; g.fillStyle = '#111111';
      // top bar: place / short date / price — one row, measured widths fit
      g.font = '700 28px "Hind Siliguri", sans-serif';
      g.textAlign = 'left'; g.fillText('ঢাকা, বাংলাদেশ', 70, 92);
      g.textAlign = 'right'; g.fillText('মূল্য: একটা হেলমেট', 1010, 92);
      g.textAlign = 'center';
      var dateTxt = document.getElementById('overDate').textContent || '';
      g.font = '600 26px "Hind Siliguri", sans-serif'; g.fillStyle = '#444444';
      g.fillText(dateTxt, 540, 92);
      g.strokeStyle = '#111111'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(60, 112); g.lineTo(1020, 112); g.stroke();
      // kicker row (left) + stamp (right, in its own space — never over the title)
      g.textAlign = 'left'; g.fillStyle = '#444444';
      g.font = '800 29px "Hind Siliguri", sans-serif';
      g.fillText('সার্জেন্ট মামার নিজের খাতা', 70, 164);
      g.save();
      g.translate(915, 152); g.rotate(-0.07);
      g.font = '900 30px "Hind Siliguri", sans-serif';
      var stampW = g.measureText('ডিউটি শেষ').width + 34;
      g.strokeStyle = '#d92d20'; g.lineWidth = 4;
      g.strokeRect(-stampW/2, -26, stampW, 52);
      g.fillStyle = '#d92d20'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('ডিউটি শেষ', 0, 2);
      g.restore();
      g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      // masthead — title fits on one line at 88px (measured ~820px wide)
      g.fillStyle = '#111111'; g.font = '900 88px "Hind Siliguri", sans-serif';
      g.fillText('আজকের চালান খাতা', 540, 264);
      g.font = '700 34px "Hind Siliguri", sans-serif'; g.fillStyle = '#333333';
      g.fillText('টহল চালান বিশেষ সংখ্যা  •  হুইসেল ওয়ালা', 540, 312);
      // double rule under masthead (classic newspaper)
      g.lineWidth = 6; g.beginPath(); g.moveTo(60, 334); g.lineTo(1020, 334); g.stroke();
      g.lineWidth = 2; g.beginPath(); g.moveTo(60, 346); g.lineTo(1020, 346); g.stroke();
      // headline — short by construction, wrapped to MAX 2 lines
      var headlineTxt = (document.getElementById('newsHeadline') || {}).textContent || '';
      g.fillStyle = '#111111'; g.font = '900 52px "Hind Siliguri", sans-serif';
      var hl = wrap(headlineTxt, 920), hy = 404;
      for(var hi=0; hi<Math.min(2, hl.length); hi++){ g.fillText(hl[hi], 540, hy); hy += 58; }
      // deck — MAX 2 lines
      var deckTxt = (document.getElementById('newsDeck') || {}).textContent || '';
      g.font = '600 30px "Hind Siliguri", sans-serif'; g.fillStyle = '#333333';
      var dk = wrap(deckTxt, 900), dy = hy + 8;
      for(var di=0; di<Math.min(2, dk.length); di++){ g.fillText(dk[di], 540, dy); dy += 36; }
      g.strokeStyle = '#999999'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(90, dy + 6); g.lineTo(990, dy + 6); g.stroke();
      // rank strip (fixed height, flows from the deck — no fixed y to collide with)
      var rankEl = document.getElementById('rankText');
      var rankTitle = rankEl ? rankEl.childNodes[0].textContent : '';
      var ry = dy + 16;
      g.fillStyle = '#111111'; g.fillRect(70, ry, 940, 60);
      g.fillStyle = '#ffffff'; g.font = '900 36px "Hind Siliguri", sans-serif';
      g.fillText('পদবি: ' + rankTitle + ' • মোট ' + bn(loadLifetime()) + 'টা ধরা', 540, ry + 40);
      // 2x2 stat boxes (fixed heights, flowing y)
      var sy = ry + 76;
      function statBox(x, y, label, value, green){
        g.fillStyle = '#ffffff'; g.fillRect(x, y, 460, 100);
        g.strokeStyle = '#111111'; g.lineWidth = 4; g.strokeRect(x, y, 460, 100);
        g.fillStyle = '#555555'; g.font = '800 30px "Hind Siliguri", sans-serif';
        g.fillText(label, x + 230, y + 36);
        g.fillStyle = green ? '#0b5c42' : '#111111'; g.font = '900 52px Archivo, "Hind Siliguri", sans-serif';
        g.fillText(value, x + 230, y + 84);
      }
      statBox(70, sy, 'বাইক ধরা হয়েছে', bn(caught) + 'টা', false);
      statBox(550, sy, 'মোট জরিমানা', bn(fine) + ' টাকা', true);
      statBox(70, sy + 112, 'সেরা ধারাবাহিক ধরা', bn(bestStreak) + ' বার', false);
      statBox(550, sy + 112, 'পালিয়ে গেছে', bn(escaped) + 'টা', false);
      // detail rows — same 4 rows as the on-screen card
      var ly = sy + 236;
      function statRow(y, label, value){
        g.fillStyle = '#ffffff'; g.fillRect(70, y, 940, 38);
        g.strokeStyle = '#111111'; g.lineWidth = 3; g.strokeRect(70, y, 940, 38);
        g.fillStyle = '#111111'; g.font = '600 29px "Hind Siliguri", sans-serif';
        g.textAlign = 'left'; g.fillText(label, 100, y + 28);
        g.textAlign = 'right'; g.font = '800 29px Archivo, "Hind Siliguri", sans-serif';
        g.fillText(value, 980, y + 28);
        g.textAlign = 'center';
      }
      statRow(ly, 'ভুল ট্যাপ', bn(wrong) + ' বার');
      statRow(ly + 38, 'টহল দেওয়া হয়েছে', bn(Math.round(patrolMeters)) + ' মিটার');
      statRow(ly + 76, 'শেষ এলাকা', PLACES[placeIndex].name);
      statRow(ly + 114, 'ঘুষ', 'নেই');
      // DUTY SHIFT rows — the downloaded card carries the shift result too
      // + JAM + DAILY rows (v27). In shift mode the daily status rides on
      // the shift-result row so the card never grows past the border.
      var extraY = 0;
      var rowY = ly + 152;
      if(gameMode === 'shift'){
        statRow(rowY, 'মোড', 'ডিউটি শিফট • ' + bn(SHIFT_SECONDS) + ' সেকেন্ড'); rowY += 38;
        var shiftVal = (caught >= SHIFT_TARGET ? 'জেতা হয়েছে! ' : 'জেতা হয়নি — ') + 'ধরা ' + bn(caught) + '/' + bn(SHIFT_TARGET) + 'টা';
        if(dailyState.done) shiftVal += ' • চ্যালেঞ্জ শেষ!';
        shiftVal += ' • জ্যাম ' + bn(jamCleared) + ' বার';
        statRow(rowY, 'শিফটের ফল', shiftVal); rowY += 38;
      } else {
        statRow(rowY, 'জ্যাম ছাড়ানো হয়েছে', bn(jamCleared) + ' বার'); rowY += 38;
        statRow(rowY, 'আজকের চ্যালেঞ্জ', dailyState.done ? 'শেষ হয়েছে!' : bn(dailyProgress()) + '/' + bn(DAILY_DEFS[dailyState.def].target)); rowY += 38;
      }
      extraY = rowY - (ly + 152);
      // funny line box — shorter and smaller text now that the card has two
      // extra rows in every mode; with the compact heights above, the box
      // always ends well above the footer text at the bottom
      var funnyH = 72;
      var fy = ly + 168 + extraY;
      g.fillStyle = '#fff7d6'; g.fillRect(70, fy, 940, funnyH);
      g.strokeStyle = '#111111'; g.lineWidth = 3; g.setLineDash([16, 10]); g.strokeRect(70, fy, 940, funnyH); g.setLineDash([]);
      g.fillStyle = '#111111'; g.font = '700 28px "Hind Siliguri", sans-serif';
      var funnyTxt = document.getElementById('funnyLine').textContent;
      var fl = wrap('মজার লাইন — ' + funnyTxt, 860);
      var fyy = fy + 32;
      for(var fi=0; fi<Math.min(2, fl.length); fi++){ g.fillText(fl[fi], 540, fyy); fyy += 30; }
      // footer — safely inside the inner border (bottom edge 1310)
      g.font = '700 20px "Hind Siliguri", sans-serif'; g.fillStyle = '#555555';
      g.fillText('তৈরি করেছেন: মো. মাজহারুল ইসলাম পর্ব  •  © ২০২৬ সর্বস্বত্ব সংরক্ষিত', 540, 1302);
      g.font = '700 28px "Hind Siliguri", sans-serif'; g.fillStyle = '#555555';
      if(GAME_URL){ g.font = '700 24px "Hind Siliguri", sans-serif'; g.fillStyle = '#0b5c42'; g.fillText(GAME_URL, 540, 1276); }
      else g.fillText('আজকের চালান খাতা • টহল বিভাগ • হেলমেট পরে এসো', 540, 1284);
      try{
        var a = document.createElement('a');
        a.download = 'ajker-challan-khata-sergeant-mama.png';
        a.href = c.toDataURL('image/png');
        document.body.appendChild(a); a.click(); a.remove();
        shareNote('চালান খাতার ছবি (১০৮০×১৩৫০) সেভ হচ্ছে — গ্যালারি থেকে শেয়ার করো।');
      }catch(e){ shareNote('ছবি সেভ হলো না — স্ক্রিনশট নিয়ে শেয়ার করো।'); }
    });
  }

  // touching a Play button starts the Three.js download a moment early
  ['btnPlay','btnShift'].forEach(function(id){
    var b = document.getElementById(id);
    if(b) b.addEventListener('pointerdown', function(){ loadThree(); }, { passive:true });
  });
  document.getElementById('btnPlay').addEventListener('click', function(){ startGame('endless'); });
  document.getElementById('btnShift').addEventListener('click', function(){ startGame('shift'); });
  document.getElementById('btnRestart').addEventListener('click', function(){ startGame(gameMode); });
  document.getElementById('btnHome').addEventListener('click', function(){ playing = false; stopLoop(); renderStartBest(); renderRankBox(); renderDiaryButton(); renderDailyBox(); renderWeeklyBox(); showScreen('start'); });
  document.getElementById('btnDiary').addEventListener('click', openDiary);
  document.getElementById('btnDiaryClose').addEventListener('click', closeDiary);
  var diaryOverlayEl = document.getElementById('diaryOverlay');
  if(diaryOverlayEl) diaryOverlayEl.addEventListener('click', function(e){ if(e.target === diaryOverlayEl) closeDiary(); });

  renderHUD();
  renderStartBest();
  renderRankBox();
  renderDiaryButton();
  renderDailyBox();
  renderWeeklyBox();
  applyControlMode();
  fitAppHeight();
  updateRotateGate();
  updatePatrolMid();
  showScreen('start');
  // v34: do NOT build the 3D world or run the render loop behind the
  // start screen. Three.js loads on Play (loadThree), initGL builds the
  // world inside startGameNow, and startLoop begins rendering then.

  // ---- Headless-test handle (v30) ----
  // Lets automated checks drive the REAL game in headless Chrome: read
  // state, start a mode, step next to a violator and whistle. No UI, no
  // advantage for a human player — every action here is also reachable by
  // tapping the on-screen buttons and keys. nearViolator only stands in
  // for walking over to the bike (steering itself is unchanged).
  window.__smTest = {
    state: function(){
      return { playing:playing, paused:paused, caught:caught, fine:fine, threeLoaded:(typeof THREE !== 'undefined'), loopRunning:(rafId != null),
        hearts:hearts, wrong:wrong, escaped:escaped, streak:streak,
        place:PLACES[placeIndex].name, placeIndex:placeIndex, mode:gameMode,
        shiftTimeLeft:shiftTimeLeft, bikes:bikes.length,
        violators:bikes.filter(function(b){ return !b.stopped && (!b.hasHelmet || b.riders>=3); }).length };
    },
    start: function(mode){ startGame(mode); },
    nearViolator: function(){
      var best=null, bd=1e9;
      for(var i=0;i<bikes.length;i++){ var b=bikes[i]; if(b.stopped) continue; if(b.hasHelmet && b.riders<3) continue;
        var d=distToSergeant(b); if(d<bd){ bd=d; best=b; } }
      if(!best || !sgPos) return false;
      if(best.axis==='ns'){ sgPos.x=best.group.position.x; sgPos.z=best.group.position.z - best.dir*1.5; }
      else { sgPos.x=best.group.position.x - best.dir*1.5; sgPos.z=best.group.position.z; }
      return true;
    },
    nearLegal: function(){
      var best=null, bd=1e9;
      for(var i=0;i<bikes.length;i++){ var b=bikes[i]; if(b.stopped) continue; if(!b.hasHelmet || b.riders>=3) continue;
        var d=distToSergeant(b); if(d<bd){ bd=d; best=b; } }
      if(!best || !sgPos) return false;
      if(best.axis==='ns'){ sgPos.x=best.group.position.x; sgPos.z=best.group.position.z - best.dir*1.5; }
      else { sgPos.x=best.group.position.x - best.dir*1.5; sgPos.z=best.group.position.z; }
      return true;
    },
    whistle: function(){ whistleCatch(); },
    controlMode: function(){ return controlMode; },
    setControl: function(m){ setControlMode(m); },
    voiceQueued: function(){ return voiceQueue.length + (voiceBusy ? 1 : 0); },
    joy: function(){ return { turn: joyTurn, thrust: joyThrust }; },
    sgPos: function(){ return sgPos ? { x: sgPos.x, z: sgPos.z, angle: sgAngle } : null; },
    placeBanner: function(){ return placeBannerName ? placeBannerName.textContent : ''; },
    skyHex: function(){ return scene3 && scene3.background ? '#'+scene3.background.getHexString() : ''; },
    teleport: function(x, z, angle){ if(sgPos){ sgPos.x = x; sgPos.z = z; } if(angle != null){ sgAngle = angle; camYaw = angle; } },
    setPlace: function(i){ placeIndex = Math.max(0, Math.min(PLACES.length-1, i)); applyPlace(false); },
    bikeList: function(){ return bikes.map(function(b){ return { x:b.group.position.x, z:b.group.position.z, dir:b.dir, axis:b.axis, stopped:b.stopped, riders:b.riders, helmet:b.hasHelmet }; }); },
    colliders: function(){ return { statik: colliders.length, place: placeColliders.map(function(l){ return l.length; }) }; },
    perf: function(){
      var meshes = 0, geos = {}, mats = {};
      if(scene3) scene3.traverse(function(o){ if(o.isMesh){ meshes++;
        if(o.geometry) geos[o.geometry.uuid] = 1;
        var mm = o.material; if(mm){ if(Array.isArray(mm)) mm.forEach(function(x){ mats[x.uuid]=1; }); else mats[mm.uuid]=1; } } });
      var instMeshes = 0, instCount = 0;
      if(scene3) scene3.traverse(function(o){ if(o.isInstancedMesh){ instMeshes++; instCount += o.count; } });
      return { meshes: meshes, instancedMeshes: instMeshes, instances: instCount,
        uniqueGeometries: Object.keys(geos).length, uniqueMaterials: Object.keys(mats).length,
        coarse: IS_COARSE, cullRegistered: _cullList.length,
        cullHidden: _cullList.filter(function(c){ return !c.o.visible; }).length,
        drawCalls: renderer && renderer.info ? renderer.info.render.calls : null,
        triangles: renderer && renderer.info ? renderer.info.render.triangles : null };
    }
  };

  // v47: ready — remove the loading screen
  var _ld = document.getElementById('smLoading'); if(_ld) _ld.remove();

  // v47: a tap on Play before game.js finished loading is queued by the
  // tiny inline stub in index.html; honour it now that we are ready.
  if(window.__smQueuedMode){ var _qm = window.__smQueuedMode; window.__smQueuedMode = null; startGame(_qm); }
  else if(window.__smQueuedAction === 'diary'){ window.__smQueuedAction = null; openDiary(); }
  else if(window.__smQueuedAction === 'settings'){ window.__smQueuedAction = null; openSettings(); }
})();
