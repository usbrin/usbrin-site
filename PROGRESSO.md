# Projeto Excelência | Relatório de homologação

Em 3 de dezembro de 2026, a Cloudflare confirmou o deployment fe0a298d-1e68-4b13-855a-82314f8fcd97 como versão ativa de usbrin-excelencia-qa. O commit de aplicação é 3a2a72d0ca0a3cfc88a0edd4bcdbcd0447d0ac52 da branch qa/excelencia-integrada-20261203. O manifesto remoto corresponde aos 448 caminhos e hashes do build. A função de compartilhamento está implantada. O projeto oficial usbrin-site permanece em 3a19e79ddbc1ba34d283f8604ac3bad011a5ccf3.

## Avaliação

- [Página inicial](https://usbrin-excelencia-qa.pages.dev/)
- [Galeria dos 50 projetos](https://usbrin-excelencia-qa.pages.dev/portfolio.html)
- [Studio integrado](https://usbrin-excelencia-qa.pages.dev/showroom.html)
- [Configurador legado](https://usbrin-excelencia-qa.pages.dev/studio.html)
- [Versão fixa desta entrega](https://fe0a298d.usbrin-excelencia-qa.pages.dev/)
- [Código da aplicação publicada](https://github.com/usbrin/usbrin-site/tree/3a2a72d0ca0a3cfc88a0edd4bcdbcd0447d0ac52)

O Cloudflare Access protege tanto o domínio de QA quanto seus subdomínios. A abertura do QA exige uma identidade autorizada.

## Dez melhorias

| Prioridade | Implementação observável |
| --- | --- |
| 1. Site institucional | A home usa a marca otimizada e deixa o vídeo de abertura disponível sob demanda. No par Lighthouse recuperado, a pontuação móvel de laboratório passou de 73 para 95 e o LCP de 7,95 s para 2,55 s. São medições locais da mesma rodada. |
| 2. Variedade | O inventário dos 50 projetos identifica 15 tipos, entre eles cardápio, hospedagem, configurador, planejador, roteiro de viagens e apresentação de software. A galeria permite consultar o tipo e leva a referência ao Studio. |
| 3. Identidade dos projetos | 21 demonstrações receberam aberturas redesenhadas em sete composições, com conteúdo setorial próprio. As demais 29 conservaram a composição. Há componentes compartilhados e uma chamada comercial comum nas 21 reformulações. A avaliação estética continua sendo qualitativa. |
| 4. Simplificação | A primeira tela exibe a oferta e as ações principais. O vídeo é opcional. No Studio, opções secundárias de salvamento e investimento ficam agrupadas para consulta. |
| 5. Linguagem | A home abre com “Sites profissionais para o seu negócio.” O Studio usa ações como “Voltar à personalização” e identifica separadamente o investimento único, os opcionais e o acompanhamento mensal. |
| 6. Studio existente | O build transforma o HTML de cada demonstração no modelo correspondente. O editor permite editar textos, personalizar elementos e retornar ao original. Histórico, orçamento e proposta PDF foram exercitados. O configurador anterior continua acessível. |
| 7. Página principal | Cabeçalho escuro, marca à esquerda, acesso branco ao Studio e abertura clara com trabalho em destaque. A folha css/institucional.css define a grade e as adaptações de largura. |
| 8. Reformulações | Aulas Prisma abre com uma oficina de escrita em três aulas. Vértice Digital organiza a entrada em torno do roteiro de uma campanha. Escola Trilhas apresenta uma agenda de portas abertas. O comparativo inclui os 50 projetos. |
| 9. Tipografia | Instrument Sans local nas superfícies institucionais. As demonstrações preservam suas fontes autorais. Foram conferidas 230 referências CSS a WOFF2 e 19 arquivos de fonte legíveis. A verificação do HTML e CSS publicado não encontrou referências a Google Fonts. |
| 10. Rodapé | A home agrupa marca, navegação, acesso ao Studio e contatos. A grade passa a duas colunas em telas pequenas, com marca e contato ocupando uma linha inteira. |

## Testes e limites

- A suíte Node foi repetida e passou em 86 de 86 testes. O script de integridade conferiu 50 demonstrações, 50 modelos e os 50 pares de links na galeria.
- No navegador da Cloudflare, os 50 modelos aceitaram uma alteração de título e restauraram o texto anterior. Os testes carregaram os documentos do build em uma página de teste, com dependências locais incorporadas e requisições externas bloqueadas.
- O teste do Studio conferiu as bases de R$ 345, R$ 595 e R$ 895. Uma seção de R$ 90 levou o institucional a R$ 685. Desfazer e refazer recuperaram os valores esperados. O leitor apresentou oito páginas e gerou um PDF 1.4 de 439.198 bytes com dados de teste.
- No configurador legado, parâmetros de uma configuração anterior restauraram Landing Page, referência Construtora e R$ 345. A âncora modelos continua presente.
- O serviço de compartilhamento de QA respondeu HTTP 200 na criação e na recuperação da mesma chave. O adaptador da nova homologação passou em seis verificações de método, origem e corpo, com transporte simulado. O fluxo de ponta a ponta de abrir um link compartilhado em uma segunda sessão autenticada permanece sem comprovação.
- O histórico recuperado contém capturas antes/depois e medições de largura em cinco tamanhos. Na medição original, seis páginas apresentavam excesso horizontal. Na medição posterior, o showroom apresentava 9 px em 320 px. Na prova atual isolada do showroom, a fonte institucional carregou e o excesso medido foi de 1 px a 320 px. É um detalhe visual residual.
- As provas atuais de navegador usaram o motor da Cloudflare porque o executável Chromium local não estava instalado. A versão protegida foi validada pelo manifesto, código implantado e política de acesso. A navegação integral com a identidade de um usuário autorizado e uma nova medição Safari/WebKit seguem pendentes.
- Os resultados 53/100 e 99/100 mencionados na auditoria inicial pertencem a outras execuções. A pontuação 95 é a do relatório Lighthouse recuperado para a versão integrada.

## Preservação e restauração

A cópia original em ZIP foi criada antes de qualquer alteração e contém a árvore de trabalho, o build recuperado, tests/artifacts, evidence e as capturas avulsas. O histórico local era raso. O ZIP separado do repositório Git bare inclui o limite do histórico e foi restaurado com git clone, recuperando os commits 3a19e79, 043ce90 e 3265333. O primeiro commit remoto com o código recuperado é b80a1a9. Sua árvore 05677a796221dae882f31fbc62527b86ec5c91d2 é idêntica à da cópia local com os ajustes posteriores à interrupção.

As mudanças de finalização estão em scripts/build-static.cjs e qa/share-worker.js. O primeiro inclui a função, as rotas e as diretivas de indexação no build de homologação. O segundo valida a origem do navegador e encaminha o pedido ao serviço do showroom em QA. O repositório mantém os arquivos de origem em sua branch exclusiva.

O deployment anterior bc22c52d contém 139 arquivos, entre eles os pacotes e caminhos do Ciclo 02. Seu manifesto contém zero modelos modelo-*.html e nenhum showroom.html. A versão fe0a298d contém os 50 modelos e o showroom.

Para reproduzir o pacote publicado a partir do diretório site, executar CF_PAGES_PROJECT_NAME=usbrin-excelencia-qa CF_PAGES_BRANCH=qa PUBLIC_SITE_URL=https://usbrin-excelencia-qa.pages.dev node scripts/build-static.cjs. Os arquivos públicos são gerados em dist. Para repetir a suíte de lógica, executar node --test tests/*.test.cjs. No pacote completo, evidence/retomada contém os resultados atuais e evidence/antes e evidence/depois contêm as comparações recuperadas.

## Etapa 02 — projetos autorais e galeria

Base recuperável: a691d040d1215adcfb8aabc01f4281ecc1cc2e16. A etapa abrange as 50 demonstrações, sua galeria e a validação dos modelos gerados. A home, o editor, os preços e os sistemas operacionais estão congelados. Publicação autorizada somente no projeto usbrin-excelencia-qa protegido por Access. Os workflows de push observados usam main ou feature/usbrin-portfolio-*; a produção do domínio usa feature/usbrin-studio-mvp.

As 50 demonstrações e a galeria foram abertas em 1280, 768 e 390 px. Os registros incluem capturas desktop e celular, inventário de imagens, controles, títulos e links. A comparação apontou repetição da abertura de Ofício/Prisma e dos painéis de Vértice, além de compartilhamento de fotografias no interior das páginas. A busca da galeria agora combina palavras, tipo e segmento, aceita acentos e permite limpar filtros quando a combinação não traz resultados. O mapa provisório de entregas foi retirado.

Fotografias revistas por marca e por uso no catálogo dinâmico. Eixo/Maia e PrimeLar/Base Norte têm capas distintas. As trocas incluem galerias internas, imagens de produtos e modais; o inventário de fontes está em docs/ETAPA-02-FOTOGRAFIAS.md. Os 16 arquivos de produto antes carregados por URL externa passam a usar WebP local. A suíte Node passou em 87 de 87 testes.

Quatro aberturas ganharam direção e interação próprias: exercício de escrita no Prisma, bancada de medição no Ofício, roteiro de campanha no Vértice e programação de portas abertas no Trilhas. Casa Smash, Casa Rio e Barbearia Quadro receberam simulações locais de comanda, estadia e horário. Os textos de 21 marcas foram individualizados e nove miniaturas de referência foram atualizadas. As capturas comparativas da home em 1280 e 390 px são idênticas às da base aprovada.

Entrega integrada da etapa 02: 19 projetos preservados, 27 refinados e quatro com abertura reformulada. A galeria mantém 50 URLs em 15 tipos. O relatório individual está em docs/ETAPA-02-PROJETOS.md. Resultado de execução: 87 testes Node; 1.319 verificações no navegador do portfólio; 232 verificações da home e demonstrações de entrada; 38 verificações do configurador legado. Os 50 modelos carregaram pelo showroom e aceitaram edição e restauração de título. A revisão usa exclusivamente o projeto Pages de homologação.

## Revisão profunda da Etapa 02
Base recuperável no GitHub: 777439b6f78fc524dee751a18343b45d9aad9da8. Revisão exclusiva do portfólio e de suas referências em QA. A primeira inspeção automatizada apontou contraste insuficiente em títulos auxiliares, selos, controles e conteúdo interno. Os nove projetos prioritários receberam tratamento na própria página, incluindo catálogos, imagens de detalhe e painéis funcionais. A fonte das fotografias está em docs/REVISAO-FOTOGRAFIAS.md.

Revisão de leitura nas 50 demonstrações e na galeria. A auditoria inicial registrou 2.584 ocorrências acumuladas em três estados. As correções respeitam os fundos de cada marca. A revisão funcional recuperou o vínculo da foto do configurador Nimbo e o enquadramento tipográfico do Atelier Forma.

A segunda inspeção identificou semelhanças adicionais entre Arena Movimento, Harmonia Lab, Aurora Eventos, Aflora Spa, Selva Viva e Pausa. Foram ajustadas as composições e as seções internas dessas seis marcas. As 50 miniaturas são capturas das páginas reais em 1440 × 900, exportadas em 960 × 600. Na auditoria final das 51 páginas, o axe registrou zero violações mensuráveis de contraste nos seis estados avaliados. A seleção, a edição do título e a restauração passaram nos 50 modelos do Studio.

Na inspeção da página completa da PrimeLar, dois imóveis apareciam fora da grade. Corrigida a estrutura do catálogo, substituído o marcador ilustrativo de localização por fotografia e acrescentada regressão de navegador para as três fichas. Validação final de 306 combinações de página e largura em cada motor (Chromium e Firefox 153), 1.320 verificações UX do portfólio e 50 modelos editados e restaurados. Safari e leitores de tela físicos seguem fora da cobertura.


## Etapa 03 — Ciclo 01 (implementação inicial em branch isolada)
Base aprovada b6edd5ef6ef78d591b51cb8b73efc813419ae2b5. Nova entrada gratuita com duas opções e novo ambiente de edição responsivo, apoiado na ponte existente js/studio-modelo.js. A lista dos 50 modelos foi extraída da galeria aprovada, com as miniaturas responsivas já presentes. showroom.html não carrega a lógica de preços; studio.html encaminha à nova entrada, inclusive #modelos e parâmetro demo. A versão comercial antiga está recuperável no commit base; não foi alterada a home, a galeria, as demonstrações, a precificação institucional ou a produção.

O ciclo inclui navegação pelos modelos, edição contextual básica via ponte, ordem de seções existentes, visualização por dispositivo e rascunho local independente. Exportação HTML, páginas novas reais, biblioteca de imagens e fontes completas, edição avançada integral, migração de rascunhos antigos e compartilhamento estão reservados para os próximos ciclos. A tela de finalização informa que a exportação ainda não está disponível. O teste automatizado antigo de preços do Studio não representa o novo produto e precisa ser atualizado. Não houve validação de navegador ou publicação nesta entrega de código.


## Etapa 03 — Ciclo 02 (implementação inicial)
Ciclo 01: build e teste Chromium dos 50 modelos aprovados em https://github.com/usbrin/usbrin-site/actions/runs/47401049377. Nova curadoria local de 12 fontes já existentes e licenciadas, edição de propriedades e links, adição/exclusão de componentes em âncoras compatíveis, upload direto e biblioteca local reutilizável, com limite inicial de 3 MB por rascunho e otimização WebP. A exportação e criação de páginas permanecem pendentes. Testes ampliados incluídos; resultados ainda não confirmados. Nenhuma publicação ou alteração da home, portfólio ou produção.


## Etapa 03 — Ciclo 03 (páginas e estruturas)
Ciclo 02 aprovado no CI https://github.com/usbrin/usbrin-site/actions/runs/47402328617. Implementadas páginas adicionais em branco ou com conteúdo institucional, serviços, contato e blog estático; nomes, endereços únicos, ordem, menu, página inicial, duplicação e exclusão. A página original é protegida. Novas seções editáveis, duplicáveis e reordenáveis na página original ou adicional; navegação real na prévia por links internos, dados persistidos localmente. A estrutura usa uma visão de página por vez no iframe, não diálogos. Limites iniciais de 20 páginas e 30 novas seções por página. Exportação final e edição visual completa de componentes dentro das novas páginas ainda pendentes; blog não é CMS. Testes novos incluídos, não confirmados nesta gravação. Produção, home e galeria preservadas.


## Etapa 03 — Ciclo 04 (exportação estática inicial)
A execução do Ciclo 03 falhou em uma asserção de contagem de seções feita antes da resposta assíncrona do iframe; teste ajustado para aguardar o elemento. A exportação inicial produz index.html com o DOM personalizado, estilos, fontes e imagens locais incorporados, páginas internas por hash e formulário demonstrativo sem envio. Scripts de demonstração são removidos de propósito: interações avançadas não estão exportadas nesta versão e a interface declara isso. Recursos externos podem depender de internet. Exporta cópia JSON; importação segura e pacote ZIP multipágina ainda não implementados. Teste de abertura offline, navegação e capturas adicionado para Linho Interiores; resultados pendentes. Sem publicação ou alterações nos sites aprovados.


## Integração — correção do Ciclo 03
CI 47403864186 compilou, mas o teste de adição de seção voltou a falhar. Evitado recriar o painel enquanto o título perde foco; teste aguarda a persistência e o DOM. Build disponível como artefato mesmo em caso de falha, para diagnóstico local. Prévia desktop ganhou espaço útil. Sem publicação.


## Finalização — navegação e importação
CI anterior falhou no clique em link do menu personalizado (nav interceptava eventos). Estilos do menu isolados; teste mantém clique real. Importação JSON de projeto v1 implementada com lista de campos permitidos, limites, validação de imagens WebP e URLs, confirmação de substituição e teste de ida e volta. Sintaxe verificada, novo CI pendente. Aparência principal e sites aprovados preservados. Sem publicação.


## Ajuste visual aprovado — entrada do Studio
Substituído Linho Interiores por Vereda Planejados no destaque inicial e na vitrine de três projetos (Casa Patta, Vista Hotel, Vereda Planejados). Capturas reais existentes em WebP responsivo, maior resolução de referência, proporção 8:5, altura automática e object-fit contain para evitar cortes. Alteração exclusiva da entrada do Studio; home oficial e demos preservadas. Testes específicos adicionados.


## Consolidação após aprovação visual
CI 47409135646 passou na compilação e nos testes iniciais da entrada, mas falhou no clique de navegação. Menu personalizado passa a usar div com papel navigation, isolado de estilos/scripts globais de nav; links com dimensões e área clicável explícitas. Teste de clique físico agora calcula coordenadas considerando a escala do iframe e verifica elementFromPoint antes de clicar, sem force ou evento sintético. Rótulo da página ativa sincronizado ao retomar projeto. CI novo pendente. Nenhuma alteração de layout da entrada, produção ou portfólio.


## Auditoria de exportação — 50 modelos
CI 47409845655 aprovado: 50 modelos abertos/editados/restaurados, criação/navegação de páginas, recuperação JSON e exportação offline do Linho Interiores confirmadas. Acrescentada auditoria individual dos 50 modelos (edição de título, download, abertura offline, recursos locais, erros de JS, CSP, ausência de scripts externos e formulários sem envio), relatório por modelo mesmo em falhas. Exportações passam a incorporar os avisos originais de licença das fontes. Resultados da nova auditoria ainda pendentes. Não altera a entrada aprovada ou produção.


## Preparação para homologação — segurança e compatibilidade
CI 47410292258 integralmente aprovado (50/50 exportações estáticas). Limite de histórico de 12 milhões de caracteres, com até 30 estados, preservando pelo menos dois; filtro sugestivo dos links legados tipo landing/business/catalogo, sem preços; validação de origem opaca do iframe e tamanho das listas; CSP do editor e bloqueio de conexões/formulários nos modelos gerados; CSP da exportação autoriza apenas o hash do roteador próprio, sem liberar scripts inline arbitrários. Testes novos incluídos. Home oficial e demonstrações fonte não alteradas. Aguardando nova execução; nenhuma publicação.


## Segurança dedicada
CI 47410891134: testes de navegador e exportação dos 50 modelos concluídos com sucesso. Revalidação de rascunhos locais, verificação binária e decodificação de imagens importadas, limites de memória e campos permitidos, exclusão local mediante confirmação, aviso de privacidade, restrição de caminhos no exportador, remoção de ping e destinos de envio de formulários, restauração de marca sem innerHTML. Testes específicos de isolamento, bloqueio de rede, importação adulterada, rascunho local adulterado e exclusão. O armazenamento permanece local e não criptografado, sujeito ao perfil do navegador. Aguardando CI; sem publicação ou alteração da home aprovada.


## Home oficial em homologação — três caminhos
Ajuste solicitado na abertura: Crie seu próprio site (Studio), Crie com a equipe USBRIN (contato), Conheça nossos projetos (seção de projetos). Dois botões em linha quando houver largura e terceiro abaixo; no celular, três botões empilhados. Mantidos hero, fotografia, conteúdo e demais seções. Teste em seis larguras adicionado. Sem alteração em produção.


## Apresentação editorial do novo Studio
Três CTAs da abertura aprovados em seis larguras (CI 47413396525). Nova seção escura, tipografia existente, acento lilás, três etapas e CTAs, captura real do editor Vereda produzida na CI e incluída no pacote, fallback de captura original nos builds locais. FAQ, menu e rodapé atualizados para remover linguagem de orçamento obsoleta. Exportação estática e armazenamento local esclarecidos. Publicação pontual exclusivamente no projeto usbrin-excelencia-qa após aprovação da CI completa; produção preservada.


## Correção de regressão em Cloudflare Access
Relato de prévia sem fotos e edição inoperante, além de atraso de entrada. Hipótese: subrecursos do iframe opaco não recebem autenticação Access. Modelos compilados como documentos autocontidos com fotografias originais, fontes, estilos e scripts locais incorporados; CSP restringe scripts por hash e bloqueia rede, mantendo sandbox. Sem alterar demos fonte. Link de entrada canônico em Pages, prefetch e indicação explícita de carregamento/falha. Teste de 50 modelos bloqueia requisições de subrecursos do iframe e exige decodificação das imagens e cliques físicos. Publicação QA condicionada à aprovação integral. Hipótese e eficácia na Cloudflare dependem de teste autenticado.


CI 47415556425: compilação e captura autêntica de Vereda restauradas; cliques físicos nos primeiros 13 modelos passaram. Falha ao decodificar imagens do próximo modelo (Casa Patta), cuja função pexels constrói caminhos dinamicamente. Incorporadas as chamadas pexels com IDs literais na compilação; diagnóstico agora registra foto, alt e caminho caso outro recurso falhe. Mantido bloqueio de publicação até aprovação integral.


## Abertura direta do Studio
Gravação do usuário confirma flash da página antiga studio.html entre home e showroom. Todos os links da home (menu desktop/móvel, botões, planos e rodapé) e prefetch apontam para showroom; na compilação QA, URL canônica /showroom. Parâmetros dos planos preservados, alias antigo mantido para links externos. Teste navegador exige apenas uma navegação do menu e registra tempo observado localmente; publicação automática exclusiva em QA após validação. Sem alterações no editor ou modelos.


## Ajustes finais da abertura
CI 47417234780 aprovada, incluindo navegação direta do menu. Aplicada sombra editorial neutra somente à fotografia original de Linho Interiores. Reduzida em 10% a largura combinada dos dois primeiros CTAs em telas acima de 520px, com proporção ligeiramente maior para o texto da equipe. Terceiro CTA e largura uniforme no celular preservados. Testes verificam sombra, largura, ausência de recorte e navegação. Publicação condicionada à CI, apenas QA.


## Refinamentos finais de credibilidade e conversão
Faixa institucional de quatro diferenciais reais, seção editorial com dois caminhos distintos (Studio gratuito para criação e exportação estática; desenvolvimento profissional contratado), CTAs pagos direcionados ao contato com tipo de projeto pré-selecionado e alternativa gratuita secundária, preços e escopos preservados. Hero com tipografia e espaçamentos compactados, mantendo Linho e sua sombra. Testes nas oito larguras, três resoluções de primeira dobra e seleção dos planos sem envio automático. Publicação exclusiva em homologação condicionada a CI. Sem mudanças no Studio, modelos ou produção.


## Simplificação comercial aprovada
Removida a faixa de quatro diferenciais. Seção de dois caminhos movida integralmente para a antiga posição dos planos, depois de Como trabalhamos; eliminados três cards e preços antigos da home. Serviços de lançamento (R$ 149, R$ 99 e R$ 248) e Care (R$ 250/mês) preservados sem alteração. Menu e rodapé: Contratação; âncora anterior #planos-usbrin preservada. FAQ e disclaimer atualizados para orçamento personalizado. Testes conferem ordem, ausência de cards antigos, links, preços dos serviços restantes e responsividade. Publicação apenas QA após aprovação; produção, editor e 50 modelos intocados.


## Correção de alinhamento da abertura
Corrigido padding superior para compensar o cabeçalho fixo de 79px, com margem adicional adaptativa; em telas baixas, respiro de 26px. Grade de dois CTAs superiores com larguras iguais e terceiro ocupando a soma das duas colunas, sem desalinhamento à direita. Celular estreito mantém empilhamento uniforme. Mantidos conteúdo, imagem com sombra, tipografia e seção Contratação exatamente como aprovados. Testes conferem coordenadas e ausência de recorte, além das verificações anteriores. Apenas QA.


## Primeira tela em altura integral
Abertura com min-height 100vh/100dvh e centralização vertical no espaço útil abaixo do cabeçalho fixo; altura mínima, não fixa, permitindo expansão natural em telas baixas/estreitas sem cortar conteúdo. Preservados alinhamento dos três botões, imagem, sombra e todo o conteúdo. Testes de preenchimento da viewport, ausência da próxima seção na primeira tela, limites do conteúdo e responsividade em oito resoluções desktop e quatro móveis. Publicação apenas QA condicionada aos testes.
