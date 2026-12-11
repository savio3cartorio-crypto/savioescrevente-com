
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
  // Make visual cards useful as navigation targets, including their icon/media area.
  document.querySelectorAll('.card,.article-card,.tool-card').forEach(function(card){
    var link=card.querySelector('a[href]');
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

})();
