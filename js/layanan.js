/* layanan.js - Simulasi pulsa, token listrik, top up e-wallet */
const LY = {
    pulsa: {
        t: "Isi pulsa", n: "Pulsa", fee: 1500, ph: "Nomor HP (08...)", p: ["Telkomsel", "IM3", "XL", "Axis", "Tri", "Smartfren", "byU"], v: [5000, 10000, 25000, 50000, 100000]
    }, pln: {
        t: "Token listrik", n: "Token", fee: 2500, ph: "Nomor meter / ID pelanggan", p: ["PLN"], v: [20000, 50000, 100000, 200000, 500000]
    }, ew: {
        t: "Top up e-wallet", n: "Top up", fee: 1000, ph: "Nomor HP akun (08...)", p: ["OVO", "ShopeePay", "DANA", "GoPay"], v: [10000, 20000, 50000, 100000, 200000]
    }
};
let yj, yp, yv;
const logo = n => "assets/services/"+n.toLowerCase()+".png";
function pilih() {
    $("yp").innerHTML = LY[yj].p.map(n => `<button type="button" data-p="${n}" class="${n === yp?"on": ""}"><img src="${logo(n)}" alt="">${n}</button>`).join("");
    $("ym").innerHTML = LY[yj].v.map(v => `<button type="button" data-v="${v}" class="${v === yv?"on": ""}">${rp(v)}</button>`).join("");
    $("ys").textContent = yv?`Bayar ${rp(yv+LY[yj].fee)} (termasuk admin ${rp(LY[yj].fee)})`: "Pilih nominal"
}
$("grid").addEventListener("click", e => {
    const b = e.target.closest("[data-s]");
    if (!b)return;
    yj = b.dataset.s;
    yp = yj === "pln"?"PLN": "";
    yv = 0;
    $("yt").textContent = LY[yj].t;
    $("yn").value = "";
    $("yn").placeholder = LY[yj].ph;
    pilih();
    $("yov").classList.add("show")
});
$("yp").onclick = $("ym").onclick = e => {
    const b = e.target.closest("button");
    if (!b)return;
    if (b.dataset.p)yp = b.dataset.p;
    else yv = +b.dataset.v;
    pilih()
};
$("yx").onclick = () => $("yov").classList.remove("show");
$("yok").onclick = () => {
    const no = $("yn").value.replace(/\D/g, ""), l = LY[yj];
    if (!yp || !yv || no.length<10) {
        $("ys").textContent = "Pilih penyedia, nominal, dan isi nomor minimal 10 angka.";
        return
    }
    const k = "L"+Date.now();
    SV[k] = {
        k, v: 1, s: 1, n: `${l.n} ${yp} ${rp(yv)} (${no})`, h: yv+l.fee, m: yv, pln: yj === "pln", img: logo(yp)
    };
    try {
        localStorage.setItem("kasir-layanan", JSON.stringify(SV))
    } catch (e) {}
    add(k);
    $("yx").click()
};
// Kategori "Top Up" di deretan kategori
const katLama = renderCats;
renderCats = function() {
    katLama();
    $("cats").insertAdjacentHTML("beforeend", `<button class="cat ${cat === "Top Up"?"on": ""}" data-c="Top Up">Top Up<i>3</i></button>`)
};
const gridLama = renderGrid;
renderGrid = function() {
    if (cat !== "Top Up") {
        gridLama();
        if (cat === "Semua" && !$("q").value.trim())$("grid").insertAdjacentHTML("beforeend", kartuTop());
        return
    }
    $("grid").innerHTML = kartuTop()
};
function kartuTop() {
    return [["pulsa", "PULSA.jpeg"], ["pln", "LISTRIK.jpeg"], ["ew", "E-Wallet.jpeg"]].map(([s, g]) => `<button type="button" class="topup" data-s="${s}"><img src="assets/services/${g}" alt=""><b>${LY[s].t}</b></button>`).join("")
}
renderCats();
// Posisi geser kategori dipertahankan, roda mouse menggeser ke samping
const katGeser = renderCats;
renderCats = function() {
    const x = $("cats").scrollLeft;
    katGeser();
    $("cats").scrollLeft = x
};
$("cats").addEventListener("wheel", e => {
    const c = $("cats");
    if (c.scrollWidth>c.clientWidth && Math.abs(e.deltaY)>Math.abs(e.deltaX)) {
        e.preventDefault();
        c.scrollLeft += e.deltaY
    }
}, {
    passive: false
});
// Jumlah "Semua" mencakup Top Up; memilih "Semua" kembali ke awal deretan
const katSemua = renderCats;
renderCats = function() {
    katSemua();
    const i = $("cats").querySelector('[data-c="Semua"] i');
    if (i)i.textContent = P.length+3
};
$("cats").addEventListener("click", e => {
    if (e.target.closest('[data-c="Semua"]'))$("cats").scrollLeft = 0
});
renderCats();
renderGrid();
