const $ = id => document.getElementById(id);
let rType = "lost", claimFor = null;

function toast(msg, err) {
  const t = $("toast");
  t.textContent = msg; t.className = "toast show" + (err ? " err" : "");
  clearTimeout(t._h); t._h = setTimeout(() => (t.className = "toast"), 2600);
}
const options = (list, first) => (first ? `<option value="">${first}</option>` : "") + list.map(x => `<option>${x}</option>`).join("");
const fmt = d => new Date(d + "T00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });

function showUser() {
  const u = db.user();
  $("uState").textContent = u ? `Saved · ${u.name} (${u.id})` : "Details not saved yet";
}
function saveUser() {
  const u = { id: $("uId").value.trim(), name: $("uName").value.trim() };
  if (!/^\d{9}$/.test(u.id)) return toast("Student ID must be 9 digits", true);
  if (u.name.length < 3) return toast("Please write your full name", true);
  db.set("user", u); showUser(); toast("Details saved");
}

function card(i) {
  const mine = i.owner === "me";
  const pending = db.claims().some(c => c.item === i.ref && c.from === "me" && c.status === "pending");
  let action = "";
  if (i.status === "returned") action = `<div class="note">Returned to its owner</div>`;
  else if (mine) action = `<div class="note">You reported this item</div>`;
  else if (i.type === "found") action = `<button class="primary" data-claim="${i.ref}" ${pending ? "disabled" : ""}>${pending ? "Claim sent" : "This is mine"}</button>`;
  else action = `<div class="note">Found it? Hand it to Student Services and mention ${i.ref}</div>`;
  return `<div class="item ${mine ? "mine" : ""} ${i.status === "returned" ? "done" : ""}">
    <span class="type ${i.type}">${i.type}</span>
    <h4>${i.title}</h4>
    <div class="meta">${i.ref} · ${i.cat} · ${i.place} · ${fmt(i.date)}</div>
    <div class="desc">${i.desc}</div>
    ${action}
  </div>`;
}

function renderBrowse() {
  const q = $("q").value.trim().toLowerCase();
  const list = db.items().filter(i =>
    (!$("fType").value || i.type === $("fType").value) &&
    (!$("fCat").value || i.cat === $("fCat").value) &&
    (!$("fLoc").value || i.place === $("fLoc").value) &&
    (!q || (i.title + " " + i.desc + " " + i.cat).toLowerCase().includes(q)));
  $("resultCount").textContent = `${list.length} item${list.length === 1 ? "" : "s"} found`;
  $("items").innerHTML = list.map(card).join("") || `<p class="muted">Nothing matches your search.</p>`;
  $("items").querySelectorAll("[data-claim]").forEach(b => (b.onclick = () => openClaim(b.dataset.claim)));
}

function openClaim(ref) {
  const item = db.items().find(i => i.ref === ref);
  claimFor = ref; $("mTitle").textContent = `Claim: ${item.title}`; $("mProof").value = "";
  $("mSend").disabled = false; $("modal").classList.add("show");
}
function sendClaim() {
  $("mSend").disabled = true;
  const c = claimItem(claimFor, $("mProof").value.trim());
  if (!c) { $("mSend").disabled = false; return; }
  $("modal").classList.remove("show");
  toast(`Claim ${c.ref} sent – the finder will review it`);
  renderBrowse(); renderMine();
}

function submitReport() {
  const item = reportItem({ type: rType, title: $("rTitle").value.trim(), cat: $("rCat").value, place: $("rLoc").value, date: $("rDate").value, desc: $("rDesc").value.trim() });
  if (!item) return;
  toast(`Reported – your reference is ${item.ref}`);
  $("rState").textContent = `Last report: ${item.ref} (${item.type})`;
  $("rTitle").value = ""; $("rDesc").value = "";
  const m = possibleMatches(item);
  $("matches").innerHTML = m.length ? `<h3>Possible matches for ${item.title}</h3><div class="rooms">${m.map(card).join("")}</div>` : "";
  $("matches").querySelectorAll("[data-claim]").forEach(b => (b.onclick = () => openClaim(b.dataset.claim)));
  renderBrowse(); renderMine();
}

function renderMine() {
  const items = db.items(), claims = db.claims();
  const title = ref => (items.find(i => i.ref === ref) || {}).title;
  const mine = items.filter(i => i.owner === "me");
  $("myRows").innerHTML = mine.length ? mine.map(i => `<tr><td>${i.ref}</td><td><span class="type ${i.type}">${i.type}</span></td><td>${i.title}</td><td>${i.place}</td>
    <td><span class="st ${i.status}">${i.status}</span></td>
    <td>${i.type === "lost" && i.status === "open" ? `<button class="ok" data-got="${i.ref}">I got it back</button>` : ""}</td></tr>`).join("")
    : `<tr><td colspan="6" class="muted">You have not reported anything yet.</td></tr>`;

  const incoming = claims.filter(c => c.status === "pending" && mine.some(i => i.ref === c.item));
  $("count").textContent = incoming.length;
  $("inRows").innerHTML = incoming.length ? incoming.map(c => `<tr><td>${c.ref}</td><td>${title(c.item)}</td><td><b>${nameOf(c.from)}</b></td><td>${c.proof}</td>
    <td><button class="ok" data-ok="${c.ref}">Approve</button><button class="danger" data-no="${c.ref}">Reject</button></td></tr>`).join("")
    : `<tr><td colspan="5" class="muted">No claims waiting for you.</td></tr>`;

  const outgoing = claims.filter(c => c.from === "me");
  $("emptyOut").style.display = outgoing.length ? "none" : "block";
  $("outRows").innerHTML = outgoing.map(c => {
    const i = items.find(x => x.ref === c.item);
    return `<tr><td>${c.ref}</td><td>${i.title}</td><td>${i.place}</td><td><span class="st ${c.status}">${c.status}</span></td>
    <td>${c.status === "pending" ? `<button class="danger" data-cancel="${c.ref}">Cancel</button>` : ""}</td></tr>`;
  }).join("");

  const on = (sel, fn) => document.querySelectorAll(sel).forEach(b => (b.onclick = () => { b.disabled = true; fn(b); renderMine(); renderBrowse(); }));
  on("[data-ok]", b => approveClaim(b.dataset.ok) && toast("Approved – the item is marked as returned"));
  on("[data-no]", b => setClaim(b.dataset.no, "rejected"));
  on("[data-cancel]", b => setClaim(b.dataset.cancel, "cancelled"));
  on("[data-got]", b => { markReturned(b.dataset.got); toast("Great news – marked as returned"); });
}

$("rCat").innerHTML = options(CATEGORIES);
$("rLoc").innerHTML = options(PLACES);
$("fCat").innerHTML = options(CATEGORIES, "All categories");
$("fLoc").innerHTML = options(PLACES, "All places");
$("rDate").max = new Date().toISOString().slice(0, 10);
const u = db.user();
if (u) { $("uId").value = u.id; $("uName").value = u.name; }
showUser();
$("saveUser").onclick = saveUser;
$("submitReport").onclick = submitReport;
$("rType").querySelectorAll(".chip").forEach(c => (c.onclick = () => {
  rType = c.dataset.t;
  $("rType").querySelectorAll(".chip").forEach(x => x.classList.toggle("on", x === c));
}));
["q", "fType", "fCat", "fLoc"].forEach(id => ($(id).oninput = $(id).onchange = renderBrowse));
$("mCancel").onclick = () => $("modal").classList.remove("show");
$("mSend").onclick = sendClaim;
document.querySelectorAll(".tab").forEach(t => (t.onclick = () => {
  document.querySelectorAll(".tab").forEach(x => x.classList.toggle("active", x === t));
  document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === t.dataset.view));
  if (t.dataset.view === "browse") renderBrowse();
  if (t.dataset.view === "mine") renderMine();
}));
renderBrowse(); renderMine();
