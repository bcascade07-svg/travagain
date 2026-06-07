/* ============================================================
   TravAgain — app logic
   Plain JavaScript, no build step. Everything is saved in your
   browser (localStorage), so your profile, trips, and photos
   stay on this computer.
   ============================================================ */

/* ---------------- state ---------------- */
const STORE_KEY = "travagain_v1";
const defaultState = {
  profile: null,            // set during onboarding
  points: 0,
  apiKey: "",
  apiModel: "claude-sonnet-4-6",
  itinerary: {},            // destId -> [ {day, time, name, area, mapsQuery} ]
  trips: [],                // [ {id, destId, destName, date, photos:[{src,cap}], reviews:[{activity,stars,text}] } ]
};
let S = load();

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return Object.assign({}, defaultState, JSON.parse(raw));
  } catch (e) {}
  return JSON.parse(JSON.stringify(defaultState));
}
function save() { localStorage.setItem(STORE_KEY, JSON.stringify(S)); renderPoints(); }
function addPoints(n, why) {
  S.points += n; save();
  toast(`+${n} points — ${why}`);
}

/* ---------------- tiny helpers ---------------- */
const $ = sel => document.querySelector(sel);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => (s || "").replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;" }[c]));
const dest = id => DESTINATIONS.find(d => d.id === id);

function toast(msg) {
  let t = $("#toast");
  if (!t) { t = el("div"); t.id = "toast"; document.body.appendChild(t);
    Object.assign(t.style, { position:"fixed", bottom:"24px", left:"50%", transform:"translateX(-50%)",
      background:"#1d3142", color:"#fff", padding:"12px 20px", borderRadius:"999px", fontWeight:"700",
      boxShadow:"0 10px 30px rgba(0,0,0,.25)", zIndex:"999", opacity:"0", transition:"opacity .25s" }); }
  t.textContent = msg; t.style.opacity = "1";
  clearTimeout(t._h); t._h = setTimeout(() => t.style.opacity = "0", 2200);
}

/* ---------------- routing ---------------- */
const VIEWS = ["home","discover","detail","concierge","trip","remember","settings"];
let currentDestId = null;

function go(view, arg) {
  if (view === "detail" && arg) currentDestId = arg;
  VIEWS.forEach(v => $("#view-" + v).classList.toggle("hidden", v !== view));
  document.querySelectorAll(".nav button").forEach(b => b.classList.toggle("active", b.dataset.view === view));
  window.scrollTo(0, 0);
  if (view === "home") renderHome();
  if (view === "discover") renderDiscover();
  if (view === "detail") renderDetail();
  if (view === "concierge") renderConcierge();
  if (view === "trip") renderTrip();
  if (view === "remember") renderRemember();
  if (view === "settings") renderSettings();
}

/* ---------------- profile / match scoring ---------------- */
function matchScore(d) {
  if (!S.profile) return 60;
  let score = 40;
  const picked = S.profile.vibes || [];
  const overlap = d.vibes.filter(v => picked.includes(v)).length;
  score += overlap * 12;
  if (S.profile.travel && d.travelType.includes(S.profile.travel)) score += 10;
  if (S.profile.kids && d.vibes.includes("family")) score += 8;
  if (S.profile.kids === false && d.vibes.includes("romance")) score += 4;
  if (S.profile.month && d.bestMonths.includes(S.profile.month)) score += 12;
  if (S.profile.adventurous && d.offBeaten) score += 8;
  return Math.max(20, Math.min(99, score));
}

/* ---------------- HOME ---------------- */
function renderHome() {
  const v = $("#view-home");
  const name = S.profile ? S.profile.name : "";
  v.innerHTML = `
    <div class="hero">
      <h1>Travel like you've been there before.</h1>
      <p>One place to <b>plan</b>, <b>live</b>, and <b>remember</b> every trip — powered by the insider knowledge of people who've actually been there.</p>
      <p class="tagline">"How many times have you left an amazing place thinking: if I went again, I'd do it so much better."</p>
      <div style="margin-top:8px">
        ${S.profile
          ? `<button class="btn" id="home-discover">See trips picked for ${esc(name)} →</button>`
          : `<button class="btn" id="home-start">Build my traveler profile →</button>`}
        <button class="btn secondary" id="home-ask" style="margin-left:8px">Ask the concierge</button>
      </div>
    </div>
    <div class="phases">
      <div class="phase-card"><div class="pemoji">🧭</div><h3>1 · Plan</h3>
        <p>Tell us how you like to travel. We surface destinations — even off-the-beaten-path ones like Lake Annecy — and build a full itinerary.</p></div>
      <div class="phase-card"><div class="pemoji">📍</div><h3>2 · Travel</h3>
        <p>On the road: directions, parking tips, and "I've got a free afternoon — what now?" suggestions from people who were just there.</p></div>
      <div class="phase-card"><div class="pemoji">📖</div><h3>3 · Remember</h3>
        <p>Upload photos and notes; we build a shareable album so you never forget the seaside shack you stumbled onto.</p></div>
    </div>
    <h2 class="section-head" style="margin-top:34px">${S.profile ? "Picked for you" : "Where people are loving right now"}</h2>
    <p class="section-sub">Match scores get smarter as you tell us more about how you travel.</p>
    <div class="grid" id="home-grid"></div>
  `;
  const grid = $("#home-grid");
  DESTINATIONS.slice().sort((a,b) => matchScore(b)-matchScore(a)).slice(0,3).forEach(d => grid.appendChild(destCard(d)));
  $("#home-ask").onclick = () => go("concierge");
  if ($("#home-start")) $("#home-start").onclick = () => go("discover");
  if ($("#home-discover")) $("#home-discover").onclick = () => go("discover");
}

