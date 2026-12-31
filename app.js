'use strict';
const courses = {
  sarkarov: { title: 'Мастерство фронтальных реставраций', teacher: 'Ильдар Саркаров', dates: '13–14 / 16–17 января 2027', days: [13,14,16,17], program: 'assets/sarkarov-program.jpg' },
  zakharov: { title: 'Гнатологическая база', teacher: 'Тимур Нуратдинович Захаров', dates: '16–17 января 2027', days: [16,17], program: 'assets/zakharov-program.jpg' },
  popkov: { title: 'Мукогингивальный подход в имплантологической практике', teacher: 'Василий Попков', dates: '23–24 января 2027', days: [23,24], program: 'assets/popkov-program.jpg' }
};
const monthNames=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const grid=document.querySelector('#course-grid');
const calendar=document.querySelector('#calendar-grid');
const statusBar=document.querySelector('#filter-status');
const dialog=document.querySelector('#course-dialog');
const content=document.querySelector('#dialog-content');
let lastTrigger;

function renderCalendar(target,months,prefix){
for(let month=0;month<months;month++){
  const first=(new Date(2027,month,1).getDay()+6)%7;
  const count=new Date(2027,month+1,0).getDate();
  const section=document.createElement('section');
  section.className='month';
  let html=`<h3 id="${prefix}-${month}">${monthNames[month]}</h3><table aria-labelledby="${prefix}-${month}"><thead><tr>${['ПН','ВТ','СР','ЧТ','ПТ','СБ','ВС'].map(d=>`<th scope="col">${d}</th>`).join('')}</tr></thead><tbody>`;
  for(let week=0;week<6;week++){
    html+='<tr>';
    for(let weekday=0;weekday<7;weekday++){
      const day=week*7+weekday-first+1;
      if(day<1||day>count){html+='<td></td>';continue;}
      const matches=month===0?Object.values(courses).filter(c=>c.days.includes(day)):[];
      html+=`<td>${matches.length?`<button class="day event" data-day="${day}" aria-label="${day} января: ${matches.map(c=>c.title).join('; ')}" aria-pressed="false">${day}</button>`:`<span class="day">${day}</span>`}</td>`;
    }
    html+='</tr>';
  }
  section.innerHTML=html+'</tbody></table>';
  target.append(section);
}
}
renderCalendar(calendar,6,"main-month");

for(let i=0;i<6;i++){
  const card=document.createElement('article');
  card.className='course-card placeholder';
  card.setAttribute('aria-label','Место для будущего курса');
  card.innerHTML='<div class="placeholder-poster" aria-hidden="true"><svg viewBox="0 0 48 48"><rect x="5" y="7" width="38" height="34" rx="3"/><circle cx="33" cy="17" r="3"/><path d="m6 34 12-13 9 10 5-6 10 11"/></svg></div><div class="course-info"><p class="course-date">Дата</p><h3>Название курса</h3><p class="instructor">Преподаватель</p></div>';
  grid.append(card);
}

function filterDay(day){
  grid.querySelectorAll('.course-card').forEach(card=>{card.hidden=!card.dataset.id||!courses[card.dataset.id].days.includes(day);});
  statusBar.hidden=false;
  statusBar.querySelector('span').textContent=`Курсы на ${day} января 2027`;
  calendar.querySelectorAll('[data-day]').forEach(button=>{const active=Number(button.dataset.day)===day;button.classList.toggle('selected',active);button.setAttribute('aria-pressed',String(active));});
  document.querySelector('#courses').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
document.addEventListener('click',event=>{const button=event.target.closest('[data-day]');if(button){if(dialog.open)dialog.close();filterDay(Number(button.dataset.day));}});
document.querySelector('#reset-filter').addEventListener('click',()=>{
  grid.querySelectorAll('.course-card').forEach(card=>card.hidden=false);
  calendar.querySelectorAll('[data-day]').forEach(button=>{button.classList.remove('selected');button.setAttribute('aria-pressed','false');});
  statusBar.hidden=true;
  document.querySelector('.view-switch .active').focus({preventScroll:true});
});

document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>{
  const list=button.dataset.view==='dates';grid.classList.toggle('list-view',list);
  document.querySelectorAll('[data-view]').forEach(other=>{const active=other===button;other.classList.toggle('active',active);other.setAttribute('aria-pressed',String(active));});
}));

