// Move only the fundraiser. Preserve the order of other pinned posts.
var phoneLayout = matchMedia('(max-width:900px)');
function positionSupport(){
  if(document.documentElement.dataset.supportOrder !== 'on') return;
  var support = document.getElementById('post-podziekowania');
  if(!support || support.parentNode !== postsEl) return;
  var first = POSTS.find(function(p){return !p.pinned && !p.isStory && p.id !== 'post-radio';});
  var anchor = first && document.getElementById(safeClassToken(first.id));
  if(phoneLayout.matches && anchor && anchor.parentNode === postsEl) anchor.after(support);
  else postsEl.prepend(support);
}
phoneLayout.addEventListener('change', positionSupport);