function destCard(d) {
  const c = el("div", "dcard");
  const score = matchScore(d);
  c.innerHTML = `
    <div class="banner" style="background:${d.gradient}">
      <div class="demoji">${d.emoji}</div>
    </div>
    <div class="body">
      <h3>${esc(d.name)}</h3>
      <div class="where">${esc(d.region)} · ${esc(d.country)}</div>
      <div class="tg">${esc(d.tagline)}</div>
      <div class="chips" style="margin-bottom:10px">
        ${d.offBeaten ? `<span class="chip off">✨ off the beaten path</span>` : ``}
        ${d.vibes.slice(0,3).map(vid => { const x = VIBES.find(v=>v.id===vid); return `<span class="chip">${x.emoji} ${x.label}</span>`; }).join("")}
      </div>
      <div class="match">${score}% match for you</div>
      <div class="matchbar"><div style="width:${score}%"></div></div>
    </div>`;
  c.onclick = () => go("detail", d.id);
  return c;
}

/* ---------------- DISCOVER (plan) ---------------- */
function renderDiscover() {
  const v = $("#view-discover");
  v.innerHTML = `
    <h2 class="section-head">Plan a trip</h2>
    <p class="section-sub">A concierge would ask how you like to travel before naming a place. So do we — then we match you to destinations, including ones you'd never have searched for.</p>
    ${profilePanel()}
    <div class="row" style="margin-bottom:18px">
      <div class="field"><label>Traveling in</label>
        <select id="f-month"><option value="">Any month</option>${MONTHS.map(m=>`<option ${S.profile&&S.profile.month===m?"selected":""}>${m}</option>`).join("")}</select></div>
      <div class="field"><label>Getting there</label>
        <select id="f-travel">
          <option value="">No preference</option>
          <option value="drive" ${S.profile&&S.profile.travel==="drive"?"selected":""}>Drive</option>
          <option value="fly" ${S.profile&&S.profile.travel==="fly"?"selected":""}>Fly</option>
        </select></div>
    </div>
    <h3 style="margin:10px 0 4px">Your matches</h3>
    <p class="section-sub">Sorted by how well they fit you.</p>
    <div class="grid" id="disc-grid"></div>
  `;
  wireProfilePanel();
  $("#f-month").onchange = () => { ensureProfile(); S.profile.month = $("#f-month").value; save(); renderDiscoverGrid(); };
  $("#f-travel").onchange = () => { ensureProfile(); S.profile.travel = $("#f-travel").value; save(); renderDiscoverGrid(); };
  renderDiscoverGrid();
}
function renderDiscoverGrid() {
  const grid = $("#disc-grid"); grid.innerHTML = "";
  DESTINATIONS.slice().sort((a,b)=>matchScore(b)-matchScore(a)).forEach(d => grid.appendChild(destCard(d)));
}

function ensureProfile() { if (!S.profile) S.profile = { name:"Traveler", vibes:[], kids:null, travel:"", month:"", adventurous:true }; }

