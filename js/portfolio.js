document.addEventListener('DOMContentLoaded', () => {
  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('[data-category]')];
  const search = document.querySelector('#portfolio-search');
  const type = document.querySelector('#site-type');
  const results = document.querySelector('#results');
  const empty = document.querySelector('#empty');
  const normalize = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const categories = new Map(filters.map(button => [button.dataset.filter, button.textContent]));
  const texts = cards.map(card => normalize([
    card.dataset.search, card.dataset.type, categories.get(card.dataset.category),
    card.querySelector('.project-body p').textContent
  ].join(' ')));
  let category = 'todos';

  function render() {
    const words = normalize(search.value.trim()).split(/\s+/);
    let shown = 0;
    cards.forEach((card, index) => {
      card.hidden = (category !== 'todos' && category !== card.dataset.category)
        || (type.value !== '' && type.value !== card.dataset.type)
        || words.some(word => !texts[index].includes(word));
      if (!card.hidden) shown++;
    });
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
    results.textContent = shown === 1 ? '1 projeto disponível' : shown + ' projetos disponíveis';
    empty.hidden = shown !== 0;
  }
  filters.forEach(button => button.addEventListener('click', () => {
    category = button.dataset.filter;
    render();
  }));
  search.addEventListener('input', render);
  type.addEventListener('change', render);
  document.querySelector('#reset-filters').addEventListener('click', () => {
    category = 'todos';
    search.value = '';
    type.value = '';
    render();
    search.focus();
  });
  render();
  const toggle=document.querySelector('#mobile-toggle'),nav=document.querySelector('#mobile-nav');if(toggle&&nav){toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'Fechar':'Menu';});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.textContent='Menu';}));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.textContent='Menu';toggle.focus();}});}});