/* utils.js - Fungsi bantu umum: format Rupiah, akses elemen, waktu, pesan singkat */
const rp = n => "Rp"+Math.round(n).toLocaleString("id-ID");
const $ = id => document.getElementById(id);
function now() {
    return new Date().toLocaleString("id-ID", {
        dateStyle: "medium", timeStyle: "short"
    })
}
let nt;
function note(m) {
    $("msg").textContent = m;
    clearTimeout(nt);
    nt = setTimeout(() => $("msg").textContent = "", 2500)
}