function profilePanel() {
  ensureProfile();
  const p = S.profile;
  return `
  <div class="panel">
    <div class="field"><label>Your name <span class="hint">(so the app can talk to you)</span></label>
      <input type="text" id="p-name" value="${esc(p.name)}" placeholder="e.g. Brandon"></div>
    <div class="field"><label>What makes a trip great for you? <span class="hint">pick a few</span></label>
      <div class="toggle-grid" id="p-vibes">
        ${VIBES.map(vb => `<div class="toggle ${p.vibes.includes(vb.id)?"on":""}" data-vibe="${vb.id}">${vb.emoji} ${vb.label}</div>`).join("")}
      </div></div>
    <div class="row">
      <div class="field"><label>Traveling with kids?</label>
        <div class="toggle-grid">
          <div class="toggle ${p.kids===true?"on":""}" id="k-yes">👨‍👩‍👧 Yes</div>
          <div class="toggle ${p.kids===false?"on":""}" id="k-no">🍷 No</div>
        </div></div>
      <div class="field"><label>Adventurous / open to hidden gems?</label>
        <div class="toggle-grid">
          <div class="toggle ${p.adventurous?"on":""}" id="a-yes">✨ Surprise me</div>
          <div class="toggle ${!p.adventurous?"on":""}" id="a-no">🏖️ Keep it classic</div>
        </div></div>
    </div>
  </div>`;
}
function wireProfilePanel() {
  if (!$("#p-name")) return;
  $("#p-name").oninput = () => { ensureProfile(); S.profile.name = $("#p-name").value || "Traveler"; save(); };
  document.querySelectorAll("#p-vibes .toggle").forEach(t => t.onclick = () => {
    ensureProfile(); const id = t.dataset.vibe;
    const i = S.profile.vibes.indexOf(id);
    if (i>=0) S.profile.vibes.splice(i,1); else S.profile.vibes.push(id);
    t.classList.toggle("on"); save(); if ($("#disc-grid")) renderDiscoverGrid();
  });
  const setKids = v => { ensureProfile(); S.profile.kids = v; save(); $("#k-yes").classList.toggle("on",v===true); $("#k-no").classList.toggle("on",v===false); if($("#disc-grid")) renderDiscoverGrid(); };
  $("#k-yes").onclick = () => setKids(true); $("#k-no").onclick = () => setKids(false);
  const setAdv = v => { ensureProfile(); S.profile.adventurous = v; save(); $("#a-yes").classList.toggle("on",v); $("#a-no").classList.toggle("on",!v); if($("#disc-grid")) renderDiscoverGrid(); };
  $("#a-yes").onclick = () => setAdv(true); $("#a-no").onclick = () => setAdv(false);
}

/* ---------------- DETAIL ---------------- */
function renderDetail() {
  const d = dest(currentDestId); if (!d) return go("discover");
  const v = $("#view-detail");
  v.innerHTML = `
    <button class="btn secondary small" id="back" style="margin-bottom:16px">← All destinations</button>
    <div class="detail-hero" style="background:${d.gradient}">
      <h2>${d.emoji} ${esc(d.name)}</h2>
      <div style="opacity:.9;margin-bottom:8px">${esc(d.region)} · ${esc(d.country)} · ${esc(d.budget)} · best: ${d.bestMonths.join(", ")}</div>
      <p>${esc(d.summary)}</p>
      <div style="margin-top:14px">
        <button class="btn gold" id="build-it">🧭 Build my itinerary</button>
        <button class="btn secondary" id="ask-about" style="margin-left:8px">💬 Ask the concierge about ${esc(d.name)}</button>
      </div>
    </div>
    <div class="cols">
      <div>
        <h3>✨ Five-star choices</h3>
        ${d.fiveStar.map(f=>`<div class="act"><div class="note">${esc(f)}</div></div>`).join("")}
        <h3 style="margin-top:18px">🏨 Where to stay</h3>
        ${d.stays.map(s=>`<div class="act"><h4>${esc(s.name)}</h4><div class="meta">${esc(s.area)}</div><div class="note">${esc(s.note)}</div></div>`).join("")}
      </div>
      <div>
        <h3>📍 Things to do — the been-there version</h3>
        ${d.activities.map(a=>activityCard(a,d)).join("")}
      </div>
    </div>
  `;
  $("#back").onclick = () => go("discover");
  $("#build-it").onclick = () => { buildItinerary(d); go("trip"); };
  $("#ask-about").onclick = () => { go("concierge"); setTimeout(()=>askConcierge(`What should I know about ${d.name}?`), 60); };
  v.querySelectorAll("[data-addit]").forEach(b => b.onclick = () => { addToItinerary(d, b.dataset.addit); toast("Added to your itinerary"); });
  v.querySelectorAll("[data-maps]").forEach(b => b.onclick = () => window.open("https://www.google.com/maps/search/"+encodeURIComponent(b.dataset.maps),"_blank"));
}

function activityCard(a, d) {
  const wants = (a.wants||[]).map(w => `<span class="badge">${({photos:"📷 photos",parking:"🅿️ parking",links:"🔗 links",startpoint:"📌 start point"})[w]||w}</span>`).join(" ");
  return `<div class="act">
    <h4>${typeEmoji(a.type)} ${esc(a.name)}</h4>
    <div class="meta">${esc(a.area)} · ${esc(a.duration)} · ${esc(a.bestTime||"")}</div>
    <div class="note">${esc(a.note)}</div>
    ${a.parking?`<div class="parking">🅿️ ${esc(a.parking)}</div>`:""}
    <div class="actbtns">
      <button class="btn small" data-addit="${a.id}">+ Add to itinerary</button>
      <button class="btn secondary small" data-maps="${esc(a.mapsQuery||a.name)}">🗺️ Map / Waze</button>
      <span style="flex:1"></span>${wants}
    </div>
  </div>`;
}
function typeEmoji(t){ return ({food:"🍴",adventure:"🥾",relaxation:"🌅",culture:"🏛️",nature:"🌲"})[t]||"📍"; }

