import { explorationContent } from './exploration-content.js?v=3';

function inline(parent,text){
  const pattern=/(\[[^\]]+\]\([^\s)]+\)|`[^`]+`|\*\*[^*]+\*\*)/g;let start=0;
  for(const match of text.matchAll(pattern)){
    parent.append(document.createTextNode(text.slice(start,match.index)));const token=match[0];let el;
    if(token.startsWith('[')){const link=token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);el=document.createElement('a');el.textContent=link[1];if(/^https?:\/\//.test(link[2])){el.href=link[2];el.target='_blank';el.rel='noopener noreferrer';}}
    else{el=document.createElement(token.startsWith('`')?'code':'strong');el.textContent=token.startsWith('`')?token.slice(1,-1):token.slice(2,-2);}
    parent.append(el);start=match.index+token.length;
  }
  parent.append(document.createTextNode(text.slice(start)));
}
function markdown(article,text){
  article.replaceChildren();const lines=text.replace(/\r/g,'').split('\n');
  for(let i=0;i<lines.length;){let line=lines[i];if(!line.trim()){i++;continue;}
    if(line.startsWith('```')){const pre=document.createElement('pre'),code=document.createElement('code'),chunk=[];i++;while(i<lines.length&&!lines[i].startsWith('```'))chunk.push(lines[i++]);i++;code.textContent=chunk.join('\n');pre.append(code);article.append(pre);continue;}
    const heading=line.match(/^(#{1,6})\s+(.+)$/);if(heading){const el=document.createElement('h'+Math.min(heading[1].length+1,6));inline(el,heading[2]);article.append(el);i++;continue;}
    if(line.startsWith('|')&&lines[i+1]?.match(/^\|[\s:|\-]+\|\s*$/)){
      const wrap=document.createElement('div');wrap.className='exploration-table';const table=document.createElement('table');
      const row=(line,head)=>{const tr=document.createElement('tr');line.trim().replace(/^\||\|$/g,'').split('|').forEach(cell=>{const c=document.createElement(head?'th':'td');inline(c,cell.trim());tr.append(c);});table.append(tr);};row(line,true);i+=2;while(i<lines.length&&lines[i].startsWith('|'))row(lines[i++],false);wrap.append(table);article.append(wrap);continue;
    }
    if(/^\s*(?:[-*]|\d+\.)\s+/.test(line)){
      const list=document.createElement(/^\s*\d+\./.test(line)?'ol':'ul'),ordered=list.tagName==='OL';while(i<lines.length&&(ordered?/^\s*\d+\.\s+/:/^\s*[-*]\s+/).test(lines[i])){const item=document.createElement('li');inline(item,lines[i++].replace(/^\s*(?:[-*]|\d+\.)\s+/,''));list.append(item);}article.append(list);continue;
    }
    const p=document.createElement('p'),chunk=[line];i++;while(i<lines.length&&lines[i].trim()&&!/^(?:#|```|\||[-*] |\d+\. )/.test(lines[i]))chunk.push(lines[i++]);inline(p,chunk.join('\n'));article.append(p);
  }
}
function bilingualArticle(article,doc){
  const en=document.createElement('div'),zh=document.createElement('div');
  markdown(en,doc.en);
  markdown(zh,doc.text);
  const english=Array.from(en.children),chinese=Array.from(zh.children);
  article.replaceChildren();
  const header=document.createElement('div');
  header.className='exploration-pair exploration-languages';
  header.innerHTML='<span lang="en">English</span><span lang="zh-CN">中文</span>';
  article.append(header);
  for(let i=0;i<Math.max(english.length,chinese.length);i++){
    const row=document.createElement('div');
    row.className='exploration-pair';
    const left=english[i]||document.createElement('div'),right=chinese[i]||document.createElement('div');
    left.lang='en';right.lang='zh-CN';
    row.append(left,right);article.append(row);
  }
}
export function renderExplorationContent(topic,ui){
  const content=explorationContent[topic.name];ui.dataset.reader='exploration';ui.setAttribute('aria-label',content.subtitle);
  ui.querySelector('.internship-entry-heading h3').textContent=content.subtitle;
  ui.querySelector('.internship-entry-heading p').textContent=topic.name;
  ui.querySelector('.internship-language-head').hidden=true;
  const body=ui.querySelector('.internship-entry-body');body.replaceChildren();
  const tabs=document.createElement('div');tabs.className='exploration-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Agent应用');
  const links=document.createElement('div');links.className='exploration-doc-links';
  const article=document.createElement('article');article.className='exploration-markdown';article.id='exploration-'+topic.name;article.setAttribute('role','tabpanel');
  function select(index){const doc=content.docs[index];Array.from(tabs.children).forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});links.replaceChildren();for(const [text,href,download]of [['查看原文 ↗',doc.source,false],['下载 Markdown',doc.download,true]]){if(!href)continue;const a=document.createElement('a');a.textContent=text;a.href=href;if(download)a.download='';else{a.target='_blank';a.rel='noopener noreferrer';}links.append(a);}links.hidden=!links.childElementCount;if(doc.en)bilingualArticle(article,doc);else markdown(article,doc.text);ui.scrollTop=0;}
  content.docs.forEach((doc,i)=>{const button=document.createElement('button');button.type='button';button.textContent=doc.title;button.setAttribute('role','tab');button.setAttribute('aria-controls',article.id);button.onclick=()=>select(i);button.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const next=(i+(e.key==='ArrowRight'?1:-1)+content.docs.length)%content.docs.length;select(next);tabs.children[next].focus();}};tabs.append(button);});
  if(content.docs.length>1)body.append(tabs);body.append(links,article);select(0);
}
