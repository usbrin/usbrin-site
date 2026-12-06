'use strict';

const form = document.querySelector('[data-prova]');
const result = form.querySelector('output');
const format = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });
const itinerary = new Set();
const order = new Map();
const objectives = {
  'Apresentar a marca': ['Apresente o produto e para quem ele foi pensado.', 'Conheça a coleção'],
  'Receber contatos': ['Mostre a necessidade do visitante e uma solução concreta.', 'Solicite uma conversa'],
  'Divulgar um evento': ['Comece pela data e apresente as atividades do encontro.', 'Veja a programação']
};
const channels = {
  'Site': 'Página de campanha',
  'Rede social': 'Sequência de três publicações',
  'E-mail': 'Assunto, mensagem e link de ação'
};
const workshops = {
  'aulas-prisma'(values) {
    const text = values.get('frase').trim();
    const length = [...text].length;
    if (!length) return 'Escreva uma chamada para revisar.';
    if (length > 45) return length + ' caracteres. Corte ' + (length - 45) + ' para caber na chamada.';
    return '“' + text + '” · ' + length + '/45 caracteres. Leia em voz alta: o leitor sabe o que vai encontrar?';
  },
  'oficio-tecnico'(values) {
    const area = Number(values.get('largura')) * Number(values.get('comprimento'));
    return 'Área de uma face: ' + format.format(area) + ' cm² (' + format.format(area / 10000) + ' m²).';
  },
  'vertice-digital'(values) {
    const [opening, action] = objectives[values.get('objetivo')];
    return channels[values.get('canal')] + '. ' + opening + ' Chamada final: “' + action + '”.';
  },
  'escola-trilhas'(values) {
    itinerary.add(values.get('atividade'));
    return 'Minha visita: ' + [...itinerary].join(' / ') + '. Nenhuma inscrição enviada.';
  },
  'casa-smash'(values) {
    const item = values.get('sanduiche');
    order.set(item, (order.get(item) || 0) + Number(values.get('quantidade')));
    return [...order].map(([name, count]) => count + ' × ' + name).join(' · ') + '. Pedido simulado.';
  },
  'casa-rio'(values) {
    const nights = (Date.parse(values.get('saida')) - Date.parse(values.get('chegada'))) / 86400000;
    return nights > 0 ? nights + (nights === 1 ? ' noite' : ' noites') + ' no roteiro. Nenhuma reserva efetuada.' : 'Escolha uma saída posterior à chegada.';
  },
  'barbearia-quadro'(values) {
    return values.get('horario') + '. Horário escolhido para simulação, sem reserva na agenda.';
  }
};
form.addEventListener('submit', event => {
  event.preventDefault();
  result.value = workshops[form.dataset.prova](new FormData(form));
});
form.addEventListener('reset', () => {
  itinerary.clear();
  order.clear();
  result.value = '';
});
