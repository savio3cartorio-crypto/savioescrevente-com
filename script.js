
(function(){
  var menuBtn=document.querySelector('.menu-toggle');
  var nav=document.querySelector('.nav');
  if(menuBtn&&nav){menuBtn.addEventListener('click',function(){var open=nav.classList.toggle('open');menuBtn.setAttribute('aria-expanded',String(open));});nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');menuBtn.setAttribute('aria-expanded','false');});});}
  var year=document.getElementById('year'); if(year) year.textContent=new Date().getFullYear();
  if('IntersectionObserver' in window){var ob=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visible');ob.unobserve(e.target);}});},{threshold:.08});document.querySelectorAll('.reveal').forEach(function(el){ob.observe(el);});}else{document.querySelectorAll('.reveal').forEach(function(el){el.classList.add('visible');});}
  function wa(message){window.open('https://wa.me/5512992490522?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');}
  document.querySelectorAll('[data-wa]').forEach(function(el){el.addEventListener('click',function(){wa(el.getAttribute('data-wa'));});});

  var pre=document.getElementById('pre-atendimento');
  if(pre){
    var perfil=document.getElementById('perfil'), servico=document.getElementById('servico'), detalhe=document.getElementById('detalhe'), hint=document.getElementById('servicePreview'), btn=document.getElementById('whatsappBtn');
    var dicas={
      'Escritura de compra e venda':'Envie a matrícula do imóvel e informe como será feito o pagamento para uma triagem inicial mais objetiva.',
      'Doação':'Informe o bem, o vínculo entre as partes e se haverá reserva de usufruto.',
      'Inventário extrajudicial':'Informe quem faleceu, os herdeiros, os bens e se existe consenso entre os interessados.',
      'Divórcio extrajudicial':'Informe se existe patrimônio a partilhar e se já há definição sobre a divisão dos bens.',
      'Ata notarial':'Descreva o fato que precisa ser constatado e se envolve conteúdo digital, mensagens, site ou situação presencial.',
      'Procuração pública':'Informe a finalidade da procuração e os poderes que precisam ser outorgados.',
      'Regularização imobiliária':'Envie a matrícula e descreva a pendência ou divergência encontrada.',
      'Análise documental / minuta':'Informe qual ato está sendo preparado e quais documentos ou minutas já estão disponíveis.',
      'Outra situação':'Descreva brevemente a situação para identificarmos o caminho documental mais adequado.'
    };
    function update(){if(hint){hint.innerHTML='<strong>'+servico.value+'</strong>'+dicas[servico.value];}}
    servico.addEventListener('change',update); update();
    btn.addEventListener('click',function(){var msg='Olá, Sávio.\n\nPerfil: '+perfil.value+'\nAto / demanda: '+servico.value+'\nResumo da situação: '+(detalhe.value.trim()||'Ainda não informado.')+'\n\nGostaria de uma análise prévia para entender os documentos necessários e os próximos passos.';wa(msg);});
  }

  var contact=document.getElementById('contact-form');
  if(contact){contact.addEventListener('submit',function(e){e.preventDefault();var nome=document.getElementById('nome').value.trim();var assunto=document.getElementById('assunto').value;var msg=document.getElementById('mensagem').value.trim();var tel=document.getElementById('telefone')?document.getElementById('telefone').value.trim():'';wa('Olá, Sávio. Meu nome é '+nome+'.\n\nAssunto: '+assunto+'\nTelefone: '+tel+'\n\nSituação: '+msg+'\n\nGostaria de uma orientação inicial sobre os documentos e os próximos passos.');});}

  var toggles=document.querySelectorAll('[data-profile-target]');
  toggles.forEach(function(b){b.addEventListener('click',function(){toggles.forEach(function(x){x.classList.remove('active');});b.classList.add('active');document.querySelectorAll('[data-profile-panel]').forEach(function(p){p.hidden=p.getAttribute('data-profile-panel')!==b.getAttribute('data-profile-target');});});});
  // Make visual cards useful as navigation targets, preferring data-card-primary when present.
  document.querySelectorAll('.card,.article-card,.tool-card').forEach(function(card){
    var link=card.querySelector('a[data-card-primary]')||card.querySelector('a[href]');
    if(!link) return;
    card.setAttribute('data-card-link',link.getAttribute('href'));
    card.setAttribute('tabindex','0');
    card.setAttribute('role','link');
    card.addEventListener('click',function(e){
      if(e.target.closest('a,button,input,select,textarea,label,summary')) return;
      window.location.href=link.href;
    });
    card.addEventListener('keydown',function(e){
      if((e.key==='Enter'||e.key===' ') && !e.target.closest('a,button,input,select,textarea,label,summary')){
        e.preventDefault(); window.location.href=link.href;
      }
    });
  });

  // Filtros e busca do Caderno do Cartório (conteudos.html)
  var articleGrid=document.getElementById('articleGrid');
  var filterPills=document.getElementById('filterPills');
  if(articleGrid&&filterPills){
    var searchInput=document.getElementById('articleSearch');
    var filterCount=document.getElementById('filterCount');
    var filterEmpty=document.getElementById('filterEmpty');
    var activeCat='all';
    var cards=Array.from(articleGrid.querySelectorAll('.article-card'));
    function normalize(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
    function applyFilter(){
      var q=searchInput?normalize(searchInput.value.trim()):'';
      var visible=0;
      cards.forEach(function(card){
        var cats=normalize(card.getAttribute('data-cat')||'').split(',').map(function(x){return x.trim();}).filter(Boolean);
        var matchCat=activeCat==='all'||cats.indexOf(activeCat)!==-1;
        var matchText=!q||normalize(card.textContent).indexOf(q)!==-1;
        var show=matchCat&&matchText;
        card.hidden=!show;
        if(show){visible++;card.classList.add('visible');}
      });
      if(filterCount){filterCount.textContent='Mostrando '+visible+' de '+cards.length+(visible===1?' artigo':' artigos');}
      if(filterEmpty){filterEmpty.hidden=visible!==0;}
    }
    filterPills.querySelectorAll('.filter-pill').forEach(function(btn){
      btn.addEventListener('click',function(){
        activeCat=normalize(btn.getAttribute('data-filter')||'all');
        filterPills.querySelectorAll('.filter-pill').forEach(function(b){
          var isActive=b===btn;
          b.classList.toggle('active',isActive);
          b.setAttribute('aria-pressed',String(isActive));
        });
        applyFilter();
      });
    });
    if(searchInput){searchInput.addEventListener('input',applyFilter);}
    applyFilter();
  }

  // Botão flutuante discreto de WhatsApp
  if(!document.querySelector('.wa-float')){
    var waBtn=document.createElement('a');
    waBtn.className='wa-float';
    waBtn.href='https://wa.me/5512992490522?text='+encodeURIComponent('Olá, Sávio. Vim pelo site e gostaria de uma orientação inicial sobre um ato notarial.');
    waBtn.target='_blank';
    waBtn.rel='noopener noreferrer';
    waBtn.setAttribute('aria-label','Falar no WhatsApp com Sávio Escrevente');
    waBtn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.79 14.07c-.24.68-1.42 1.3-1.96 1.38-.5.08-1.13.11-1.83-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.94-4.37-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.78-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.14.07.15.12.32.02.51-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.15.14-.3.3-.13.58.17.29.75 1.24 1.62 2.01 1.11.99 2.05 1.3 2.34 1.44.29.15.46.12.63-.07.17-.19.72-.84.92-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z"/></svg><span>WhatsApp</span>';
    document.body.appendChild(waBtn);
  }

})();
