(function(){
  'use strict';
  var STORAGE_KEY='savio_checklist_v1';
  var data={
    'Compra e venda de imóvel':['Documento de identidade e CPF das partes','Certidão atualizada de estado civil','Matrícula atualizada do imóvel','IPTU / cadastro municipal','Forma de pagamento detalhada','Dados bancários quando necessários','Procuração, se houver representante','Documentos societários, se houver pessoa jurídica'],
    'Doação':['Documento de identidade e CPF das partes','Certidão atualizada de estado civil','Matrícula atualizada do imóvel','Valor atribuído à doação','Informação sobre reserva de usufruto','Relação de parentesco entre as partes','Dados para ITCMD','Procuração, se houver representante'],
    'Inventário extrajudicial':['Certidão de óbito','Documentos dos herdeiros e cônjuges','Certidões de estado civil atualizadas','Documentos dos bens','Matrículas atualizadas dos imóveis','Documentos de veículos e participações societárias','Informações sobre dívidas','Advogado constituído e definição preliminar da partilha'],
    'Divórcio extrajudicial':['Documento de identidade e CPF das partes','Certidão de casamento atualizada','Pacto antenupcial registrado, se houver','Documentos dos bens a partilhar (matrículas, veículos, extratos)','Definição consensual sobre partilha, uso do nome e eventual pensão','Advogado constituído pelas partes','Certidões de nascimento dos filhos, se houver (para conferência dos requisitos normativos)'],
    'Ata notarial':['Documento de identidade do solicitante','Descrição objetiva do fato a ser constatado','Endereço ou local do fato, se presencial','Links, URLs ou identificação de conteúdo digital','Dispositivo ou acesso necessário, se aplicável','Indicação do objetivo probatório sem conclusões jurídicas'],
    'Procuração pública':['Documento de identidade do outorgante','Estado civil e dados do cônjuge, quando relevante','Dados completos do procurador','Finalidade da procuração','Descrição dos poderes necessários','Dados do imóvel ou negócio, se houver'],
    'Regularização imobiliária':['Matrícula atualizada','IPTU / cadastro municipal','Planta, memorial ou documentos técnicos disponíveis','Documentos dos proprietários','Descrição da divergência encontrada','Certidões ou documentos relacionados à pendência']
  };
  var slugMap={
    'compra-e-venda':'Compra e venda de imóvel',
    'doacao':'Doação',
    'inventario':'Inventário extrajudicial',
    'divorcio':'Divórcio extrajudicial',
    'ata':'Ata notarial',
    'procuracao':'Procuração pública',
    'regularizacao':'Regularização imobiliária'
  };

  var sel=document.getElementById('checkTipo');
  var box=document.getElementById('checkItems');
  var bar=document.getElementById('barFill');
  var label=document.getElementById('progressLabel');
  if(!sel||!box) return;

  function loadState(){
    try{
      var raw=window.localStorage.getItem(STORAGE_KEY);
      return raw?JSON.parse(raw):{};
    }catch(e){return {};}
  }
  function saveState(state){
    try{window.localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch(e){}
  }

  var state=loadState();

  // Pré-selecionar ato via ?ato=...
  try{
    var params=new URLSearchParams(window.location.search||'');
    var atoParam=(params.get('ato')||'').toLowerCase().trim();
    if(atoParam&&slugMap[atoParam]&&data[slugMap[atoParam]]){
      sel.value=slugMap[atoParam];
    }
  }catch(e){}

  function render(){
    var items=data[sel.value]||[];
    var saved=Array.isArray(state[sel.value])?state[sel.value]:[];
    box.innerHTML='';
    items.forEach(function(item,i){
      var lab=document.createElement('label');
      lab.className='check-item';
      var input=document.createElement('input');
      input.type='checkbox';
      input.setAttribute('data-i',String(i));
      if(saved.indexOf(i)!==-1) input.checked=true;
      var span=document.createElement('span');
      span.textContent=item;
      lab.appendChild(input);
      lab.appendChild(span);
      box.appendChild(lab);
    });
    update(false);
  }

  function update(persist){
    var all=box.querySelectorAll('input[type=checkbox]');
    var checkedIndices=[];
    all.forEach(function(x){
      var done=x.checked;
      x.closest('.check-item').classList.toggle('done',done);
      if(done) checkedIndices.push(Number(x.getAttribute('data-i')));
    });
    if(persist!==false){
      state[sel.value]=checkedIndices;
      saveState(state);
    }
    var pct=all.length?Math.round(checkedIndices.length/all.length*100):0;
    if(bar) bar.style.width=pct+'%';
    if(label) label.textContent=checkedIndices.length+' de '+all.length+' itens conferidos ('+pct+'%)';
  }

  sel.addEventListener('change',render);
  box.addEventListener('change',function(){update(true);});
  var printBtn=document.getElementById('printChecklist');
  if(printBtn) printBtn.addEventListener('click',function(){window.print();});
  var clearBtn=document.getElementById('clearChecklist');
  if(clearBtn) clearBtn.addEventListener('click',function(){
    delete state[sel.value];
    saveState(state);
    box.querySelectorAll('input[type=checkbox]').forEach(function(x){x.checked=false;});
    update(false);
  });
  var sendBtn=document.getElementById('sendChecklist');
  if(sendBtn) sendBtn.addEventListener('click',function(){
    var all=Array.from(box.querySelectorAll('.check-item')).map(function(l){
      return (l.querySelector('input').checked?'✅':'⬜')+' '+l.querySelector('span').textContent;
    }).join('\n');
    var msg='Olá, Sávio. Estou organizando os documentos para: '+sel.value+'.\n\nChecklist:\n'+all+'\n\nGostaria de uma análise inicial dos documentos e dos próximos passos.';
    window.open('https://wa.me/5512992490522?text='+encodeURIComponent(msg),'_blank','noopener,noreferrer');
  });

  render();
})();
