/* barcode.js - Pembuat EAN-13 dan penggambar barcode SVG */
function ean(p) {
    const d = "89990000"+p.k;
    let s = 0;
    [...d].forEach((x, i) => s += x*(i%2?3: 1));
    return d+(10-s%10)%10
}
function bars(c) {
    const L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"], R = L.map(x => [...x].map(b => 1-b).join("")), G = R.map(x => [...x].reverse().join("")), P2 = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"], pr = P2[c[0]];
    let b = "101";
    for (let i = 1; i<7; i++)b += (pr[i-1] === "L"?L: G)[c[i]];
    b += "01010";
    for (let i = 7; i<13; i++)b += R[c[i]];
    b += "101";
    let r = "";
    [...b].forEach((x, i) => {
        if (x === "1")r += `<rect x="${10+i*2}" y="4" width="2" height="52"/>`
    });
    return `<svg viewBox="0 0 210 74" role="img" aria-label="Barcode ${c}"><g fill="#111">${r}</g><text x="105" y="70" font-size="10" text-anchor="middle" font-family="monospace" fill="#111">${c}</text></svg>`
}
