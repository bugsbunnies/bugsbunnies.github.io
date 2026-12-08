// Decrypts password-protected case studies in the browser (AES-GCM, PBKDF2-SHA256).
(function () {
  var el = document.getElementById('payload');
  var form = document.getElementById('gate');
  var target = document.getElementById('protected-content');
  if (!el || !form || !target) return;
  var p = JSON.parse(el.textContent);
  var KEY = 'portfolio-unlock-v1';
  var input = document.getElementById('gate-pw');
  var err = document.getElementById('gate-error');
  var btn = form.querySelector('button');

  function bytes(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function toB64(u) { var s = ''; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }

  async function derive(pw) {
    var base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: bytes(p.salt), iterations: p.iter, hash: 'SHA-256' }, base, 256));
  }
  async function open(raw) {
    var key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    var pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(p.iv) }, key, bytes(p.ct));
    target.innerHTML = new TextDecoder().decode(pt);
    target.hidden = false;
    form.hidden = true;
  }
  function remember(raw) { try { sessionStorage.setItem(KEY, toB64(raw)); } catch (e) {} }
  function recall() { try { var v = sessionStorage.getItem(KEY); return v ? bytes(v) : null; } catch (e) { return null; } }

  var saved = recall();
  if (saved) open(saved).catch(function () { try { sessionStorage.removeItem(KEY); } catch (e) {} });

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    err.hidden = true;
    btn.disabled = true; btn.textContent = 'Unlocking…';
    try {
      var raw = await derive(input.value);
      await open(raw);
      remember(raw);
    } catch (x) {
      err.hidden = false; input.select();
    } finally {
      btn.disabled = false; btn.textContent = 'Unlock';
    }
  });
})();