/* ---------------- ITINERARY / TRIP ---------------- */
function buildItinerary(d) {
  // Auto-generate a simple itinerary from the destination's activities.
  const acts = d.activities.slice();
  const plan = [];
  let day = 1, slot = 0;
  const times = ["9:00 AM","12:30 PM","4:00 PM"];
  acts.forEach(a => {
    plan.push({ id: a.id, day, time: times[slot], name: a.name, area: a.area, mapsQuery: a.mapsQuery||a.name });
    slot++; if (slot >= times.length) { slot = 0; day++; }
  });
  S.itinerary[d.id] = plan; save();
}
function addToItinerary(d, actId) {
  const a = d.activities.find(x=>x.id===actId); if (!a) return;
  if (!S.itinerary[d.id]) S.itinerary[d.id] = [];
  const list = S.itinerary[d.id];
  const day = list.length ? Math.max(...list.map(x=>x.day)) : 1;
  list.push({ id:a.id, day, time:"Flexible", name:a.name, area:a.area, mapsQuery:a.mapsQuery||a.name });
  save();
}

function renderTrip() {
  const v = $("#view-trip");
  const ids = Object.keys(S.itinerary).filter(id => S.itinerary[id] && S.itinerary[id].length);
  if (!ids.length) {
    v.innerHTML = `<div class="empty"><div class="big">🧭</div><h2>No itinerary yet</h2><p>Pick a destination and hit "Build my itinerary."</p><button class="btn" onclick="go('discover')">Plan a trip →</button></div>`;
    return;
  }
  const id = currentDestId && S.itinerary[currentDestId]?.length ? currentDestId : ids[0];
  const d = dest(id);
  const days = [...new Set(S.itinerary[id].map(s=>s.day))].sort((a,b)=>a-b);
  v.innerHTML = `
    <h2 class="section-head">📍 ${esc(d.name)} — your itinerary</h2>
    <p class="section-sub">Tap a stop for directions. On the road and have a gap? Use the magic button below.</p>
    ${ids.length>1?`<div class="suggest">${ids.map(x=>`<button data-trip="${x}" ${x===id?'style="background:var(--teal);color:#fff"':''}>${esc(dest(x).name)}</button>`).join("")}</div>`:""}
    <div id="it-days"></div>
    <div class="panel" style="margin-top:10px">
      <h3 style="margin-top:0">⏱️ Real-time: I've got a free gap</h3>
      <p class="section-sub" style="margin-bottom:12px">Cut a tour short? Tell us how long you have and we'll suggest something nearby that fits.</p>
      <div class="row">
        <div class="field"><label>Free time (hours)</label><input type="text" id="gap-hours" placeholder="e.g. 2"></div>
        <div class="field" style="display:flex;align-items:flex-end"><button class="btn gold" id="gap-go">Fill my gap →</button></div>
      </div>
      <div id="gap-out"></div>
    </div>
    <div style="margin-top:18px">
      <button class="btn" id="start-trip">📖 I'm back — start my trip album</button>
    </div>
  `;
  const dd = $("#it-days");
  days.forEach(dy => {
    const box = el("div","day"); box.innerHTML = `<h4>Day ${dy}</h4>`;
    S.itinerary[id].filter(s=>s.day===dy).forEach((s,i) => {
      const slot = el("div","slot");
      slot.innerHTML = `<div class="time">${esc(s.time)}</div>
        <div class="what"><b>${esc(s.name)}</b><br><small>${esc(s.area)}</small></div>
        <button title="remove">×</button>`;
      slot.querySelector(".what").style.cursor="pointer";
      slot.querySelector(".what").onclick = () => window.open("https://www.google.com/maps/search/"+encodeURIComponent(s.mapsQuery),"_blank");
      slot.querySelector("button").onclick = () => { const arr=S.itinerary[id]; arr.splice(arr.indexOf(s),1); save(); renderTrip(); };
      box.appendChild(slot);
    });
    dd.appendChild(box);
  });
  v.querySelectorAll("[data-trip]").forEach(b=>b.onclick=()=>{ currentDestId=b.dataset.trip; renderTrip(); });
  $("#gap-go").onclick = () => fillGap(d);
  $("#start-trip").onclick = () => { currentDestId = id; go("remember"); };
}

