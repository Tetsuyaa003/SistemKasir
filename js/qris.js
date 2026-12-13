/* qris.js - Gambar QRIS saat metode pembayaran QRIS dipilih */
let qimg = QRIS_TOKO;
try {
    qimg = localStorage.getItem("kasir-qris") || QRIS_TOKO
} catch (e) {}
// Gambar contoh, sengaja tidak bisa dipindai
function contohQr() {
    let r = "";
    for (let y = 0; y<25; y++)for (let x = 0; x<25; x++)if ((x*7+y*13+x*y)%5<2 && !((x<8 || x>16) && y<8) && !(x<8 && y>16))r += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    [[0, 0], [18, 0], [0, 18]].forEach(([x, y]) => r += `<path fill-rule="evenodd" d="M${x} ${y}h7v7h-7zM${x+1} ${y+1}v5h5v-5zM${x+2} ${y+2}h3v3h-3z"/>`);
    return `<svg viewBox="-2 -2 29 29" role="img" aria-label="Contoh QRIS">${r}<rect x="2" y="10" width="21" height="5" fill="#e4002b"/><text x="12.5" y="13.8" font-size="3.4" font-weight="700" text-anchor="middle" fill="#fff">CONTOH</text></svg>`
}
function renderQris() {
    const on = metode === "QRIS";
    $("qris").hidden = !on;
    $("go").textContent = on?"QRIS diterima, cetak struk": "Bayar dan cetak struk";
    if (!on)return;
    $("qimg").innerHTML = qimg?`<img src="${qimg}" alt="QRIS toko">`: contohQr();
    $("qtot").textContent = rp(total());
    $("qket").textContent = qimg?"Pastikan uang sudah masuk sebelum konfirmasi.": "Ini gambar contoh, tidak bisa dipakai membayar."
}
$("qf").onchange = e => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f)return;
    const im = new Image(), fr = new FileReader();
    im.onload = () => {
        const c = document.createElement("canvas"), r = Math.min(1, 700/Math.max(im.width, im.height));
        c.width = Math.round(im.width*r);
        c.height = Math.round(im.height*r);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        qimg = c.toDataURL("image/png");
        try {
            localStorage.setItem("kasir-qris", qimg)
        } catch (x) {
            note("QRIS tampil, tapi tidak tersimpan permanen")
        }
        renderQris()
    };
    fr.onload = () => {
        im.src = fr.result
    };
    fr.readAsDataURL(f)
};
$("met").addEventListener("change", () => {
    if (metode === "QRIS")$("qris").scrollIntoView({
        block: "nearest"
    })
});
