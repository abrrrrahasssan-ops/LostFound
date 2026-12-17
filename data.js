const CATEGORIES = ["Electronics", "Cards & IDs", "Keys", "Bags & Wallets", "Books & Notes", "Clothing & Accessories", "Other"];
const PLACES = ["Central Library", "Computer Labs (Building 3)", "Cafeteria", "Lecture Hall 5", "Student Services", "Prayer Room", "Parking Area"];

const STUDENTS = [
  { id: "444201301", name: "Shahad Al-Harbi" },
  { id: "444201302", name: "Lama Al-Ghamdi" },
  { id: "444201303", name: "Raghad Al-Otaibi" },
  { id: "444201304", name: "Noura Al-Qahtani" },
  { id: "444201305", name: "Reem Al-Shehri" },
  { id: "444201306", name: "Dana Al-Malki" },
  { id: "444201307", name: "Joud Al-Subaie" },
];
const nameOf = id => (id === "me" ? (db.user() || { name: "Me" }).name : (STUDENTS.find(s => s.id === id) || { name: id }).name);

const db = {
  get(key, def) { return JSON.parse(localStorage.getItem("lostfound." + key) || JSON.stringify(def)); },
  set(key, v) { localStorage.setItem("lostfound." + key, JSON.stringify(v)); },
  user() { return this.get("user", null); },
  items() { return this.get("items", []); },
  saveItems(list) { this.set("items", list); },
  claims() { return this.get("claims", []); },
  saveClaims(list) { this.set("claims", list); },
};

if (!localStorage.getItem("lostfound.items")) {
  db.saveItems([
    { ref: "LF-2101", type: "found", title: "White AirPods case", cat: "Electronics", place: "Central Library", date: "2026-12-06", desc: "Found on a table on the second floor, near the printers.", owner: "444201301", status: "open" },
    { ref: "LF-2102", type: "lost", title: "Casio fx-991 calculator", cat: "Electronics", place: "Lecture Hall 5", date: "2026-12-07", desc: "Grey calculator with my initials R.O. on the back.", owner: "444201303", status: "open" },
    { ref: "LF-2103", type: "found", title: "University ID card", cat: "Cards & IDs", place: "Cafeteria", date: "2026-12-07", desc: "Female student ID card, found under a chair.", owner: "444201304", status: "open" },
    { ref: "LF-2104", type: "found", title: "Car key with blue keychain", cat: "Keys", place: "Parking Area", date: "2026-12-08", desc: "Silver Toyota key with a small blue keychain.", owner: "444201302", status: "open" },
    { ref: "LF-2105", type: "lost", title: "Database course notebook", cat: "Books & Notes", place: "Central Library", date: "2026-12-08", desc: "Green notebook with all my SQL notes, name inside the cover.", owner: "444201306", status: "open" },
    { ref: "LF-2106", type: "found", title: "Dell laptop charger", cat: "Electronics", place: "Computer Labs (Building 3)", date: "2026-12-08", desc: "Black charger left plugged in Lab 3-12.", owner: "444201307", status: "open" },
    { ref: "LF-2107", type: "found", title: "Brown leather wallet", cat: "Bags & Wallets", place: "Lecture Hall 5", date: "2026-12-05", desc: "Small wallet with cards inside.", owner: "444201305", status: "returned" },
    { ref: "LF-2108", type: "lost", title: "Grey scarf", cat: "Clothing & Accessories", place: "Prayer Room", date: "2026-12-09", desc: "Soft grey scarf with a small flower pattern.", owner: "444201302", status: "open" },
    { ref: "LF-2109", type: "found", title: "32 GB USB flash drive", cat: "Electronics", place: "Computer Labs (Building 3)", date: "2026-12-09", desc: "Red SanDisk flash drive found in Lab 3-10.", owner: "444201304", status: "open" },
    { ref: "LF-2110", type: "found", title: "Black iPhone with cracked cover", cat: "Electronics", place: "Student Services", date: "2026-12-09", desc: "Handed to me in the queue, the cover is cracked at one corner.", owner: "me", status: "open" },
  ]);
  db.saveClaims([
    { ref: "CL-501", item: "LF-2110", from: "444201305", proof: "The lock screen is a photo of a white cat.", status: "pending" },
    { ref: "CL-502", item: "LF-2110", from: "444201301", proof: "It has a blue sticker inside the cover.", status: "pending" },
  ]);
}
const newRef = p => p + "-" + Math.floor(1000 + Math.random() * 9000);