function fillGap(d) {
  const hrs = parseFloat($("#gap-hours").value) || 0;
  const out = $("#gap-out");
  if (!hrs) { out.innerHTML = `<div class="notice">Enter how many hours you have.</div>`; return; }
  // pick activities that fit; short for small gaps, anything for big gaps
  const fits = d.activities.filter(a => {
    const dur = a.duration.toLowerCase();
    if (hrs < 2) return /quick|30|min/.test(dur);
    if (hrs < 4) return !/full day/.test(dur);
    return true;
  });
  const pick = (fits.length?fits:d.activities).slice(0,2);
  out.innerHTML = `<div style="margin-top:14px"><b>With ~${hrs}h near ${esc(d.name)}, try:</b></div>` +
    pick.map(a=>activityCard(a,d)).join("");
  out.querySelectorAll("[data-maps]").forEach(b=>b.onclick=()=>window.open("https://www.google.com/maps/search/"+encodeURIComponent(b.dataset.maps),"_blank"));
  out.querySelectorAll("[data-addit]").forEach(b=>b.onclick=()=>{ addToItinerary(d,b.dataset.addit); toast("Added"); renderTrip(); });
}

/* ---------------- CONCIERGE ---------------- */
let chatHistory = [];
function renderConcierge() {
  const v = $("#view-concierge");
  v.innerHTML = `
    <h2 class="section-head">💬 Your travel concierge</h2>
    <p class="section-sub">Ask anything about where to go or what to do. Built-in knowledge works offline; add a Claude API key in Settings to make answers fully live.</p>
    <div class="chat-wrap">
      <div class="suggest">
        <button>What should I know about Lake Annecy?</button>
        <button>Where should I eat in Annecy?</button>
        <button>I love hiking and food, where should I go?</button>
        <button>Best thing to do in Costa Rica for adventure?</button>
      </div>
      <div class="chat-log" id="chat-log"></div>
      <div class="chat-input">
        <input type="text" id="chat-in" placeholder="Ask your concierge...">
        <button class="btn" id="chat-send">Send</button>
      </div>
    </div>
  `;
  const log = $("#chat-log");
  if (!chatHistory.length) {
    const hi = S.profile?`Hi ${esc(S.profile.name)}! `:"Hi! ";
    pushBot(hi+"I'm your TravAgain concierge. Ask me where to go, where to eat, or what to do — I'll give you the been-there version, tuned to how you travel.");
  } else {
    chatHistory.forEach(m => addMsg(m.role, m.content, m.src));
  }
  v.querySelectorAll(".suggest button").forEach(b => b.onclick = () => askConcierge(b.textContent));
  $("#chat-send").onclick = () => { const t=$("#chat-in").value.trim(); if(t) askConcierge(t); };
  $("#chat-in").onkeydown = e => { if(e.key==="Enter"){ const t=$("#chat-in").value.trim(); if(t) askConcierge(t); } };
  log.scrollTop = log.scrollHeight;
}
function addMsg(role, content, src) {
  const log = $("#chat-log"); if(!log) return;
  const m = el("div","msg "+(role==="user"?"user":"bot"));
  m.innerHTML = esc(content).replace(/\n/g,"<br>") + (src?`<span class="src">📚 ${esc(src)}</span>`:"");
  log.appendChild(m); log.scrollTop = log.scrollHeight;
}
function pushBot(content, src){ chatHistory.push({role:"assistant",content,src}); addMsg("bot",content,src); }
function pushUser(content){ chatHistory.push({role:"user",content}); addMsg("user",content); }

async function askConcierge(text) {
  if ($("#chat-in")) $("#chat-in").value = "";
  pushUser(text);
  const log = $("#chat-log");
  const t = el("div","msg bot typing","Thinking…"); log.appendChild(t); log.scrollTop=log.scrollHeight;

  let answer, src;
  if (S.apiKey) {
    try { answer = await askClaude(text); src = "Live AI ("+S.apiModel+") + TravAgain knowledge base"; }
    catch (e) { answer = "(Live AI error: "+e.message+")\n\n"+localAnswer(text).text; src = localAnswer(text).src; }
  } else {
    const r = localAnswer(text); answer = r.text; src = r.src;
  }
  t.remove();
  pushBot(answer, src);
  if (chatHistory.filter(m=>m.role==="user").length === 1) addPoints(5, "asked your first question");
}

/* Build a knowledge string from seed data so even local answers are rich,
   and so the live AI is grounded in the founder's notes. */
function knowledgeBase() {
  return DESTINATIONS.map(d => {
    const acts = d.activities.map(a => `- ${a.name} (${a.area}; ${a.duration}; ${a.bestTime||""}). ${a.note}${a.parking?" Parking: "+a.parking:""}`).join("\n");
    return `## ${d.name}, ${d.country} (${d.region})\n${d.summary}\nBest months: ${d.bestMonths.join(", ")}. Stays: ${d.stays.map(s=>s.name+" ("+s.area+")").join("; ")}.\nTips:\n${acts}`;
  }).join("\n\n");
}

