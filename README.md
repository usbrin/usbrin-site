# USBRIN — Site oficial

Site em HTML, CSS e JavaScript estáticos, publicado no Cloudflare Pages. O repositório inclui a página comercial, 50 projetos autorais demonstrativos e o USBRIN Studio.

## Build e execução local

Use Node.js 22.22.0 para reproduzir a validação da branch de correções. O build usa apenas módulos nativos do Node.js. As dependências no lockfile são para testes.

```sh
npm ci
npm run build
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

Abra a home em `http://127.0.0.1:8765/` e o Studio em `/showroom.html`. O editor precisa dos arquivos `modelo-*.html` e das folhas de estilo geradas em `dist`.

## Estrutura

- `index.html`, `portfolio.html`, `privacidade.html` e `parceiros.html` contêm as páginas institucionais.
- `demo-*.html` são os 50 projetos conceituais. O portfólio informa que são demonstrações.
- `showroom.html` e `js/studio-ciclo01.js` implementam o editor. `studio.html` encaminha links existentes preservando os parâmetros suportados.
- `scripts/build-static.cjs` monta `dist` a partir de uma lista de páginas e incorpora as prévias com isolamento no iframe. A captura em `assets/studio-interface-v2.webp` é o arquivo homologado no GitHub Actions e o build o copia sem recompressão.
- `js/studio-exportar.js` gera um HTML estático, com navegação entre as páginas criadas. O Studio também baixa e importa a cópia editável em JSON.

## Contato e dados

O formulário comercial gera uma prévia local. A pessoa pode revisar o texto e abrir o WhatsApp por ação explícita. O Studio guarda no navegador um rascunho com o conteúdo personalizado e oferece descarte explícito, importação e exportação. O fluxo é descrito em `privacidade.html`.

## Validação e publicação

```sh
npm test
npx playwright install chromium
npm run build
node tests/correcoes-browser.cjs
node tests/studio-ciclo01-browser.cjs
node tests/studio-security.cjs
node tests/studio-export-audit.cjs
node tests/portfolio-browser.cjs
```

O script `tests/home-cta.cjs` integra a validação com as variáveis de QA descritas em [Validação pós-auditoria](docs/VALIDACAO-POS-AUDITORIA.md). A branch de correções tem workflow próprio que empacota o build depois dos testes e usa um alias separado no projeto de QA. Os procedimentos anteriores de publicação ficam no histórico. Para recuperar a versão pública, consulte os deployments anteriores do projeto Pages e o SHA associado. O snapshot anterior ao trabalho de 29 de outubro também permanece na branch `backup/pre-optimization-2026-10-29`, no commit `63e47c868b6cd3b92fc8f25ecf9be61d4b57b550`.
