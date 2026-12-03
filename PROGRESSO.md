# USBRIN — Projeto Excelência

## Ponto de recuperação de 3 de dezembro de 2026

Esta branch de recuperação parte da base publicada 3a19e79ddbc1ba34d283f8604ac3bad011a5ccf3. O código integrado ainda precisa ser importado da árvore de trabalho recuperada. Um ZIP desta branch ainda não representa a entrega.

| Origem | Evidência |
| --- | --- |
| Git local | Branch qa/excelencia-integrada, commit 043ce90, mensagem “Preserva evolução integrada e editor dos 50 projetos em QA”. A consulta desse SHA ao GitHub retornou 422. |
| Árvore local | /workspace/scratch/3f85c70c1659/site. Havia ajustes após o commit em showroom.html, demo-construtora.html, css/institucional.css e assets/fonts/projetos, além do build e das capturas de testes. Preservar a árvore de trabalho antes de qualquer checkout. |
| Cloudflare QA | Projeto usbrin-excelencia-qa, domínio exclusivo pages.dev, publicação ad hoc, branch interna qa. Deployment bc22c52d-1563-4557-819b-56b658651b13, 2 de dezembro às 18h54 em Manaus. A mensagem registra inclusão das evidências do Ciclo 02. Sem hash de commit no deployment. A correspondência com o diretório local está pendente. |
| Produção | Projeto usbrin-site, domínio usbrin.com.br, branch feature/usbrin-studio-mvp. A branch deste relatório é distinta. Os workflows de validação consultados limitam os pushes a main ou feature/usbrin-portfolio-*. |
| Evidências | Diretório irmão evidence com capturas antes/depois, projetos.json, studio-modelos.json, navegadores.json e dois relatórios Lighthouse. tests/artifacts contém imagens de desktop e celular. |
| Testes anteriores | validation.json registra 225 verificações, lista de erros vazia e quatro falhas de rede relativas a fontes Google. Abrange cinco páginas e cinco larguras. Não usar essa contagem como aprovação das 50 demonstrações. |

## Estado das dez prioridades

1. Site e domínio — evolução institucional presente no trabalho local. Falta validar o conjunto na URL isolada.
2. Variedade de tipos de site — inventário de 50 demos recuperado. Conferir o relatório por segmento.
3. Identidade própria — capturas dos 50 projetos disponíveis. Falta consolidar a avaliação visual.
4. Simplificação — avaliar os fluxos modificados frente ao material de antes/depois.
5. Linguagem simples — confirmar conteúdo final na versão integrada.
6. Studio — commit identificado com editor dos 50 projetos e showroom.html. Falta conferir compatibilidade dos links, orçamento, histórico e PDF nesta versão.
7. Home — capturas e CSS institucional recuperados. Falta confrontar a versão publicada e os arquivos.
8. Projetos problemáticos — cruzar projetos.json e imagens com o diagnóstico original. Não repetir a auditoria de base.
9. Tipografia — últimos ajustes locais incluem fontes WOFF2. Confirmar carregamento, família institucional e uso de recursos locais.
10. Rodapé — verificar navegação e composição em celular e desktop, incluindo integrações preservadas.

## Continuidade

A última atividade local identificável foi a correção de referências de fontes e ajustes no showroom, na demonstração de construção e no CSS institucional. A ordem entre essas edições não foi comprovada. O acesso ao executor ficou indisponível após o inventário. O prompt mestre foi identificado em Texto colado(7).txt.

Próxima atividade: recuperar a árvore inteira, incluindo mudanças não commitadas, comparar o build com o deployment de QA e preservar código e evidências em ZIP verificável. Reexecutar testes de preços, catálogo, links anteriores e editor. Atualizar este arquivo com resultados, arquivos modificados e identificadores de recuperação. Não usar a base desta branch para substituir o QA antes de reconciliar as versões.