function localAnswer(text) {
  const q = text.toLowerCase();
  // 1) match a destination
  let d = DESTINATIONS.find(x => q.includes(x.name.toLowerCase()) || q.includes(x.id.replace("-"," ")) || (x.country && q.includes(x.country.toLowerCase())));
  // 2) recommendation request by vibe
  if (!d && /(where should i go|recommend|suggest|love|into|good for)/.test(q)) {
    const wanted = VIBES.filter(v => q.includes(v.id) || q.includes(v.label.toLowerCase().split(" ")[0]));
    const scored = DESTINATIONS.map(x => ({ x, n: x.vibes.filter(v=>wanted.some(w=>w.id===v)).length + matchScore(x)/100 }))
                               .sort((a,b)=>b.n-a.n);
    const top = scored.slice(0,2).map(s=>s.x);
    return { text:
      `Based on that${wanted.length?` (you mentioned ${wanted.map(w=>w.label.toLowerCase()).join(" & ")})`:""}, two I'd point you to:\n\n` +
      top.map(x=>`• ${x.name}, ${x.country} — ${x.tagline}`).join("\n\n") +
      `\n\nWant the been-there details on either? Just ask, e.g. "What should I know about ${top[0].name}?"`,
      src: "TravAgain destination match" };
  }
  if (d) {
    // sub-intent: eat / hike / stay / parking
    if (/eat|food|restaurant|sandwich|dinner|lunch|market/.test(q)) {
      const food = d.activities.filter(a=>a.type==="food");
      if (food.length) return { text:
        `Eating in ${d.name}:\n\n` + food.map(a=>`• ${a.name} — ${a.note}`).join("\n\n") +
        `\n\nAnd a five-star pick: ${d.fiveStar[0]}.`, src: `TravAgain · ${d.name}` };
    }
    if (/hike|hiking|walk|trail|run/.test(q)) {
      const h = d.activities.filter(a=>a.type==="adventure");
      if (h.length) return { text: `For hiking/active time in ${d.name}:\n\n`+h.map(a=>`• ${a.name} — ${a.note}${a.parking?` (Parking: ${a.parking})`:""}`).join("\n\n"), src:`TravAgain · ${d.name}` };
    }
    if (/stay|hotel|where to stay|sleep/.test(q)) {
      return { text: `Where to stay in ${d.name}:\n\n`+d.stays.map(s=>`• ${s.name} (${s.area}) — ${s.note}`).join("\n\n"), src:`TravAgain · ${d.name}` };
    }
    if (/park|parking/.test(q)) {
      const p = d.activities.filter(a=>a.parking);
      return { text: `Parking notes for ${d.name}:\n\n`+p.map(a=>`• ${a.name}: ${a.parking}`).join("\n"), src:`TravAgain · ${d.name}` };
    }
    // general overview
    return { text:
      `${d.name} — ${d.tagline}\n\n${d.summary}\n\nDon't-miss, the been-there version:\n` +
      d.activities.slice(0,4).map(a=>`• ${a.name}: ${a.note}`).join("\n\n") +
      `\n\nFive-star pick: ${d.fiveStar[0]}.\nWant me to build you a full itinerary? Open ${d.name} and tap "Build my itinerary."`,
      src: `TravAgain · ${d.name}` };
  }
  // fallback
  return { text:
    `I can help most with the places in my knowledge base right now: ${DESTINATIONS.map(x=>x.name).join(", ")}. ` +
    `Ask me "what should I know about [place]", "where should I eat", or tell me what you love (hiking, food, beaches…) and I'll recommend somewhere.\n\n` +
    `Add a Claude API key in Settings and I can answer about anywhere in the world, still grounded in real traveler tips.`,
    src: "TravAgain" };
}

async function askClaude(text) {
  const sys = `You are TravAgain, a warm, expert travel concierge. You help people "travel like they've been there before."
Give specific, been-there advice: exact spots, timing, parking, what to order. Keep it tight and friendly.
${S.profile?`The traveler is ${S.profile.name}. They love: ${(S.profile.vibes||[]).join(", ")||"unspecified"}. Kids: ${S.profile.kids}. Adventurous: ${S.profile.adventurous}. Tailor to this.`:""}
Use this verified traveler knowledge base when relevant; prefer it over generic advice:\n\n${knowledgeBase()}`;
  let msgs = chatHistory.filter(m=>m.role==="user"||m.role==="assistant").slice(-8)
    .map(m=>({ role: m.role==="assistant"?"assistant":"user", content: m.content }));
  // The Claude API requires the first message to be from the user, so drop any
  // leading assistant turns (e.g. the opening greeting).
  while (msgs.length && msgs[0].role === "assistant") msgs.shift();
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method:"POST",
    headers:{
      "content-type":"application/json",
      "x-api-key": S.apiKey,
      "anthropic-version":"2023-06-01",
      "anthropic-dangerous-direct-browser-access":"true",
    },
    body: JSON.stringify({ model: S.apiModel, max_tokens: 700, system: sys, messages: msgs }),
  });
  if (!res.ok) { const e = await res.text(); throw new Error(res.status+" "+e.slice(0,120)); }
  const data = await res.json();
  return (data.content||[]).map(c=>c.text).join("").trim() || "(no answer)";
}

