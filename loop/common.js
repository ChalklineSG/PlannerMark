// Shared helpers for The Loop (used by loop/index.html and the planner's Loop tab)
window.LOOP = (() => {
  const CHUNK = 600 * 1024; // raw bytes per Firestore chunk (base64 stays under 1 MB)
  const MAXF = 10 * 1024 * 1024;
  const rnd = (n = 24) => { const a = crypto.getRandomValues(new Uint8Array(n)); return Array.from(a, b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join(''); };
  const normId = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const fmtSize = n => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
  function shrink(file, max = 1800, q = 0.82) {
    return new Promise((res) => {
      if (!/^image\/(jpeg|png|webp|heic|heif)/i.test(file.type) || file.type === 'image/gif') return res(file);
      const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => { URL.revokeObjectURL(u); const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(b => { if (!b || b.size >= file.size) return res(file); res(new File([b], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' })); }, 'image/jpeg', q); };
      img.onerror = () => { URL.revokeObjectURL(u); res(file); };
      img.src = u;
    });
  }
  const b64 = buf => { let s = ''; const a = new Uint8Array(buf); for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(s); };
  async function upload(fs, file0, onp) {
    const file = await shrink(file0);
    if (file.size > MAXF) throw new Error(file0.name + ' is too big (' + fmtSize(file.size) + '). The limit is 10 MB.');
    const fid = rnd(24), n = Math.max(1, Math.ceil(file.size / CHUNK));
    await fs.doc('loopFiles/' + fid).set({ name: file.name || 'file', type: file.type || 'application/octet-stream', size: file.size, n, at: Date.now() });
    for (let i = 0; i < n; i++) {
      const buf = await file.slice(i * CHUNK, (i + 1) * CHUNK).arrayBuffer();
      await fs.doc('loopFiles/' + fid + '/c/' + i).set({ d: b64(buf) });
      if (onp) onp((i + 1) / n);
    }
    return { fid, name: file.name || 'file', type: file.type || '', size: file.size, n };
  }
  const cache = {};
  async function fetchFile(fs, f) {
    if (cache[f.fid]) return cache[f.fid];
    const parts = [];
    for (let i = 0; i < (f.n || 1); i++) {
      const s = await fs.doc('loopFiles/' + f.fid + '/c/' + i).get();
      if (!s.exists) throw new Error('This file is no longer available.');
      const bin = atob(s.data().d), a = new Uint8Array(bin.length); for (let j = 0; j < bin.length; j++) a[j] = bin.charCodeAt(j); parts.push(a);
    }
    return (cache[f.fid] = new Blob(parts, { type: f.type || 'application/octet-stream' }));
  }
  async function delFile(fs, f) { try { for (let i = 0; i < (f.n || 1); i++) await fs.doc('loopFiles/' + f.fid + '/c/' + i).delete(); await fs.doc('loopFiles/' + f.fid).delete(); } catch (e) {} }
  const icon = f => /^image\//.test(f.type) ? '🖼️' : /pdf/.test(f.type) ? '📄' : '📎';
  return { CHUNK, MAXF, rnd, normId, fmtSize, shrink, upload, fetchFile, delFile, icon };
})();