function showDialog(html,trigger){lastTrigger=trigger;content.innerHTML=html;dialog.classList.remove("year-dialog");dialog.showModal();dialog.scrollTop=0;}
document.addEventListener('click',event=>{
  const trigger=event.target.closest('[data-course]');if(!trigger)return;
  const course=courses[trigger.dataset.course];if(!course)return;
  const message=encodeURIComponent(`Здравствуйте! Интересует курс «${course.title}», ${course.dates}. Подскажите условия участия.`);
  showDialog(`<div class="dialog-body"><p class="course-date">${course.dates}</p><h2 id="dialog-title">${course.title}</h2><p class="detail-meta">${course.teacher}<br>Махачкала · «Bego Academy»</p><p>Программа курса — на афише ниже. Условия участия и наличие мест можно уточнить у организаторов.</p><a class="button button-primary" href="https://wa.me/79604116896?text=${message}" target="_blank" rel="noopener noreferrer">Узнать об участии ↗</a><p class="program-link"><a class="underlined" href="${course.program}" target="_blank" rel="noopener">Открыть программу крупно ↗</a></p><img src="${course.program}" alt="Программа курса ${course.title}"></div>`,trigger);
});
document.querySelector('[data-about]').addEventListener('click',event=>showDialog('<div class="dialog-body"><p class="eyebrow">Образовательный клуб</p><h2 id="dialog-title">Dent University</h2><p>Очные курсы для стоматологов в Махачкале: лекции, практические занятия и разбор клинических случаев с приглашёнными преподавателями.</p><p class="detail-meta">На афишах представлены программы образовательного клуба EXPERT Club.</p><a class="button button-primary" href="https://wa.me/79604116896" target="_blank" rel="noopener noreferrer">Связаться с организаторами ↗</a></div>',event.currentTarget));
dialog.querySelector('.close-button').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}});
dialog.addEventListener('close',()=>lastTrigger?.focus({preventScroll:true}));

const slides=['sarkarov','zakharov','popkov'];
let slideIndex=0;
function moveSlide(direction){
 slideIndex=(slideIndex+direction+slides.length)%slides.length;
 const key=slides[slideIndex],course=courses[key];
 const button=document.querySelector('#featured-course');
 button.dataset.course=key;button.setAttribute('aria-label','Открыть курс: '+course.title);
 button.querySelector('img').src='assets/'+key+'.jpg';button.querySelector('img').alt=course.teacher+' — '+course.title;
 document.querySelector('.slide-status').textContent=(slideIndex+1)+' / 3 · '+course.teacher;
}
document.querySelector('.prev').addEventListener('click',()=>moveSlide(-1));
document.querySelector('.next').addEventListener('click',()=>moveSlide(1));
document.querySelector('.hero-feature').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();moveSlide(-1)}if(e.key==='ArrowRight'){e.preventDefault();moveSlide(1)}});
document.querySelector('[data-year]').addEventListener('click',e=>{
 showDialog('<div class="dialog-body"><h2 id="dialog-title">Календарь курсов — 2027</h2><p class="muted">Выберите выделенную дату, чтобы посмотреть курсы. Новые анонсы будут добавляться.</p><div class="calendar-grid" id="year-calendar"></div></div>',e.currentTarget);
 dialog.classList.add('year-dialog');renderCalendar(document.querySelector('#year-calendar'),12,'year-month');
});
document.querySelector('[data-telegram]').addEventListener('click',e=>showDialog('<div class="dialog-body"><h2 id="dialog-title">Telegram</h2><p>Ссылка на Telegram появится здесь позже. Пока можно связаться с нами в WhatsApp.</p><a class="button button-primary" href="https://wa.me/79604116896" target="_blank" rel="noopener noreferrer">Открыть WhatsApp ↗</a></div>',e.currentTarget));
