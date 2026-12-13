/* state.js - State aplikasi + penyimpanan localStorage (keranjang, riwayat, foto produk) */
let photos = {};
try {
    photos = JSON.parse(localStorage.getItem("kasir-foto") || "{}") || {}
} catch (e) {}
let cart = {}, cat = "Semua", hist = [], trx = 1;
try {
    const s = JSON.parse(localStorage.getItem("kasir-hist") || "[]");
    if (Array.isArray(s)) {
        hist = s;
        trx = s.length+1
    }
} catch (e) {}
function saveHist() {
    try {
        localStorage.setItem("kasir-hist", JSON.stringify(hist.slice(-1000)))
    } catch (e) {}
}
let SV = {};
try {
    SV = JSON.parse(localStorage.getItem("kasir-layanan")) || {}
} catch (e) {}
const prod = k => P.find(x => x.k === k) || SV[k];
let member = false, metode = "Tunai";
let dsk = {}, memP = 5;
try {
    const s = JSON.parse(localStorage.getItem("kasir-diskon") || "{}");
    dsk = s.b || {};
    if (s.m >= 0)memP = s.m
} catch (e) {}
