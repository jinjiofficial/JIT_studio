'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const cards = all('.project');
const navLinks = all('nav a');
const firstHeading = $('h1').innerHTML;
const intro = {
  ko: $('.copy p').innerHTML,
  en: 'JIT STUDIO is an independent technology studio building software and typefaces for everyday use.'
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let slide = 0;
let language = 'ko';
const menu = $('#menu'), lang = $('#lang'), options = $('#languages');
$('nav').append($('.github').cloneNode(true));
for (const card of cards) {
  $('.github svg').cloneNode(true);
  card.querySelector('.details').append($('.github svg').cloneNode(true));
}
function showMenu(open) {
  menu.setAttribute('aria-expanded', open);
  $('nav').classList.toggle('open',open);
}
function showLanguages(open) {
  lang.setAttribute('aria-expanded',open);
  options.hidden = !open;
}
menu.onclick = () => showMenu(menu.getAttribute('aria-expanded') !== 'true');
lang.onclick = () => showLanguages(options.hidden);
document.addEventListener('click',e => {
  if (!e.target.closest('#menu')) showMenu(false);
  if (!e.target.closest('.language')) showLanguages(false);
});
document.addEventListener('focusin', e=>{
  if (!e.target.closest('header')) showMenu(false);
  if (!e.target.closest('.language')) showLanguages(false);
});
document.addEventListener('keydown', e=>{
  if (e.key !== 'Escape') return;
  if (!options.hidden) {showLanguages(false); lang.focus()}
  if ($('nav').classList.contains('open')) {showMenu(false); menu.focus()}
});
function renderSlide(index,animate=true) {
  slide = (index + cards.length + 1) % (cards.length + 1);
  const card = cards[slide-1];
  const cta = $('.cta');
  const ko = language === 'ko';
  $('#home').classList.toggle('feature',!!card);
  if (card) {
    const tag = document.createElement('span');
    tag.textContent = card.querySelector('small').textContent;
    $('h1').replaceChildren(tag, card.querySelector('h3').textContent);
    $('.copy p').textContent = card.querySelector('p').textContent;
    cta.href = card.href;
    cta.target = '_blank';
    cta.rel = 'noopener';
    $('.cta span').textContent = ko ? '제품 페이지 보기' : 'Visit project';
    $('.visual .product').className = card.querySelector('.product').className;
  } else {
    $('h1').innerHTML = firstHeading;
    $('.copy p').innerHTML = intro[language];
    cta.href = '#projects';
    cta.removeAttribute('target');
    $('.cta span').textContent = ko ? '프로젝트 보기' : 'View projects';
  }
  $('.visual img').hidden = !!card;
  $('.visual .product').hidden = !card;
  $('.cta use').setAttribute('href',card ? '#out' : '#arr');
  $('.position b').textContent = String(slide+1).padStart(2,'0');
  $('.track').style.setProperty('--progress',((slide+1)*100/(cards.length+1))+'%');
  if (animate && !reduced.matches) {
    for (const el of all('.visual,.copy')) {
      el.getAnimations().forEach(anim=>anim.cancel());
      el.animate([{opacity:.1,translate:'0 10px'},{opacity:1,translate:'0 0'}],
                 {duration:410,easing:'cubic-bezier(.2,.7,.3,1)'});
    }
  }
}
$('#prev').onclick = ()=>renderSlide(slide-1);
$('#next').onclick = ()=>renderSlide(slide+1);
$('#home').addEventListener('keydown', e=>{
  if (e.key === 'ArrowRight') renderSlide(slide+1);
  if (e.key === 'ArrowLeft') renderSlide(slide-1);
});
let start;
$('.stage').addEventListener('touchstart',e=>{
  start = e.touches.length===1 ? e.touches[0] : null;
},{passive:true});
$('.stage').addEventListener('touchend',e=>{
  if (!start) return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  if (Math.abs(dx)>Math.max(45,Math.abs(dy)*1.5)) renderSlide(slide + (dx<0 ? 1 : -1));
  start=null;
},{passive:true});
function setLanguage(value) {
  language=value;
  document.documentElement.lang=value;
  $('#lang span').textContent=value.toUpperCase();
  all('#languages button').forEach(b=>b.setAttribute('aria-pressed',b.value===value));
  all('[data-en]').forEach(el=>{
    el.dataset.ko ??= el.textContent;
    el.textContent = el.dataset[value];
  });
  all('[data-label]').forEach(el=>{
    el.dataset.labelKo ??= el.getAttribute('aria-label');
    el.setAttribute('aria-label',value==='ko' ? el.dataset.labelKo : el.dataset.label);
  });
  all('.swatches button').forEach(el=>el.setAttribute('aria-label',(value==='ko'?'색상 복사 ':'Copy ')+el.textContent));
  renderSlide(slide,false);
  updateNav();
}
all('#languages button').forEach(b=>b.onclick=()=>{
  setLanguage(b.value);
  try {localStorage.setItem('jit-language',language)} catch {}
  showLanguages(false);
  lang.focus();
});
all('.filters button').forEach(b=>b.onclick=()=>{
  all('.filters button').forEach(x=>x.setAttribute('aria-pressed',b===x));
  cards.forEach(card=>card.hidden=b.value!=='all' && card.dataset.type!==b.value);
  updateNav();
});
const weights = [['Light',300],['Regular',400],['Medium',500],['SemiBold',600],['Bold',700],['Black',900]];
$('#weight').oninput = e=>{
  const [name,value]=weights[e.target.value];
  $('#specimen').style.fontWeight=value;
  $('output').textContent=name;
  e.target.setAttribute('aria-valuetext',name);
};
$('#weight').dispatchEvent(new Event('input'));
let timer;
all('.swatches button').forEach(b=>{
  b.insertAdjacentHTML('beforeend','<svg aria-hidden="true"><use href="#copy"/></svg>');
  b.onclick=async ()=>{
    const hex=b.textContent;
    try {
      await navigator.clipboard.writeText(hex);
      $('.toast').textContent=language==='ko'? hex+' 복사 완료':'Copied '+hex;
      clearTimeout(timer);
      timer=setTimeout(()=>$('.toast').textContent='',2000);
    } catch {
      window.prompt(language==='ko'?'색상 코드 복사':'Copy color code',hex);
    }
  };
});
const sections=all('main > section');
function updateNav() {
  const current=sections.filter(s=>s.getBoundingClientRect().top <= window.innerHeight*.34).pop() || sections[0];
  navLinks.forEach(link=>{
    if (link.hash==='#'+current.id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',updateNav,{passive:true});
window.addEventListener('resize',updateNav);
try { if (localStorage.getItem('jit-language')==='en') language='en' } catch {}
setLanguage(language);
$('a.brand').addEventListener('click',()=>renderSlide(0,false));
navLinks[0].addEventListener('click',()=>renderSlide(0,false));
