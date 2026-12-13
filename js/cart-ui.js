/* cart-ui.js - Tampilan keranjang dan pembayaran: render, kembalian, metode, tombol cepat */
function renderCart() {
    const e = Object.entries(cart);
    $("cart").innerHTML = e.length?e.map(([k, q]) => {
        const p = prod(k);
        return `<div class="row"><div class="th">${p.v?`<img src="${p.img}" alt="">`: pic(p)}</div><div><div class="nm">${p.n}</div><div class="un">${q} x ${rp(harga(p))}</div></div><div class="qty"><button data-m="${k}" aria-label="Kurangi">-</button><span>${q}</span><button data-p="${k}" aria-label="Tambah">+</button></div><div class="sub">${rp(harga(p)*q)}</div></div>`
    }).join(""): `<div class="empty">Keranjang masih kosong. Pilih barang atau ketik kodenya.</div>`;
    const t = total();
    $("items").textContent = e.reduce((s, [, q]) => s+q, 0);
    $("total").textContent = rp(t);
    $("stot").textContent = rp(subt());
    $("sdisc").textContent = "-"+rp(disc());
    const q = [t, Math.ceil(t/10000)*10000, Math.ceil(t/50000)*50000, Math.ceil(t/100000)*100000].filter((v, i, a) => v>0 && a.indexOf(v) === i);
    $("quick").innerHTML = metode !== "Tunai"?"": q.map(v => `<button data-q="${v}">${v === t?"Uang pas": rp(v)}</button>`).join("");
    calc()
}
function calc() {
    const t = total(), b = paid(), d = b-t, k = $("kmb");
    k.className = "kembali "+(b?(d<0?"neg": "pos"): "");
    k.innerHTML = b && d<0?`<span>Kurang</span><span>${rp(-d)}</span>`: `<span>Kembalian</span><span>${rp(Math.max(d, 0))}</span>`;
    $("go").disabled = !(t>0 && b >= t);
    renderQris()
}
$("cart").onclick = e => {
    const b = e.target.closest("button");
    if (!b)return;
    if (b.dataset.p)add(b.dataset.p);
    if (b.dataset.m)add(b.dataset.m, -1)
};
$("quick").onclick = e => {
    const b = e.target.closest("[data-q]");
    if (b) {
        $("paid").value = Number(b.dataset.q).toLocaleString("id-ID");
        calc()
    }
};
$("mem").onchange = e => {
    member = e.target.checked;
    renderCart()
};
$("met").onchange = e => {
    metode = e.target.value;
    $("paid").disabled = metode !== "Tunai";
    if (metode !== "Tunai")$("paid").value = "";
    renderCart()
};
$("paid").oninput = () => {
    const n = paid();
    $("paid").value = n?n.toLocaleString("id-ID"): "";
    calc()
};
$("clr").onclick = () => {
    cart = {};
    $("paid").value = "";
    renderCart()
};
