(function(){
  'use strict';
  var FE=[[1524,362.98],[5761,542.43],[9603,846.96],[19210,1209.95],[38420,1635.48],[76840,1940.10],[115260,2303.08],[153680,2728.61],[192100,3091.68],[230520,3458.80],[268940,3880.19],[307360,4247.39],[330146,4672.93],[384200,4973.32],[768400,5519.90],[1152600,6129.04],[1536800,6796.60],[2345066,7510.07],[3908444,10430.69],[5862665,13559.85],[7816887,16689.08],[9771109,19818.25],[11725331,22947.40],[13679552,26076.63],[15633774,29205.80],[17587996,32335.00],[19542217,35464.28],[23450661,41722.67],[27359105,47981.02],[31267548,54239.42],[35175992,60497.77],[Infinity,66756.25]];
  var FR=[[2306,265.41],[5761,425.90],[9603,764.07],[19210,1133.65],[38420,1378.25],[115260,1537.03],[192100,1961.80],[230520,2385.71],[268940,2597.25],[307360,2809.98],[345780,2962.29],[384200,3039.50],[768400,3389.07],[1152600,3968.93],[1536800,4569.20],[1921000,5169.52],[2305200,5479.89],[3842000,7031.68],[5763000,9824.88],[7684000,12928.44],[9605000,16032.01],[11526000,19135.58],[13447000,22239.14],[15368000,25342.70],[17289000,28446.27],[19210000,31549.84],[23052000,36205.20],[Infinity,42412.33]];
  var MAT=78.01, WA='5512992490522', last=null;
  function $(id){return document.getElementById(id)}
  function brl(v){return v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
  function faixa(v,t){for(var i=0;i<t.length;i++){if(v<=t[i][0]) return t[i][1]}return t[t.length-1][1]}
  function money(s){s=String(s||'').trim().replace(/[^0-9,.]/g,'');if(!s)return 0;if(s.indexOf(',')>-1)s=s.replace(/\./g,'').replace(',','.');return Number(s)||0}
  function mask(el){var n=el.value.replace(/\D/g,'');if(!n){el.value='';return}el.value=(Number(n)/100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}
  function pad2(v){return String(v).padStart(2,'0')}
  function makeBudgetNumber(){var d=new Date();return 'PRE-'+d.getFullYear()+pad2(d.getMonth()+1)+pad2(d.getDate())+'-'+pad2(d.getHours())+pad2(d.getMinutes())+pad2(d.getSeconds())}
  function natureName(a){return a==='cv'?'Compra e Venda':a==='doacao'?'Doação Simples':'Doação com Reserva de Usufruto'}
  function currentPdfMeta(){
    return {
      client:$('orcCliente')?$('orcCliente').value.trim():'',
      contact:$('orcContato')?$('orcContato').value.trim():'',
      reference:$('orcReferencia')?$('orcReferencia').value.trim():'',
      validityDays:$('orcValidade')?Number($('orcValidade').value)||30:30
    };
  }

  var valor=$('valor'); if(!valor) return;
  valor.addEventListener('input',function(e){mask(e.target)});
  document.querySelectorAll('input[name="ato"]').forEach(function(r){r.addEventListener('change',syncAto)});
  function ato(){var r=document.querySelector('input[name="ato"]:checked');return r?r.value:'cv'}
  function syncAto(){
    document.querySelectorAll('.option-card').forEach(function(c){c.classList.toggle('active',c.querySelector('input').checked)});
    var isDon=ato()!=='cv';
    $('itbiWrap').hidden=isDon;
    $('itcmdWrap').hidden=!isDon;
    $('usufNote').hidden=ato()!=='doacao_usufruto';
  }
  syncAto();

  $('calcular').addEventListener('click',function(){
    var v=money(valor.value), err=$('calcError');
    if(!(v>0)){err.hidden=false;valor.focus();return}
    err.hidden=true;
    var a=ato(), q=Math.max(1,Math.min(20,Number($('matriculas').value)||1)), rows=[];
    if(a==='doacao_usufruto'){
      var nua=Math.round(v*2/3*100)/100, usuf=Math.round((v-nua)*100)/100;
      rows.push(['Escritura — nua-propriedade (2/3)',faixa(nua,FE)]);
      rows.push(['Escritura — usufruto (1/3, redução estimada)',Math.round(faixa(usuf,FE)*.25*100)/100]);
      rows.push(['ITCMD estimado (4% sobre o valor total)',v*.04]);
      rows.push(['Matrícula ('+q+' un.)',MAT*q]);
      rows.push(['Registro — nua-propriedade',faixa(nua,FR)]);
      rows.push(['Registro — usufruto',faixa(usuf,FR)]);
    } else {
      rows.push(['Escritura',faixa(v,FE)]);
      rows.push([a==='cv'?'ITBI estimado':'ITCMD estimado',a==='cv'?v*(Number($('aliquota').value)/100):v*.04]);
      rows.push(['Matrícula ('+q+' un.)',MAT*q]);
      rows.push(['Registro de Imóveis',faixa(v,FR)]);
    }
    var total=rows.reduce(function(s,r){return s+r[1]},0);
    $('lines').innerHTML=rows.map(function(r){return '<div class="result-line"><span>'+r[0]+'</span><strong>'+brl(r[1])+'</strong></div>'}).join('');
    $('total').textContent=brl(total);
    $('empty').hidden=true;
    $('resultBody').hidden=false;
    var complexities=Array.from(document.querySelectorAll('.complex:checked')).map(function(x){return x.value});
    var note=complexities.length?' • Atenção: '+complexities.join(', '):'';
    $('basis').textContent='Base informada: '+brl(v)+' • estimativa preliminar'+note+'.';
    last={
      number:makeBudgetNumber(),
      emittedAt:new Date().toISOString(),
      valor:v,ato:a,qtd:q,rows:rows,total:total,
      obs:$('obs').value.trim(),complexities:complexities
    };
    if(window.matchMedia('(max-width:1024px)').matches){setTimeout(function(){var rp=$('resultPanel');if(rp)rp.scrollIntoView({behavior:'smooth',block:'start'});},80);}
  });

  $('limpar').addEventListener('click',function(){
    valor.value='';$('matriculas').value='1';$('obs').value='';$('aliquota').value='2';
    document.querySelector('input[name="ato"][value="cv"]').checked=true;
    document.querySelectorAll('.complex').forEach(function(x){x.checked=false});
    if($('orcCliente'))$('orcCliente').value='';
    if($('orcContato'))$('orcContato').value='';
    if($('orcReferencia'))$('orcReferencia').value='';
    if($('orcValidade'))$('orcValidade').value='30';
    $('empty').hidden=false;$('resultBody').hidden=true;$('calcError').hidden=true;last=null;syncAto();
  });

  $('send').addEventListener('click',function(){
    if(!last)return;
    var nome=natureName(last.ato),linhas=last.rows.map(function(r){return '• '+r[0]+': '+brl(r[1])}).join('\n');
    var comp=last.complexities.length?'\nPontos de atenção: '+last.complexities.join(', '):'';
    var obs=last.obs?'\nObservação: '+last.obs:'';
    var msg='Olá, Sávio. Fiz uma estimativa pelo site e gostaria da revisão do escrevente para consolidação e validação.\n\nAto: '+nome+'\nBase informada: '+brl(last.valor)+'\nMatrículas: '+last.qtd+'\n\n'+linhas+'\n\nTotal preliminar: '+brl(last.total)+comp+obs+'\n\nEstou ciente de que esta é uma estimativa e pode mudar após análise documental e qualificação do ato.';
    window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(msg),'_blank','noopener,noreferrer');
  });

  var downloadBtn=$('downloadPdf');
  if(downloadBtn){
    downloadBtn.addEventListener('click',function(){
      if(!last)return;
      if(!window.SavioBudgetPDF||typeof window.SavioBudgetPDF.downloadBudget!=='function'){
        alert('Não foi possível carregar o gerador de PDF. Atualize a página e tente novamente.');
        return;
      }
      var meta=currentPdfMeta();
      window.SavioBudgetPDF.downloadBudget({
        number:last.number,
        emittedAt:last.emittedAt,
        nature:natureName(last.ato),
        baseValue:last.valor,
        rows:last.rows,
        total:last.total,
        client:meta.client,
        contact:meta.contact,
        reference:meta.reference,
        validityDays:meta.validityDays,
        complexities:last.complexities,
        observation:last.obs
      });
    });
  }
})();
