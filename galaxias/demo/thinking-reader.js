import { essays } from './thinking-essays.js';

function bilingualRow(tag, pair) {
  const row = document.createElement('div');
  row.className = 'essay-row';
  pair.forEach((text, index) => {
    const cell = document.createElement(tag);
    cell.lang = index === 0 ? 'en' : 'zh-CN';
    cell.textContent = text;
    row.append(cell);
  });
  return row;
}

export function createThinkingReader(documents = essays, label = "生命的思考") {
  const reader = document.createElement('section');
  reader.className = 'thinking-reader';
  reader.hidden = true;
  reader.setAttribute('aria-label', label);
  reader.tabIndex = 0;
  const menu = document.createElement('nav');
  menu.setAttribute('aria-label', '选择文章');
  const article = document.createElement('article');
  if (documents.length > 1) reader.append(menu);
  reader.append(article);

  function show(index) {
    const essay = documents[index];
    Array.from(menu.children).forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
    });
    article.replaceChildren(bilingualRow('h2', essay.title));
    if (essay.intro) article.append(bilingualRow('p', essay.intro));
    for (const section of essay.sections) {
      article.append(bilingualRow('h3', section.title));
      for (const pair of section.rows) article.append(bilingualRow('p', pair));
      if (section.quote) {
        const quote = document.createElement('blockquote');
        quote.append(bilingualRow('p', section.quote), bilingualRow('cite', section.author));
        article.append(quote);
      }
    }
    const date = document.createElement('footer');
    date.textContent = essay.date;
    if (essay.date) article.append(date);
    if (essay.source) {
      const link = document.createElement('a');
      link.textContent = '飞书原文';
      link.href = essay.source;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      article.append(link);
    }
    reader.scrollTop = 0;
  }

  documents.forEach((essay, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = essay.title[1];
    button.addEventListener('click', () => show(index));
    menu.append(button);
  });
  reader.addEventListener('pointerdown', event => event.stopPropagation());
  reader.addEventListener('wheel', event => {
    if (!event.shiftKey) event.stopPropagation();
  }, { passive: true });
  show(0);
  return reader;
}
