const campaignExamples = {
  product: {
    kicker: "CAMPANHA 01 / PRODUTO",
    title: "Faça seu produto ser o centro das atenções.",
    description: "Uma sequência visual para apresentar o produto, valorizar seus detalhes e convidar o público a conhecer.",
    count: "6 peças de conteúdo",
    cards: [
      ["01 / DESTAQUE","O produto<br>em primeiro plano","feature"],
      ["02 / DETALHE","O que faz<br>ser especial","detail"],
      ["03 / CONTEXTO","Um motivo<br>para escolher","context"],
      ["04 / CONVITE","Peça pelo<br>WhatsApp","action"]
    ]
  },
  offer: {
    kicker: "CAMPANHA 02 / OFERTA",
    title: "Apresente sua oferta com clareza.",
    description: "Uma campanha para destacar a condição comercial, explicar o que está incluído e facilitar o próximo passo do cliente.",
    count: "6 peças de conteúdo",
    cards: [
      ["01 / CHAMADA","Uma oferta<br>em destaque","feature"],
      ["02 / COMPOSIÇÃO","O que vem<br>no pedido","detail"],
      ["03 / VALOR","Condição clara,<br>sem ruído","context"],
      ["04 / PEDIDO","Saiba como<br>aproveitar","action"]
    ]
  },
  launch: {
    kicker: "CAMPANHA 03 / NOVIDADE",
    title: "Crie curiosidade antes de apresentar.",
    description: "Uma sequência para introduzir uma novidade, revelar detalhes e convidar o público a experimentar.",
    count: "6 peças de conteúdo",
    cards: [
      ["01 / EXPECTATIVA","Tem novidade<br>chegando","feature"],
      ["02 / REVELAÇÃO","Conheça o<br>lançamento","detail"],
      ["03 / DETALHES","O que torna<br>único","context"],
      ["04 / CONVITE","Experimente<br>hoje","action"]
    ]
  }
};
const tabs = [...document.querySelectorAll("[data-campaign]")];
const sequence = document.getElementById("campaign-sequence");
const ctaLinks = [...document.querySelectorAll("[data-campaign-cta]")];
let activeCampaign = "product";
function renderCampaign(key) {
  const campaign = campaignExamples[key];
  if (!campaign) return;
  activeCampaign = key;
  document.getElementById("campaign-kicker").textContent = campaign.kicker;
  document.getElementById("campaign-title").textContent = campaign.title;
  document.getElementById("campaign-description").textContent = campaign.description;
  document.getElementById("campaign-count").textContent = campaign.count;
  sequence.replaceChildren(...campaign.cards.map(([label, title, style]) => {
    const card = document.createElement("article");
    card.className = "sequence-card sequence-" + style;
    const eyebrow = document.createElement("span");
    eyebrow.textContent = label;
    const heading = document.createElement("b");
    heading.innerHTML = title;
    card.append(eyebrow, heading);
    return card;
  }));
  tabs.forEach(tab => {
    const active = tab.dataset.campaign === key;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-pressed", String(active));
  });
  const subject = encodeURIComponent("Quero conhecer o piloto Pengyn — " + campaign.kicker.replaceAll("/", " "));
  const body = encodeURIComponent("Olá! Tenho interesse em conhecer o piloto do Pengyn Studio.\n\nQuero divulgar: " + campaign.title + "\n\nNome do negócio:\nInstagram:\nCidade:\nProduto ou oferta que gostaria de divulgar:\n");
  ctaLinks.forEach(link => { link.href = "mailto:register.alexandre@gmail.com?subject=" + subject + "&body=" + body; });
}
tabs.forEach(tab => tab.addEventListener("click", () => renderCampaign(tab.dataset.campaign)));
renderCampaign(activeCampaign);