/* ---------------- REMEMBER (album) ---------------- */
function renderRemember() {
  const v = $("#view-remember");
  const ids = Object.keys(S.itinerary).filter(id=>S.itinerary[id]?.length);
  // ensure a trip object exists for current dest
  let trip = S.trips.find(t=>t.destId===currentDestId);
  if (!trip && (currentDestId || ids.length)) {
    const id = currentDestId || ids[0];
    trip = { id:"trip-"+Date.now(), destId:id, destName:dest(id).name, date:new Date().toISOString().slice(0,10), photos:[], reviews:[] };
    S.trips.push(trip); currentDestId=id; save();
  }
  if (!trip) {
    v.innerHTML = `<div class="empty"><div class="big">📖</div><h2>No trips to remember yet</h2><p>Plan a trip first, then come back to build your album.</p><button class="btn" onclick="go('discover')">Plan a trip →</button></div>`;
    return;
  }
  const d = dest(trip.destId);
  v.innerHTML = `
    <h2 class="section-head">📖 ${esc(trip.destName)} — trip album</h2>
    <p class="section-sub">Upload photos and rate the stops you hit. Reviews help the next traveler — and earn you points toward future trips.</p>
    ${S.trips.length>1?`<div class="suggest">${S.trips.map(t=>`<button data-album="${t.destId}" ${t.destId===trip.destId?'style="background:var(--teal);color:#fff"':''}>${esc(t.destName)}</button>`).join("")}</div>`:""}

    <div class="panel">
      <h3 style="margin-top:0">📷 Photos</h3>
      <div class="dropzone" id="drop">Click to add photos from this trip<br><small>they stay on your computer</small></div>
      <input type="file" id="file" accept="image/*" multiple style="display:none">
      <div class="album-grid" id="album"></div>
    </div>

    <div class="panel">
      <h3 style="margin-top:0">⭐ Rate your stops</h3>
      <p class="section-sub" style="margin-bottom:10px">Each review = +10 points and helps the network.</p>
      <div id="reviews"></div>
    </div>

    <div class="panel">
      <h3 style="margin-top:0">✨ Your trip summary</h3>
      <button class="btn gold" id="gen">Generate shareable summary</button>
      <div id="summary" style="margin-top:14px"></div>
    </div>
  `;
  v.querySelectorAll("[data-album]").forEach(b=>b.onclick=()=>{ currentDestId=b.dataset.album; renderRemember(); });

  // photos
  const album = $("#album");
  function drawPhotos(){ album.innerHTML=""; trip.photos.forEach((p,i)=>{
    const pe=el("div","photo"); pe.innerHTML=`<img src="${p.src}"><div class="cap"><input type="text" value="${esc(p.cap||"")}" placeholder="caption…" style="border:none;padding:0;font-size:12px;width:100%"></div>`;
    pe.querySelector("input").oninput=e=>{ p.cap=e.target.value; save(); };
    album.appendChild(pe);
  }); }
  drawPhotos();
  $("#drop").onclick=()=>$("#file").click();
  $("#file").onchange=e=>{
    const files=[...e.target.files]; let added=0;
    files.forEach(f=>{ const r=new FileReader(); r.onload=()=>{ trip.photos.push({src:r.result,cap:""}); added++; save(); drawPhotos();
      if(added===1) addPoints(8,"added trip photos"); }; r.readAsDataURL(f); });
  };

  // reviews
  const rv = $("#reviews");
  d.activities.forEach(a=>{
    const existing = trip.reviews.find(r=>r.activity===a.id);
    const box=el("div","act");
    box.innerHTML=`<h4>${typeEmoji(a.type)} ${esc(a.name)}</h4>
      <div class="stars" style="font-size:22px;cursor:pointer;margin-bottom:6px"></div>
      <textarea placeholder="What would you tell the next traveler?">${esc(existing?existing.text:"")}</textarea>`;
    const starsEl=box.querySelector(".stars");
    let cur = existing?existing.stars:0;
    function drawStars(){ starsEl.innerHTML=[1,2,3,4,5].map(n=>`<span data-s="${n}">${n<=cur?"★":"☆"}</span>`).join(""); }
    drawStars();
    starsEl.querySelectorAll("span").forEach(s=>s.onclick=()=>{ cur=+s.dataset.s; drawStars(); saveReview(); });
    const ta=box.querySelector("textarea");
    ta.onblur=saveReview;
    function saveReview(){
      let r=trip.reviews.find(x=>x.activity===a.id);
      const isNew=!r;
      if(!r){ r={activity:a.id,stars:0,text:""}; trip.reviews.push(r); }
      r.stars=cur; r.text=ta.value;
      save();
      if(isNew && (cur>0||ta.value)) addPoints(10,"reviewed "+a.name);
    }
    rv.appendChild(box);
  });

  $("#gen").onclick=()=>{
    const reviewed=trip.reviews.filter(r=>r.stars>0||r.text);
    const avg = reviewed.length? (reviewed.reduce((s,r)=>s+r.stars,0)/reviewed.filter(r=>r.stars).length||0):0;
    const out=$("#summary");
    out.innerHTML = `
      <div class="detail-hero" style="background:${d.gradient}">
        <h2>${d.emoji} ${esc(trip.destName)}</h2>
        <div style="opacity:.9">${esc(trip.date)} · ${trip.photos.length} photos · ${reviewed.length} stops reviewed${avg?` · avg ${avg.toFixed(1)}★`:""}</div>
      </div>
      ${trip.photos.length?`<div class="album-grid">${trip.photos.slice(0,8).map(p=>`<div class="photo"><img src="${p.src}">${p.cap?`<div class="cap">${esc(p.cap)}</div>`:""}</div>`).join("")}</div>`:""}
      <div style="margin-top:16px">
        ${reviewed.map(r=>{const a=d.activities.find(x=>x.id===r.activity);return `<div class="act"><h4>${a?esc(a.name):""} ${"★".repeat(r.stars)}</h4>${r.text?`<div class="note">"${esc(r.text)}"</div>`:""}</div>`;}).join("")||`<p class="section-sub">Rate some stops above to fill out your album.</p>`}
      </div>
      <p class="notice" style="margin-top:14px">This is your shareable coffee-table summary. (In the full product: export to PDF, share a link, or order a printed album.)</p>
    `;
    addPoints(15,"created a trip album");
    out.scrollIntoView({behavior:"smooth"});
  };
}

