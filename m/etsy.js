// Helper used while creating DJTwinStudio draft listings (fills the listing editor). Contains no secrets.
window.__dj = {
  B: "https://djtwinstudio.github.io/Reveal/m/",
  PDFS: {
    pinata: ["DJTwinStudio Twins Whack the Pinata Reveal.pdf", "DJTwinStudio Triplets Whack the Pinata Reveal.pdf"],
    cake: ["DJTwinStudio Twins Cut the Cake Reveal.pdf", "DJTwinStudio Triplets Cut the Cake Reveal.pdf"],
    bubbles: ["DJTwinStudio Twins Bubble Bath Pop Reveal.pdf", "DJTwinStudio Triplets Bubble Bath Pop Reveal.pdf"],
    word: ["DJTwinStudio Twins Baby Word Guess Reveal.pdf", "DJTwinStudio Triplets Baby Word Guess Reveal.pdf"],
    crystal: ["DJTwinStudio Twins Crystal Ball Fortune Reveal.pdf", "DJTwinStudio Triplets Crystal Ball Fortune Reveal.pdf"],
    safe: ["DJTwinStudio Twins Crack the Safe Reveal.pdf", "DJTwinStudio Triplets Crack the Safe Reveal.pdf"],
    scan: ["DJTwinStudio Twins Ultrasound Scan Reveal.pdf", "DJTwinStudio Triplets Ultrasound Scan Reveal.pdf"],
    pairs: ["DJTwinStudio Twins Find the Twins Memory Game.pdf", "DJTwinStudio Triplets Find the Triplets Memory Game.pdf"],
    rattle: ["DJTwinStudio Twins Shake the Rattle Reveal.pdf", "DJTwinStudio Triplets Shake the Rattle Reveal.pdf"],
    stork: ["DJTwinStudio Twins Stork Delivery Catch Game.pdf", "DJTwinStudio Triplets Stork Delivery Catch Game.pdf"],
    match: ["DJTwinStudio Twins Match 3 Scratch Game.pdf", "DJTwinStudio Triplets Match 3 Scratch Game.pdf"],
    scratch: ["DJTwinStudio Twins Scratch Reveal Links.pdf", "DJTwinStudio Triplets Scratch Reveal Links.pdf"]
  },
  wait(ms) { return new Promise(r => setTimeout(r, ms)); },
  async upload(input, files) { const dt = new DataTransfer(); files.forEach(f => dt.items.add(f)); input.files = dt.files; input.dispatchEvent(new Event('change', {bubbles: true})); },
  setVal(el, v) { const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', {bubbles: true})); el.dispatchEvent(new Event('change', {bubbles: true})); el.dispatchEvent(new Event('blur', {bubbles: true})); },
  async media(g) {
    const names = [g + "-1-hero.jpg", g + "-2-how.jpg", g + "-3-secret.jpg", g + "-4-results.jpg", g + "-5-try.jpg", g + "-6-know.jpg", g + ".mp4"];
    const files = [];
    for (const n of names) { const b = await (await fetch(this.B + n, {cache: "no-store"})).blob(); files.push(new File([b], "DJTwinStudio-" + n, {type: n.endsWith(".mp4") ? "video/mp4" : "image/jpeg"})); }
    await this.upload(document.querySelector('input[type=file]'), files);
    return files.map(f => f.size);
  },
  async category() {
    const inp = document.getElementById('listing-editor_category-search-typeahead');
    inp.focus(); this.setVal(inp, 'party games');
    for (let i = 0; i < 20; i++) { const o = [...document.querySelectorAll('[role=option]')].find(o => o.innerText.trim().startsWith('Party Games')); if (o) { o.click(); return 'ok'; } await this.wait(300); }
    return 'no option';
  },
  async pdfs(g, keyHex, map) {
    const kb = new Uint8Array(keyHex.match(/../g).map(h => parseInt(h, 16)));
    const k = await crypto.subtle.importKey("raw", kb, "AES-GCM", false, ["decrypt"]);
    const files = [];
    for (const name of this.PDFS[g]) {
      const buf = new Uint8Array(await (await fetch(this.B + "f/" + map[name] + ".bin", {cache: "no-store"})).arrayBuffer());
      files.push(new File([await crypto.subtle.decrypt({name: "AES-GCM", iv: buf.slice(0, 12)}, k, buf.slice(12))], name, {type: "application/pdf"}));
    }
    await this.upload([...document.querySelectorAll('input[type=file]')].find(e => !e.accept), files);
    return files.map(f => f.size);
  },
  async fields(g) {
    const L = await (await fetch(this.B + "listings.json", {cache: "no-store"})).json(); const x = L.find(l => l.id === g);
    this.setVal(document.getElementById('listing-title-input'), x.title);
    this.setVal(document.getElementById('listing-description-textarea'), x.description);
    this.setVal(document.getElementById('listing-price-input'), x.price_aud);
    this.setVal(document.getElementById('listing-quantity-input'), "999");
    const pick = t => { const l = [...document.querySelectorAll('label')].find(l => l.innerText.trim().startsWith(t)); if (l) l.click(); return !!l; };
    const radios = ['I did', 'A finished product', 'With an AI generator', 'Automatic'].map(pick);
    const ti = document.getElementById('listing-tags-input'); ti.scrollIntoView({block: 'center'}); ti.focus();
    return { tags: x.tags.join(', '), radios };
  },
  check() {
    const t = document.body.innerText, i = t.indexOf('Digital files');
    return { title: document.getElementById('listing-title-input').value.length, price: document.getElementById('listing-price-input').value,
             type: (t.match(/What type of item is it\? \n(\w+)/) || [])[1], files: (t.slice(i, i + 400).match(/\.pdf/g) || []).length,
             tagsUsed: /All 13 used/.test(t), media: document.querySelectorAll('input[type=file]')[1] ? document.querySelectorAll('input[type=file]')[1].labels[0].innerText.replace(/\s+/g, ' ') : '',
             radios: [...document.querySelectorAll('input[type=radio]:checked')].map(r => r.name).join(',') };
  }
};
'loaded';
