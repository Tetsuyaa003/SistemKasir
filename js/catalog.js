/* catalog.js - Tampilan katalog: kategori, daftar produk, pencarian, unggah foto produk, Enter kode */
function renderCats() {
    const cs = ["Semua", ...new Set(P.map(p => p.c))];
    $("cats").innerHTML = cs.map(c => `<button class="cat ${c === cat?"on": ""}" data-c="${c}">${c}</button>`).join("")
}
function list() {
    const q = $("q").value.trim().toLowerCase();
    return P.filter(p => (cat === "Semua" || p.c === cat) && (!q || p.n.toLowerCase().includes(q) || p.k.includes(q)))
}
function renderGrid() {
    const l = list();
    $("grid").innerHTML = l.length?l.map(p => `<div class="pw"><button class="prod" data-k="${p.k}" ${p.s <= 0?"disabled": ""}>${pic(p)}<b>${p.n}</b><small>Kode ${p.k} &middot; ${p.s <= 0?"Stok habis": "Stok "+p.s}</small><span class="pr">${dsk[p.k]?`<s>${rp(p.h)}</s> `: ""}${rp(harga(p))}${dsk[p.k]?` <em>-${dsk[p.k]}%</em>`: ""}</span></button><label class="cam" title="Ganti foto">Foto<input type="file" accept="image/*" data-ph="${p.k}"></label></div>`).join(""): `<div class="empty">Barang tidak ditemukan. Coba kata kunci atau kode lain.</div>`
}
$("grid").onclick = e => {
    const b = e.target.closest("[data-k]");
    if (b)add(b.dataset.k)
};
$("cats").onclick = e => {
    const b = e.target.closest("[data-c]");
    if (b) {
        cat = b.dataset.c;
        renderCats();
        renderGrid()
    }
};
$("q").oninput = renderGrid;
$("grid").onchange = e => {
    const i = e.target;
    if (!i.dataset || !i.dataset.ph || !i.files[0])return;
    const k = i.dataset.ph, im = new Image(), fr = new FileReader();
    im.onload = () => {
        const c = document.createElement("canvas"), r = Math.min(1, 240/Math.max(im.width, im.height));
        c.width = Math.round(im.width*r);
        c.height = Math.round(im.height*r);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        photos[k] = c.toDataURL("image/jpeg", .72);
        try {
            localStorage.setItem("kasir-foto", JSON.stringify(photos))
        } catch (x) {
            note("Foto tampil, tapi tidak tersimpan permanen")
        }
        renderGrid();
        renderCart()
    };
    fr.onload = () => {
        im.src = fr.result
    };
    fr.readAsDataURL(i.files[0])
};
$("q").onkeydown = e => {
    if (e.key !== "Enter")return;
    const v = $("q").value.trim(), ex = P.find(p => p.k === v || ean(p) === v), l = list();
    if (ex) {
        add(ex.k)
    } else if (l.length === 1) {
        add(l[0].k)
    } else return;
    $("q").value = "";
    renderGrid()
};