/* ---------------- SETTINGS ---------------- */
function renderSettings() {
  const v = $("#view-settings");
  v.innerHTML = `
    <h2 class="section-head">⚙️ Settings</h2>
    <p class="section-sub">Make the concierge fully live by adding a Claude API key. Without one, the app still works using its built-in knowledge.</p>
    <div class="panel">
      <h3 style="margin-top:0">🤖 Live AI concierge</h3>
      <div class="field">
        <label>Anthropic API key ${S.apiKey?'<span class="key-ok">· connected ✓</span>':''}</label>
        <input type="password" id="api-key" value="${esc(S.apiKey)}" placeholder="sk-ant-...">
        <div class="hint" style="margin-top:6px">Stored only in this browser. Get one at console.anthropic.com. Direct browser calls are fine for a personal prototype; a real product would route through a server.</div>
      </div>
      <div class="field">
        <label>Model</label>
        <select id="api-model">
          <option value="claude-sonnet-4-6" ${S.apiModel==="claude-sonnet-4-6"?"selected":""}>Claude Sonnet 4.6 (fast, great default)</option>
          <option value="claude-opus-4-8" ${S.apiModel==="claude-opus-4-8"?"selected":""}>Claude Opus 4.8 (most capable)</option>
          <option value="claude-haiku-4-5-20251001" ${S.apiModel==="claude-haiku-4-5-20251001"?"selected":""}>Claude Haiku 4.5 (cheapest)</option>
        </select>
      </div>
      <button class="btn" id="save-key">Save</button>
    </div>
    <div class="panel">
      <h3 style="margin-top:0">🧹 Data</h3>
      <p class="section-sub">Everything is stored in this browser only.</p>
      <button class="btn secondary" id="reset">Reset all my data</button>
    </div>
  `;
  $("#save-key").onclick=()=>{ S.apiKey=$("#api-key").value.trim(); S.apiModel=$("#api-model").value; save(); toast("Saved"); renderSettings(); };
  $("#reset").onclick=()=>{ if(confirm("Erase your profile, trips, and photos on this device?")){ localStorage.removeItem(STORE_KEY); S=load(); chatHistory=[]; toast("Reset"); go("home"); } };
}

/* ---------------- boot ---------------- */
function renderPoints(){ const p=$("#points-val"); if(p) p.textContent=S.points; }
window.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".nav button").forEach(b => b.onclick = () => go(b.dataset.view));
  renderPoints();
  go("home");
});
window.go = go; // for inline onclick handlers
