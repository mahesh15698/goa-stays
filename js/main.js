// ===== EDIT THIS SECTION =====
const CONFIG = {
  phone: "91XXXXXXXXXX",              // country code + number, no + or spaces
  host: "Sanket",
  web3formsKey: "YOUR_WEB3FORMS_KEY", // free key from web3forms.com
  youtubeId: "VIDEO_ID",              // leave as is to hide the video section
  heroImage: "images/hero.webp",       // top banner photo; set to "" to use a property photo instead
  properties: [
    { id: "3BHK_Villa", name: "3 BHK Villa",
      tag: "Room for the whole family or a group of friends.",
      amenities: ["3 bedrooms", "2 bathrooms", "Full kitchen", "Pool", "Outside area"] },
    { id: "2BHK_Apartment", name: "2 BHK Apartment",
      tag: "A comfortable base for couples and small families.",
      amenities: ["2 bedrooms", "2 bathrooms", "Full kitchen", "Dining area", "Pool"] }
  ]
};
// =============================
// id must match the folder name inside images/

const PHOTOS = window.PHOTOS || {};
const $ = s => document.querySelector(s);
const wa = t => `https://wa.me/${CONFIG.phone}?text=${encodeURIComponent(t)}`;
const label = s => s.replace(/_/g, " ").replace(/([a-z])(\d)/i, "$1 $2").replace(/\s+/g, " ").trim().replace(/^./, c => c.toUpperCase());
const RANK = [/living/, /din/, /kitchen/, /bed/, /bath/, /outside|outdoor/, /pool/];
const rank = n => { const i = RANK.findIndex(r => r.test(n.toLowerCase())); return i < 0 ? RANK.length : i; };
const roomsOf = id => Object.keys(PHOTOS[id] || {}).sort((a, b) =>
  rank(a) - rank(b) || a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));

// general links
const general = `Hi ${CONFIG.host}, I’m planning a Goa trip. Dates: ___ Guests: ___`;
document.querySelectorAll('[data-wa="general"]').forEach(a => a.href = wa(general));
$("#key").value = CONFIG.web3formsKey;
if (CONFIG.youtubeId && CONFIG.youtubeId !== "VIDEO_ID") {
  $("#yt").src = `https://www.youtube.com/embed/${CONFIG.youtubeId}`;
} else { $("#video").hidden = true; $("#navvideo").hidden = true; }

// lightbox
const lb = $("#lb"), lbImg = $("#lbimg"), lbCap = $("#lbcap");
let list = [], idx = 0;
function show(i) {
  idx = (i + list.length) % list.length;
  lbImg.src = list[idx].src; lbImg.alt = list[idx].room;
  lbCap.textContent = `${list[idx].room} (${idx + 1} of ${list.length})`;
}
$("#lbx").onclick = () => lb.close();
$("#lbp").onclick = () => show(idx - 1);
$("#lbn").onclick = () => show(idx + 1);
lb.addEventListener("click", e => { if (e.target === lb || e.target.classList.contains("lbin")) lb.close(); });
document.addEventListener("keydown", e => {
  if (!lb.open) return;
  if (e.key === "ArrowLeft") show(idx - 1);
  if (e.key === "ArrowRight") show(idx + 1);
});

// properties
const box = $("#props"), sel = $("#propsel"), PREVIEW = 8;
CONFIG.properties.forEach(p => {
  const rooms = roomsOf(p.id);
  const all = rooms.flatMap(r => PHOTOS[p.id][r].map(src => ({ src, room: label(r) })));
  const el = document.createElement("article");
  el.className = "prop";
  el.innerHTML = `
    <div class="pb"><h3>${p.name}</h3><p>${p.tag}</p>
      <ul>${p.amenities.map(a => `<li>${a}</li>`).join("")}</ul>
      <a class="btn wa cta" href="${wa(`Hi ${CONFIG.host}, I’d like to check availability for the ${p.name}. Dates: ___ Guests: ___`)}">Check ${p.name} dates</a></div>
    <div class="chips" role="group" aria-label="Filter photos by room"></div>
    <div class="grid"></div><div class="more"></div>`;
  const chips = el.querySelector(".chips"), grid = el.querySelector(".grid"), more = el.querySelector(".more");
  let room = "All", expanded = false;

  function render() {
    const filtered = room === "All" ? all : all.filter(x => x.room === room);
    const shown = expanded ? filtered : filtered.slice(0, PREVIEW);
    grid.innerHTML = shown.map((x, i) =>
      `<button type="button" class="ph" data-i="${i}"><img src="${x.src}" alt="${p.name}: ${x.room}" loading="lazy"></button>`).join("");
    grid.querySelectorAll(".ph").forEach(b => b.onclick = () => { list = filtered; show(+b.dataset.i); lb.showModal(); });
    more.innerHTML = "";
    if (!expanded && filtered.length > PREVIEW) {
      const b = document.createElement("button");
      b.className = "btn"; b.type = "button"; b.textContent = `Show all ${filtered.length} photos`;
      b.onclick = () => { expanded = true; render(); };
      more.appendChild(b);
    }
    chips.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.textContent === room));
  }

  if (!all.length) {
    chips.remove(); grid.remove(); more.remove();
    el.insertAdjacentHTML("beforeend", `<p class="empty">Photos coming soon.</p>`);
  } else {
    ["All", ...rooms.map(label)].forEach(name => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = name;
      b.onclick = () => { room = name; expanded = false; render(); };
      chips.appendChild(b);
    });
    render();
  }
  box.appendChild(el);
  sel.add(new Option(p.name));
});
sel.add(new Option("Not sure yet"));

// hero background from the first outside/pool photo
const first = CONFIG.properties.map(p => roomsOf(p.id).find(r => /outside|pool/i.test(r)) && { id: p.id, r: roomsOf(p.id).find(r => /outside|pool/i.test(r)) }).find(Boolean);
const heroSrc = CONFIG.heroImage || (first && PHOTOS[first.id][first.r][0]);
if (heroSrc) document.documentElement.style.setProperty("--hero-img", `url("${new URL(heroSrc, document.baseURI).href}")`);

// form
const ci = $("#ci"), co = $("#co");
ci.min = co.min = new Date().toISOString().split("T")[0];
ci.onchange = () => { co.min = ci.value; };
const form = $("#enq"), msg = $("#msg");
form.addEventListener("submit", e => {
  e.preventDefault();
  msg.style.color = ""; msg.textContent = "Sending…";
  fetch("https://api.web3forms.com/submit", { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) })
    .then(r => r.json())
    .then(d => { if (!d.success) throw 0; msg.textContent = `Thank you. ${CONFIG.host} will contact you shortly.`; form.reset(); })
    .catch(() => { msg.style.color = "#b4492d"; msg.textContent = "Could not send. Please message us on WhatsApp instead."; });
});