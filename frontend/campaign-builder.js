(() => {
"use strict";
const API_BASE = ["localhost","127.0.0.1"].includes(location.hostname) ? "http://127.0.0.1:8000" : "https://pengyn-studio-api.vercel.app";
const $ = id => document.getElementById(id);
const form = $("campaign-form");
const steps = [...document.querySelectorAll(".wizard-step")];
const prices = {"3":"R$ 9,90","6":"R$ 14,90","12":"R$ 19,90"};
const blueprints = {
 vendas:[
  ["Atenção","Abrir a campanha com uma mensagem visual clara sobre o que o negócio oferece."],
  ["Identificação","Apresentar uma situação ou desejo que o público reconhece."],
  ["Produto em foco","Dar contexto ao produto ou serviço informado no briefing."],
  ["Experiência","Mostrar a experiência que a marca deseja proporcionar, sem promessas não comprovadas."],
  ["Diferencial","Destacar apenas os diferenciais que o cliente informou."],
  ["Bastidores","Valorizar processo, cuidado e detalhes reais do negócio."],
  ["Benefício","Traduzir características em benefícios compreensíveis."],
  ["Dúvida frequente","Responder uma pergunta comum sem inventar políticas ou condições."],
  ["Confiança","Reforçar clareza, atendimento e consistência da marca."],
  ["Convite","Convidar o público a conhecer a oferta ou o serviço."],
  ["Próximo passo","Explicar como pedir informações ou realizar um pedido."],
  ["Ação","Encerrar com uma chamada simples e direta."]
 ],
 clientes:[
  ["Descoberta","Apresentar o negócio para pessoas que ainda não o conhecem."],
  ["Identificação","Conectar a oferta a uma necessidade do público."],
  ["Contexto","Explicar em que situações o produto ou serviço pode ser útil."],
  ["Solução","Mostrar como o negócio atende à necessidade descrita."],
  ["Experiência","Apresentar o tipo de experiência que a marca oferece."],
  ["Diferencial","Evidenciar características reais informadas no briefing."],
  ["Processo","Mostrar cuidado e etapas de trabalho sem criar alegações."],
  ["Pergunta","Responder uma dúvida que pode surgir antes do contato."],
  ["Benefício","Resumir o valor da solução para o público."],
  ["Apresentação","Reforçar o que a marca oferece."],
  ["Contato","Apontar o canal de atendimento informado pelo negócio."],
  ["Convite","Convidar a pessoa a iniciar uma conversa."]
 ],
 autoridade:[
  ["Ponto de vista","Abrir com uma ideia relevante para o segmento."],
  ["Tema-chave","Apresentar um assunto importante para o público."],
  ["Educação","Explicar um conceito de forma simples e útil."],
  ["Insight","Desenvolver uma perspectiva que ajude o público a entender o tema."],
  ["Método","Apresentar o processo ou abordagem informado pelo negócio."],
  ["Bastidores","Mostrar critérios e cuidado no trabalho."],
  ["Erro comum","Abordar uma dificuldade recorrente sem generalizações absolutas."],
  ["Orientação","Compartilhar uma recomendação prática dentro do escopo informado."],
  ["Pergunta frequente","Responder uma dúvida recorrente."],
  ["Aplicação","Mostrar uma situação de uso ilustrativa."],
  ["Posicionamento","Reforçar a visão e os valores da marca."],
  ["Relacionamento","Convidar o público a acompanhar os próximos conteúdos."]
 ],
 whatsapp:[
  ["Atenção","Começar com uma mensagem simples e fácil de reconhecer."],
  ["Identificação","Apresentar uma situação em que o público pode se reconhecer."],
  ["Necessidade","Explicar a necessidade que o negócio atende."],
  ["Solução","Mostrar como a oferta pode ajudar."],
  ["Produto ou serviço","Dar foco ao que foi descrito no briefing."],
  ["Diferencial","Destacar um ponto real que diferencia a marca."],
  ["Confiança","Apresentar o cuidado e o atendimento da empresa."],
  ["Dúvida","Antecipar uma pergunta antes do primeiro contato."],
  ["Benefício","Resumir o valor da oferta."],
  ["Convite","Abrir espaço para uma conversa."],
  ["WhatsApp","Orientar o público a chamar no canal de atendimento."],
  ["Próximo passo","Fechar com uma chamada objetiva para iniciar o contato."]
 ]
};
const goalNames={vendas:"Gerar vendas",clientes:"Atrair clientes",autoridade:"Construir autoridade",whatsapp:"Receber contatos"};
const qtyIndexes={"3":[0,5,10],"6":[0,2,4,7,9,11],"12":[0,1,2,3,4,5,6,7,8,9,10,11]};
let currentStep=0, paymentMode="unavailable", order=null, busy=false;
const data=()=>({
 brandName:$("brand-name").value.trim(),
 niche:$("business-niche").value==="Outro segmento"?$("custom-niche").value.trim():$("business-niche").value,
 product:$("business-product").value.trim(),
 goal:form.elements.goal.value,
 audience:$("target-audience").value.trim(),
 style:form.elements.style.value,
 colors:$("brand-colors").value.trim(),
 notes:$("campaign-notes").value.trim(),
 quantity:form.elements.quantity.value,
 email:$("client-email").value.trim(),
 whatsapp:$("client-whatsapp").value.trim(),
 instagram:$("client-instagram").value.trim()
});
function setStep(index){
 currentStep=index;
 steps.forEach((step,i)=>step.hidden=i!==index);
 const visualStep=index===0?1:index===3?2:3;
 $("step-label").textContent=`PASSO 0${visualStep} DE 03`;
 $("progress-fill").style.width=`${(visualStep/3)*100}%`;
 document.querySelector(".progress-track").setAttribute("aria-valuenow",String(visualStep));
 if(index===3)renderStrategy();
 if(index===4)renderCheckoutSummary();
 steps[index].querySelector("h3")?.focus({preventScroll:true});
}
function error(message){$("checkout-feedback").textContent=message;}
function validateStep(index){
 const d=data();
 if(index===0){
  if(!d.brandName){$("brand-name").focus();return "Informe o nome do negócio.";}
  if(!d.niche){$("business-niche").focus();return "Selecione ou descreva o segmento.";}
  if(d.niche.length<2){$("custom-niche").focus();return "Descreva melhor o segmento.";}

 }
 if(index===1&&!d.goal){return "Selecione o objetivo da campanha.";}
 if(index===4){
  if(!d.email||!/^\S+@\S+\.\S+$/.test(d.email)){$("client-email").focus();return "Informe um e-mail válido.";}
  const digits=d.whatsapp.replace(/\D/g,"");
  if(!/^\d{10,11}$/.test(digits)){$("client-whatsapp").focus();return "Informe um WhatsApp com DDD.";}
  if(!d.instagram){$("client-instagram").focus();return "Informe o Instagram do negócio.";}
  if(!$("accept-terms").checked){$("accept-terms").focus();return "Aceite os termos para continuar.";}
 }
 return "";
}
function strategyItems(){
 const d=data(), blueprint=blueprints[d.goal]||blueprints.vendas;
 return qtyIndexes[d.quantity].map(i=>blueprint[i]).filter(Boolean);
}
function renderStrategy(){
 const d=data();
 $("summary-goal").textContent=goalNames[d.goal]||"—";
 $("summary-style").textContent=d.style;
 $("summary-business").textContent=d.brandName+" · "+d.niche;
 $("strategy-list").replaceChildren(...strategyItems().map((item,i)=>{
  const card=document.createElement("article");card.className="strategy-item";
  const n=document.createElement("span");n.textContent=String(i+1).padStart(2,"0");
  const title=document.createElement("strong");title.textContent=item[0];
  const desc=document.createElement("p");desc.textContent=item[1];
  card.append(n,title,desc);return card;
 }));
}
function renderCheckoutSummary(){
 const d=data(), box=$("checkout-summary");
 const left=document.createElement("span");left.textContent=`${d.brandName} · ${d.quantity} posts prontos`;
 const price=document.createElement("strong");price.textContent=prices[d.quantity];
 box.replaceChildren(left,price);
}
document.querySelectorAll('input[name="business-kind"]').forEach(input=>input.addEventListener("change",()=>{ $("business-niche").value=input.dataset.niche||"Serviços profissionais"; }));
document.querySelectorAll("[data-next]").forEach(btn=>btn.addEventListener("click",()=>{
 const message=validateStep(currentStep);if(message){error(message);return;}
 error("");setStep(currentStep===0?3:4);
}));
document.querySelectorAll("[data-back]").forEach(btn=>btn.addEventListener("click",()=>{error("");setStep(currentStep===4?3:0);}));
$("business-niche").addEventListener("change",()=>{
 const custom=$("business-niche").value==="Outro segmento";
 $("custom-niche-wrap").hidden=!custom;
 $("custom-niche").required=custom;
});
document.querySelectorAll('input[name="quantity"]').forEach(input=>input.addEventListener("change",()=>{if(currentStep===3)renderStrategy();}));
form.addEventListener("change",()=>{if(currentStep===3)renderStrategy();if(currentStep===4)renderCheckoutSummary();});
$("client-whatsapp").addEventListener("input",e=>{
 let v=e.target.value.replace(/\D/g,"").slice(0,11);
 if(v.length>10)v=v.replace(/^(\d{2})(\d{5})(\d{4})$/,"($1) $2-$3");
 else if(v.length>6)v=v.replace(/^(\d{2})(\d{4})(\d{0,4})$/,"($1) $2-$3");
 else if(v.length>2)v=v.replace(/^(\d{2})(\d+)$/,"($1) $2");
 e.target.value=v;
});
function apiError(data,status){
 const detail=data?.detail;
 if(typeof detail==="string")return detail;
 if(Array.isArray(detail))return detail.map(x=>x.msg||"Campo inválido").join(" ");
 return `Não foi possível concluir o pedido (erro ${status}).`;
}
async function api(path,options={}){
 const response=await fetch(API_BASE+path,options);
 let body={};try{body=await response.json();}catch{}
 if(!response.ok)throw new Error(apiError(body,response.status));
 return body;
}
async function checkApi(){
 try{
  const response=await fetch(API_BASE+"/");if(!response.ok)throw Error();
  const status=await response.json();paymentMode=status.payment_mode||"unavailable";
 }catch{paymentMode="unavailable";}
 const submit=$("create-order");
 submit.disabled=paymentMode==="unavailable";
 if(paymentMode==="unavailable")error("O serviço de pedidos ou pagamento está indisponível neste momento. Seu briefing pode ser revisado, mas o pedido não será enviado.");
 else if(paymentMode==="demo")error("Ambiente de demonstração: o Pix será fictício e não deve ser pago.");
 else error("");
}
function showPayment(result){
 order={id:result.order_id,token:result.order_token,transactionId:result.transaction_id};
 sessionStorage.setItem("pengyn_order",JSON.stringify(order));
 $("payment-value").textContent=prices[data().quantity];
 $("pix-code").value=result.pix_code||"";
 $("pix-explanation").textContent=result.demo_payment?"Este é um código Pix fictício de demonstração. Não faça pagamento com ele. Use o botão de simulação para testar a geração.":"Pague pelo aplicativo do seu banco. A campanha será iniciada após a confirmação do Mercado Pago.";
 $("simulate-payment").hidden=!result.demo_payment;
 const ticket=$("payment-ticket");
 if(result.ticket_url&&/^https:\/\//.test(result.ticket_url)){ticket.href=result.ticket_url;ticket.hidden=false;}else ticket.hidden=true;
 $("order-reference").textContent=`Pedido ${result.order_id}. Guarde esta página ou copie o link de acesso após a geração.`;
 $("payment-panel").hidden=false;
 $("payment-panel").scrollIntoView({behavior:"smooth",block:"start"});
 $("create-order").disabled=true;
 $("order-progress-title").textContent="Aguardando pagamento";
 $("order-progress-text").textContent="A confirmação é consultada automaticamente. Você pode sair e voltar usando o link de acesso.";
 if(!result.demo_payment)followOrder();
}
function orderLink(){
 const params=new URLSearchParams({pedido:order.id,acesso:order.token});
 return location.origin+location.pathname+"#"+params.toString();
}
async function submitOrder(event){
 event.preventDefault();
 if(busy)return;
 for(const i of [0,4]){const msg=validateStep(i);if(msg){setStep(i);error(msg);return;}}
 if(paymentMode==="unavailable"){error("O pagamento está indisponível. Tente novamente mais tarde.");return;}
 const d=data(),items=strategyItems();
 const product=d.product||("Produtos e serviços de "+d.niche.toLowerCase());
 const titles=items.map(x=>x[0]+" — "+product);
 busy=true;$("create-order").disabled=true;error("Registrando briefing e preparando o Pix…");
 try{
  const result=await api("/api/v1/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
   config:{niche:d.niche,brand_name:d.brandName,style:d.style,title:d.brandName+" — "+goalNames[d.goal],goal:goalNames[d.goal],titles,product,audience:d.audience,colors:d.colors,notes:d.notes},
   client:{instagram:d.instagram,whatsapp:d.whatsapp,email:d.email},
   purchase:{quantity:String(d.quantity),price:prices[d.quantity]}
  })});
  showPayment(result);error("");
 }catch(e){error(e.message);$("create-order").disabled=paymentMode==="unavailable";}
 finally{busy=false;}
}
form.addEventListener("submit",submitOrder);
$("copy-order-link").addEventListener("click",async()=>{if(!order?.id||!order?.token)return;try{await navigator.clipboard.writeText(orderLink());$("copy-order-link").textContent="Link copiado";}catch{$("pix-feedback").textContent="Não foi possível copiar o link neste navegador.";} });
$("copy-pix").addEventListener("click",async()=>{
 const code=$("pix-code").value;if(!code)return;
 try{await navigator.clipboard.writeText(code);$("pix-feedback").textContent="Código Pix copiado.";}
 catch{$("pix-code").focus();$("pix-code").select();$("pix-feedback").textContent="Selecione e copie o código.";}
});
function setOrderProgress(status){
 const labels={awaiting_payment:"Aguardando pagamento",paid:"Pagamento confirmado",queued:"Pagamento confirmado · campanha na fila",generating:"Criando sua campanha",ready:"Campanha pronta",failed:"Falha na geração",payment_error:"Falha no pagamento"};
 $("order-progress-title").textContent=labels[status]||"Atualizando pedido";
 $("order-progress-text").textContent=status==="ready"?"As imagens e legendas estão disponíveis abaixo.":status==="generating"?"Estamos preparando as imagens e os textos com base no seu briefing.":"Esta página acompanha o status do pedido.";
}
function renderDelivery(images){
 const gallery=$("delivery-gallery");
 gallery.replaceChildren(...images.map(item=>{
  const card=document.createElement("figure");card.className="delivery-card";
  const img=document.createElement("img");img.src=new URL(item.image_url,API_BASE).href;img.alt="Imagem "+(item.position+1)+" da campanha";img.loading="lazy";
  const title=document.createElement("figcaption");title.textContent=(String(item.position+1).padStart(2,"0"))+" · "+item.title;
  const caption=document.createElement("p");caption.textContent=item.caption||"";
  const copy=document.createElement("button");copy.type="button";copy.textContent="Copiar legenda";
  copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(item.caption||"");copy.textContent="Copiada";}catch{caption.focus?.();copy.textContent="Copie a legenda manualmente";}});
  card.append(img,title,caption,copy);return card;
 }));
 $("delivery-panel").hidden=false;
}
let polling=false;
async function followOrder(){
 if(!order?.id||!order?.token||polling)return;
 polling=true;
 try{
  for(let attempt=0;attempt<100;attempt++){
   const result=await api("/api/v1/orders/"+encodeURIComponent(order.id)+"/delivery",{headers:{"X-Order-Token":order.token}});
   setOrderProgress(result.status);
   if(result.status==="ready"){renderDelivery(result.images||[]);return;}
   if(result.status==="failed")throw new Error(result.error||"A geração falhou. Entre em contato com o atendimento.");
   if(result.status==="payment_error")throw new Error("Ocorreu um problema ao criar o pagamento.");
   await new Promise(resolve=>setTimeout(resolve,4000));
  }
  $("order-progress-text").textContent="A campanha continua em processamento. Use Atualizar para consultar novamente.";
 }catch(e){$("order-progress-text").textContent=e.message;}
 finally{polling=false;}
}
$("refresh-order").addEventListener("click",followOrder);
$("simulate-payment").addEventListener("click",async()=>{
 const button=$("simulate-payment");button.disabled=true;
 try{await api("/api/v1/simulate-payment",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({transaction_id:order.transactionId})});setOrderProgress("queued");followOrder();}
 catch(e){$("pix-feedback").textContent=e.message;}
 finally{button.disabled=false;}
});
$("download-campaign").addEventListener("click",async()=>{
 try{
  const response=await fetch(API_BASE+"/api/v1/orders/"+encodeURIComponent(order.id)+"/download",{headers:{"X-Order-Token":order.token}});
  if(!response.ok)throw new Error("Não foi possível baixar a campanha.");
  const url=URL.createObjectURL(await response.blob());const a=document.createElement("a");a.href=url;a.download="pengyn-campanha-"+order.id+".zip";a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
 }catch(e){$("order-progress-text").textContent=e.message;}
});
async function restoreOrder(){
 const fragment=new URLSearchParams(location.hash.slice(1));
 const saved=sessionStorage.getItem("pengyn_order");
 let access=null;try{access=saved?JSON.parse(saved):null;}catch{sessionStorage.removeItem("pengyn_order");}
 if(fragment.get("pedido")&&fragment.get("acesso")){
  access={id:fragment.get("pedido"),token:fragment.get("acesso")};sessionStorage.setItem("pengyn_order",JSON.stringify(access));history.replaceState(null,"",location.pathname+location.search);
 }
 if(!access?.id||!access?.token)return;
 order=access;
 $("payment-panel").hidden=false;
 $("order-reference").textContent="Pedido "+order.id+" · recuperando informações…";
 try{
  const headers={"X-Order-Token":order.token};
  const [orderData,payment]=await Promise.all([
   api("/api/v1/orders/"+encodeURIComponent(order.id),{headers}),
   api("/api/v1/orders/"+encodeURIComponent(order.id)+"/payment",{headers})
  ]);
  order.transactionId=orderData.transaction_id;
  $("payment-value").textContent="R$ "+(orderData.amount_cents/100).toFixed(2).replace(".",",");
  $("pix-code").value=payment.pix_code||"";
  $("pix-explanation").textContent=payment.demo_payment?"Pix de demonstração. Não pague este código.":"Acompanhe a confirmação do pagamento nesta página.";
  $("simulate-payment").hidden=!payment.demo_payment;
  const ticket=$("payment-ticket");if(payment.ticket_url&&/^https:\/\//.test(payment.ticket_url)){ticket.href=payment.ticket_url;ticket.hidden=false;}
  $("order-reference").textContent="Pedido "+order.id+" · link de acesso privado.";
  followOrder();
 }catch(e){$("order-progress-text").textContent=e.message;}
}
checkApi();setStep(0);restoreOrder();
})();