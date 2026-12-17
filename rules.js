function reportItem(r) {
  if (!db.user()) return toast("Please save your student ID first", true);
  if (r.title.length < 3) return toast("Please write the item name", true);
  if (!r.date) return toast("Please choose the date", true);
  if (r.date > new Date().toISOString().slice(0, 10)) return toast("The date cannot be in the future", true);
  if (r.desc.length < 10) return toast("Please describe the item (at least 10 characters)", true);
  const item = { ref: newRef("LF"), ...r, owner: "me", status: "open" };
  db.saveItems([item, ...db.items()]);
  return item;
}

function possibleMatches(item) {
  const other = item.type === "lost" ? "found" : "lost";
  return db.items().filter(i => i.type === other && i.status === "open" && i.owner !== "me" && i.cat === item.cat);
}

function claimItem(ref, proof) {
  const item = db.items().find(i => i.ref === ref);
  const claims = db.claims();
  if (!db.user()) return toast("Please save your student ID first", true);
  if (item.type !== "found") return toast("Only found items can be claimed", true);
  if (item.owner === "me") return toast("You reported this item yourself", true);
  if (item.status === "returned") return toast("This item was already returned", true);
  if (claims.some(c => c.item === ref && c.from === "me" && c.status === "pending")) return toast("You already claimed this item", true);
  if (proof.length < 10) return toast("Describe a detail only the owner knows (at least 10 characters)", true);
  const claim = { ref: newRef("CL"), item: ref, from: "me", proof, status: "pending" };
  db.saveClaims([...claims, claim]);
  return claim;
}

function approveClaim(claimRef) {
  const claims = db.claims();
  const claim = claims.find(c => c.ref === claimRef);
  const item = db.items().find(i => i.ref === claim.item);
  if (item.status === "returned" || claim.status !== "pending") return toast("This item was already returned", true);
  db.saveClaims(claims.map(c => (c.ref === claimRef ? { ...c, status: "approved" } : c.item === item.ref && c.status === "pending" ? { ...c, status: "rejected" } : c)));
  db.saveItems(db.items().map(i => (i.ref === item.ref ? { ...i, status: "returned" } : i)));
  return true;
}

function setClaim(claimRef, status) {
  db.saveClaims(db.claims().map(c => (c.ref === claimRef ? { ...c, status } : c)));
}

function markReturned(ref) {
  db.saveItems(db.items().map(i => (i.ref === ref ? { ...i, status: "returned" } : i)));
}
