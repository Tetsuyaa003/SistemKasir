/* product.js - Tambah barang baru: form, validasi, penyimpanan */
try {
    JSON.parse(localStorage.getItem("kasir-produk") || "[]").forEach(x => {
        if (x && x.k && x.n && x.h>0)P.push(x)
    })
} catch (e) {}
function saveProduk() {
    try {
        localStorage.setItem("kasir-produk", JSON.stringify(P.filter(p => p.x)))
    } catch (e) {
        note("Barang tampil, tapi tidak tersimpan permanen")
    }
}
function nextKode() {
    let n = 9001;
    while (P.some(p => p.k === String(n)))n++;
    return String(n)
}
const angka = id => parseInt($(id).value.replace(/\D/g, ""));
function openProduk() {
    ["pnm", "phg"].forEach(i => $(i).value = "");
    $("pst").value = "10";
    $("pkt").value = cat !== "Semua"?cat: "";
    $("kl").innerHTML = [...new Set(P.map(p => p.c))].map(c => `<option value="${c}">`).join("");
    $("pms").textContent = "";
    $("pov").classList.add("show");
    $("pnm").focus()
}
function simpanProduk() {
    const n = $("pnm").value.trim(), h = angka("phg"), s = angka("pst"), c = $("pkt").value.trim() || "Lainnya", e = m => {
        $("pms").textContent = m
    };
    if (!n)return e("Nama barang wajib diisi.");
    if (P.some(p => p.n.toLowerCase() === n.toLowerCase()))return e("Barang dengan nama ini sudah ada.");
    if (!(h>0))return e("Harga harus lebih dari 0.");
    if (isNaN(s))return e("Isi stok awal, boleh 0.");
    const p = {
        k: nextKode(), n, h, c, s, x: 1
    };
    P.push(p);
    saveProduk();
    cat = c;
    $("q").value = "";
    renderCats();
    renderGrid();
    $("pov").classList.remove("show");
    note("Barang ditambahkan: "+n+" (kode "+p.k+")")
}
$("addp").onclick = openProduk;
$("pcx").onclick = () => $("pov").classList.remove("show");
$("psv").onclick = simpanProduk;
$("phg").oninput = () => {
    const n = angka("phg");
    $("phg").value = isNaN(n)?"": n.toLocaleString("id-ID")
};
