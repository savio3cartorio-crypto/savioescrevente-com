(function(root, factory){
  var api=factory();
  if(typeof module==='object' && module.exports){module.exports=api;}
  else{root.SavioBudgetPDF=api;}
})(typeof self!=='undefined'?self:this,function(){
  'use strict';

  var CP1252={
    '€':128,'‚':130,'ƒ':131,'„':132,'…':133,'†':134,'‡':135,'ˆ':136,'‰':137,'Š':138,'‹':139,'Œ':140,'Ž':142,
    '‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151,'˜':152,'™':153,'š':154,'›':155,'œ':156,'ž':158,'Ÿ':159,
    ' ':160,'¡':161,'¢':162,'£':163,'¤':164,'¥':165,'¦':166,'§':167,'¨':168,'©':169,'ª':170,'«':171,'¬':172,'®':174,'¯':175,
    '°':176,'±':177,'²':178,'³':179,'´':180,'µ':181,'¶':182,'·':183,'¸':184,'¹':185,'º':186,'»':187,'¼':188,'½':189,'¾':190,'¿':191,
    'À':192,'Á':193,'Â':194,'Ã':195,'Ä':196,'Å':197,'Æ':198,'Ç':199,'È':200,'É':201,'Ê':202,'Ë':203,'Ì':204,'Í':205,'Î':206,'Ï':207,
    'Ð':208,'Ñ':209,'Ò':210,'Ó':211,'Ô':212,'Õ':213,'Ö':214,'×':215,'Ø':216,'Ù':217,'Ú':218,'Û':219,'Ü':220,'Ý':221,'Þ':222,'ß':223,
    'à':224,'á':225,'â':226,'ã':227,'ä':228,'å':229,'æ':230,'ç':231,'è':232,'é':233,'ê':234,'ë':235,'ì':236,'í':237,'î':238,'ï':239,
    'ð':240,'ñ':241,'ò':242,'ó':243,'ô':244,'õ':245,'ö':246,'÷':247,'ø':248,'ù':249,'ú':250,'û':251,'ü':252,'ý':253,'þ':254,'ÿ':255
  };

  function oct(n){var s=n.toString(8);while(s.length<3)s='0'+s;return '\\'+s;}
  function pdfString(value){
    var s=String(value==null?'':value),out='';
    for(var i=0;i<s.length;i++){
      var ch=s.charAt(i),code=s.charCodeAt(i);
      if(ch==='\\'||ch==='('||ch===')'){out+='\\'+ch;continue;}
      if(code>=32&&code<=126){out+=ch;continue;}
      if(CP1252[ch]!=null){out+=oct(CP1252[ch]);continue;}
      var base=ch.normalize?ch.normalize('NFD').replace(/[\u0300-\u036f]/g,''):ch;
      if(base&&base.length===1&&base.charCodeAt(0)>=32&&base.charCodeAt(0)<=126)out+=base;
      else out+='?';
    }
    return out;
  }

  function n(v){return Number(v).toFixed(2).replace(/\.00$/,'');}
  function rgb(hex){
    var h=String(hex).replace('#','');
    if(h.length===3)h=h.split('').map(function(x){return x+x;}).join('');
    return [parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255];
  }
  function colorCmd(hex,stroke){var c=rgb(hex);return n(c[0])+' '+n(c[1])+' '+n(c[2])+' '+(stroke?'RG':'rg')+'\n';}
  function approxWidth(text,size,font){
    var factor=font==='F2'||font==='F3'?0.53:0.49;
    return String(text).length*size*factor;
  }
  function wrapText(text,maxWidth,size,font){
    var words=String(text||'').replace(/\s+/g,' ').trim().split(' '),lines=[],line='';
    if(!words[0])return [''];
    words.forEach(function(word){
      var test=line?line+' '+word:word;
      if(line&&approxWidth(test,size,font)>maxWidth){lines.push(line);line=word;}else line=test;
    });
    if(line)lines.push(line);
    return lines;
  }
  function brl(v){return Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});}
  function dateBR(d){return new Date(d||Date.now()).toLocaleDateString('pt-BR');}
  function addDays(date,days){var d=new Date(date);d.setDate(d.getDate()+Number(days||30));return d;}

  function Canvas(){this.ops=[];}
  Canvas.prototype.rect=function(x,y,w,h,fill,stroke,lineWidth){
    this.ops.push('q\n');
    if(fill)this.ops.push(colorCmd(fill,false));
    if(stroke){this.ops.push(colorCmd(stroke,true));this.ops.push(n(lineWidth||0.7)+' w\n');}
    this.ops.push(n(x)+' '+n(y)+' '+n(w)+' '+n(h)+' re '+(fill&&stroke?'B':fill?'f':'S')+'\nQ\n');
  };
  Canvas.prototype.line=function(x1,y1,x2,y2,stroke,lineWidth){
    this.ops.push('q\n'+colorCmd(stroke||'#000000',true)+n(lineWidth||0.7)+' w\n'+n(x1)+' '+n(y1)+' m '+n(x2)+' '+n(y2)+' l S\nQ\n');
  };
  Canvas.prototype.text=function(x,y,text,size,font,color,align){
    var t=String(text==null?'':text),xx=x;
    if(align==='right')xx=x-approxWidth(t,size,font);
    else if(align==='center')xx=x-approxWidth(t,size,font)/2;
    this.ops.push('BT\n/'+(font||'F1')+' '+n(size||10)+' Tf\n'+colorCmd(color||'#1E2D3B',false)+'1 0 0 1 '+n(xx)+' '+n(y)+' Tm\n('+pdfString(t)+') Tj\nET\n');
  };
  Canvas.prototype.multiline=function(x,y,text,maxWidth,size,lineHeight,font,color,maxLines){
    var lines=wrapText(text,maxWidth,size,font),limit=maxLines||lines.length;
    for(var i=0;i<Math.min(lines.length,limit);i++)this.text(x,y-(i*lineHeight),lines[i],size,font,color);
    return Math.min(lines.length,limit);
  };
  Canvas.prototype.toString=function(){return this.ops.join('');};

  function buildBudgetPdf(data){
    data=data||{};
    var pageW=595.28,pageH=841.89,m=36,contentW=pageW-(m*2),c=new Canvas();
    var navy='#062F5B',blue='#0B568F',gold='#B8902E',light='#EAF2F9',line='#C6D5E3',text='#1E3850',muted='#607487',warnBg='#FFF9E9',warnText='#5E4B16';
    var emitted=data.emittedAt?new Date(data.emittedAt):new Date();
    var validity=Number(data.validityDays||30);
    var validUntil=addDays(emitted,validity);
    var number=data.number||('PRE-'+emitted.getFullYear()+String(emitted.getMonth()+1).padStart(2,'0')+String(emitted.getDate()).padStart(2,'0')+'-'+String(emitted.getHours()).padStart(2,'0')+String(emitted.getMinutes()).padStart(2,'0'));
    var nature=data.nature||'Ato notarial';
    var base=data.baseValue!=null?brl(data.baseValue):'Não informado';
    var rows=Array.isArray(data.rows)?data.rows:[];
    var total=data.total!=null?brl(data.total):'R$ 0,00';

    // Cabeçalho inspirado no sistema de orçamento fornecido.
    c.text(m,806,'PRÉ-ORÇAMENTO NOTARIAL',7.2,'F2',gold);
    c.text(m,787,'Sávio Escrevente',17,'F3',navy);
    c.text(m,773,'Escrevente do 3º Tabelião de Notas de Taubaté-SP • atendimento em home office',7.6,'F1',muted);
    c.text(m,761,'WhatsApp (12) 99249-0522 • seg–sex 8h30–12h e 13h30–18h • savioescrevente.com/calculadora.html',7.2,'F1',muted);
    c.rect(421,760,138,50,'#F7FAFD',line,0.8);
    c.rect(421,807,138,3,gold,null,0);
    c.text(431,794,'ORÇAMENTO Nº',6.6,'F2',muted);
    c.text(431,779,number,11,'F3',navy);
    c.text(431,766,'Emitido em '+dateBR(emitted),6.8,'F1',muted);
    c.line(m,747,pageW-m,747,navy,1.7);

    c.rect(m,709,contentW,30,navy,null,0);
    c.text(m+10,720,'Orçamento de Emolumentos e Despesas',11,'F3','#FFFFFF');
    c.text(pageW-m-10,720,nature,7.2,'F1','#E9F3FC','right');

    // Metadados
    var metaY=658,metaH=43,w1=207,w2=156,w3=contentW-w1-w2;
    c.rect(m,metaY,w1,metaH,'#FFFFFF',line,.7);c.rect(m+w1,metaY,w2,metaH,'#FFFFFF',line,.7);c.rect(m+w1+w2,metaY,w3,metaH,'#FFFFFF',line,.7);
    c.text(m+7,metaY+30,'SOLICITANTE / CLIENTE',5.8,'F2',muted);c.multiline(m+7,metaY+16,data.client||'Não informado',w1-14,7.4,8.8,'F2',text,2);
    c.text(m+w1+7,metaY+30,'CONTATO',5.8,'F2',muted);c.multiline(m+w1+7,metaY+16,data.contact||'Não informado',w2-14,7.2,8.6,'F2',text,2);
    c.text(m+w1+w2+7,metaY+30,'REFERÊNCIA',5.8,'F2',muted);c.multiline(m+w1+w2+7,metaY+16,data.reference||number,w3-14,7.2,8.6,'F2',text,2);

    var y=642;
    c.rect(m,y-28,contentW,28,light,line,.7);
    c.rect(m,y-28,3.5,28,blue,null,0);
    c.text(m+10,y-12,'Composição estimada',9,'F3',navy);
    c.text(pageW-m-10,y-12,'Base: '+base,7.2,'F2',blue,'right');
    y-=28;

    rows.forEach(function(row){
      var label=Array.isArray(row)?row[0]:row.label, value=Array.isArray(row)?row[1]:row.value;
      var lines=wrapText(label||'',335,7.5,'F2');
      var rh=Math.max(26,12+lines.length*9);
      c.rect(m,y-rh,contentW,rh,'#FFFFFF',line,.45);
      for(var i=0;i<lines.length;i++)c.text(m+10,y-15-(i*9),lines[i],7.5,'F2','#253C50');
      c.text(pageW-m-10,y-15,brl(value),7.7,'F2',navy,'right');
      y-=rh;
    });

    y-=7;
    c.rect(m,y-42,contentW,42,blue,null,0);
    c.text(m+11,y-15,'TOTAL GERAL ESTIMADO',7.3,'F2','#FFFFFF');
    c.text(m+11,y-29,'Emolumentos, tributos e despesas considerados nesta prévia',6.2,'F1','#D7E6F1');
    c.text(pageW-m-12,y-26,total,15,'F3','#FFFFFF','right');
    y-=50;

    c.rect(m,y-38,contentW,38,warnBg,gold,.8);
    c.text(m+9,y-14,'ESTIMATIVA PRELIMINAR — NÃO VALIDADA • REVISÃO OBRIGATÓRIA PELO ESCREVENTE',7.2,'F2',warnText);
    c.multiline(m+9,y-26,'Esta estimativa não constitui orçamento consolidado, recibo ou cobrança. Os valores podem mudar após a análise documental, fiscal e registral do caso concreto.',contentW-18,6.4,8,'F1',warnText,2);
    y-=46;

    c.rect(m,y-27,contentW,27,'#F7FAFD',line,.6);
    c.text(m+8,y-11,'VALIDADE INDICATIVA',6.2,'F2',muted);
    c.text(m+8,y-21,validity+' dias, até '+dateBR(validUntil)+' • tabela de emolumentos vigente na data de emissão ('+dateBR(emitted)+'); sujeita à atualização das tabelas e dos tributos aplicáveis na lavratura.',6.8,'F1',text);
    y-=38;

    var extra=[];
    if(data.complexities&&data.complexities.length)extra.push('Pontos de atenção: '+data.complexities.join(', ')+'.');
    if(data.observation)extra.push('Observação: '+data.observation);
    var notes=[
      'Valores apurados a partir dos dados informados pelo usuário e das referências configuradas na calculadora.',
      'Tributos são estimativos e dependem da base oficial, da legislação aplicável e da apuração do órgão competente.',
      'Certidões, atos acessórios, peculiaridades da operação e exigências do caso podem alterar o total.',
      'A consolidação do orçamento somente ocorre após revisão e validação pelo escrevente.'+(extra.length?' '+extra.join(' '):'')
    ];
    c.text(m,y,'OBSERVAÇÕES',6.4,'F2',navy);y-=12;
    notes.forEach(function(note,idx){
      var ll=wrapText((idx+1)+'. '+note,contentW,6.2,'F1');
      ll.forEach(function(lineText){c.text(m,y,lineText,6.2,'F1',muted);y-=8;});
      y-=2;
    });

    var signY=58;
    c.line(m,signY+35,pageW-m,signY+35,line,.7);
    c.multiline(m,signY+22,'Documento gerado eletronicamente em caráter preliminar. A emissão automática não representa validação humana do conteúdo nem confirmação definitiva dos valores.',340,5.8,7.2,'F1',muted,3);
    c.text(pageW-m,signY+20,'Sávio Antonio Americano',8.3,'F3',navy,'right');
    c.text(pageW-m,signY+9,'Escrevente Autorizado',6.5,'F1',muted,'right');
    c.line(m,44,pageW-m,44,'#D8E2EB',.5);
    c.text(m,32,'Material informativo, sem caráter de proposta comercial • savioescrevente.com/calculadora.html',5.5,'F1','#7A8996');
    c.text(pageW-m,32,number+' • folha única',5.5,'F1','#7A8996','right');

    var content=c.toString();
    var objects=[];
    objects[1]='<< /Type /Catalog /Pages 2 0 R >>';
    objects[2]='<< /Type /Pages /Kids [3 0 R] /Count 1 >>';
    objects[3]='<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+n(pageW)+' '+n(pageH)+'] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> >> /Contents 7 0 R >>';
    objects[4]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
    objects[5]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
    objects[6]='<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>';
    objects[7]='<< /Length '+content.length+' >>\nstream\n'+content+'endstream';

    var out='%PDF-1.4\n%SAVIOPDF\n',offsets=[0];
    for(var i=1;i<objects.length;i++){
      offsets[i]=out.length;
      out+=i+' 0 obj\n'+objects[i]+'\nendobj\n';
    }
    var xref=out.length;
    out+='xref\n0 '+objects.length+'\n0000000000 65535 f \n';
    for(var j=1;j<objects.length;j++)out+=String(offsets[j]).padStart(10,'0')+' 00000 n \n';
    out+='trailer\n<< /Size '+objects.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF';
    var bytes=new Uint8Array(out.length);
    for(var k=0;k<out.length;k++)bytes[k]=out.charCodeAt(k)&255;
    return bytes;
  }

  function downloadBudget(data){
    var bytes=buildBudgetPdf(data),blob=new Blob([bytes],{type:'application/pdf'}),url=URL.createObjectURL(blob);
    var safe=(data&&data.number?String(data.number):'orcamento-preliminar').replace(/[^a-zA-Z0-9_-]+/g,'-');
    var filename='orcamento-preliminar-'+safe+'.pdf';
    var isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent||'');
    if(isIOS){window.open(url,'_blank','noopener');setTimeout(function(){URL.revokeObjectURL(url);},15000);return;}
    var a=document.createElement('a');a.href=url;a.download=filename;a.style.display='none';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},2500);
  }

  return {buildBudgetPdf:buildBudgetPdf,downloadBudget:downloadBudget};
});
