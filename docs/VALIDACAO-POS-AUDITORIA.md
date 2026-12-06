# Validação pós-auditoria

## Build e evidências

A branch `qa/correcoes-pos-auditoria-20261205` parte de `2becb02cfbf1165515e86ed86239227b493baab5`. O workflow dessa branch usa o Node.js 22.22.0, o lockfile do npm e o Chromium associado à versão instalada do Playwright. O arquivo de captura da home veio do artefato `home-cta-evidencias` da execução [47531821156](https://github.com/usbrin/usbrin-site/actions/runs/47531821156). O SHA-256 do WebP é `60835809b26b61edae081adfb24fec615f38f79bd49a8e7361ca2c1f80144273`.

Para reproduzir o build de QA e as verificações da home, use a configuração abaixo.

```sh
CF_PAGES_PROJECT_NAME=usbrin-excelencia-qa \
CF_PAGES_BRANCH=qa \
PUBLIC_SITE_URL=https://usbrin-excelencia-qa.pages.dev npm run build
node tests/home-cta.cjs
```

O ambiente de produção usa o projeto `usbrin-site`, a branch `feature/usbrin-studio-mvp` e `https://usbrin.com.br`. O teste de equivalência compara SHA-256 dos arquivos e aceita somente as diferenças previstas de URLs institucionais, indexação e arquivos do Worker de QA. Também recompila a variante pública e compara todos os hashes.

O artefato `usbrin-candidato-qa` contém `usbrin-qa.tar.gz`, `COMMIT.txt` e `SHA256SUMS`. Confira o checksum antes de extrair o pacote. As evidências do navegador estão em `usbrin-regressao`, incluindo a matriz das demonstrações, o resultado das exportações e os checks de identidade fotográfica. O preview usa o alias `correcoes-pos-auditoria-20261205` no projeto isolado `usbrin-excelencia-qa`. O deployment canônico de QA continua sendo o da branch `qa`.

Em ambientes que bloqueiam `file://` por política, execute as suítes offline com `USBRIN_TEST_OFFLINE_HTTP=1`. Só o documento inicial é entregue pelo teste. O contexto continua offline para recursos subordinados. O workflow usa a abertura direta pelo protocolo de arquivo.

## Pontos para revisão jurídica

A política pública descreve os fluxos técnicos observados. Antes da publicação oficial, a revisão jurídica deve confirmar a identificação do controlador e o canal de atendimento a titulares, bases legais, prazos de retenção de mensagens e registros, responsabilidades dos provedores, transferências internacionais e requisitos de transparência para a medição de visitantes. Esses dados operacionais precisam ser confirmados pela USBRIN.

## Cabeçalhos e configuração

A CSP atual do editor, das prévias e do HTML exportado continua aplicada. Uma etapa posterior pode avaliar `frame-ancestors 'none'` para as páginas superiores do site. O modelo incorporado precisa continuar acessível ao iframe do Studio. A admissão de HSTS deve levar em conta redirecionamento HTTPS, subdomínios e efeito sobre rollback. Qualquer alteração desses cabeçalhos precisa de validação isolada das rotas, navegação, previews e exportações antes de ser aprovada para produção.

O Worker de QA lê até 1 KiB por bytes recebidos, inclusive em UTF-8, e cancela a leitura ao ultrapassar o limite. O encaminhamento foi testado com um serviço simulado. A publicação do preview não exerce a criação de chaves no serviço real.


## Fechamento de ressalvas (candidato, não produção)

Adicionada validação obrigatória de Chromium, Firefox e WebKit em jobs independentes; a suíte completa anterior permanece como gate de regressão. O teste complementar cobre home, menu móvel, galeria dos 50, prévias, catálogos corrigidos, salvamento, JSON e exportação offline. WebKit em Linux é evidência de engine, não certificação do Safari em hardware Apple. O teste verifica os cabeçalhos a partir do pacote em servidor de teste e o bloqueio de incorporação, mantendo o iframe legítimo dos modelos. A proteção `frame-ancestors 'none'` e `X-Frame-Options: DENY` é limitada às duas rotas superiores do editor. HSTS começa com max-age de 300 segundos, sem includeSubDomains/preload. A entrega efetiva dos headers sobre HTTPS necessita verificação autenticada no preview; nenhum ajuste de zona, DNS ou produção foi realizado. Revisão jurídica, dispositivos físicos, leitor de tela e encaminhamento do Worker com serviço real permanecem verificações externas; não criar chaves reais nem desativar Access para simular aprovação.

### Limitação específica de navegação local nos engines de CI
Na execução 47674232086, Chromium aprovou a suíte. WebKit chegou à etapa final de exportação, mas `page.goto(file://...)` em contexto offline retornou erro interno; Firefox ficou bloqueado nessa etapa e excedeu o limite do job. O teste complementar passa a usar para esses dois engines somente os bytes do HTML inicial por interceptação, bloqueando todas as demais requisições e exigindo decodificação das imagens incorporadas. Chromium conserva a validação direta por file://; a suíte integral de 50 exportações também. Não equivale a provar abertura local nativa em Firefox ou Safari. Nenhuma alteração no aplicativo nem afrouxamento da CSP/Access.

### Reteste de enquadramento (execução 47676841824)
Chromium e WebKit concluíram com sucesso. O artefato de Firefox 15999502622 registra oito verificações aprovadas, incluindo exportação sem rede, cinco imagens incorporadas, importação JSON e cabeçalhos do editor. O job excedeu o tempo na etapa seguinte, de tentativa de enquadramento. O novo teste observa o iframe pelo documento pai, com controle positivo, entrega efetiva da resposta protegida e evidência de bloqueio; não entra em frames bloqueados e não transforma erros de automação em aprovação. Limite de tempo explícito. Nenhuma alteração de código funcional ou infraestrutura.
