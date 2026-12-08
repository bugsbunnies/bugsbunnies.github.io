// Click-to-enlarge for case study images
(function () {
  var box = document.querySelector('.lightbox');
  if (!box) return;
  var img = box.querySelector('img');
  function close() { box.hidden = true; img.src = ''; document.body.style.overflow = ''; }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a.zoom');
    if (!a || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    var src = a.querySelector('img');
    img.src = a.href; img.alt = src ? src.alt : '';
    box.hidden = false; document.body.style.overflow = 'hidden';
  });
  box.addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });
})();
