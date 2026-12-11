# Fase 1 — Auditoria, escopo e especificação

**Projeto:** Digital Divide Observatory  
**Data:** 16/10/2026  
**Estado:** entregue para revisão; aprovação da fase pendente

## 1. Auditoria do material recebido

- A pasta contém apenas `imagem referencia.png` (1672 × 941 px; 1.752.173 bytes). Não há repositório Git, código, dependências, configuração, banco, testes ou integração a preservar.
- O mockup é uma referência visual desktop, não evidência de dados ou funcionalidades existentes. Os números, o ranking, os relatórios, o mapa e o *Digital Opportunity Index* nele exibidos são ilustrativos até validação individual.
- Não há arquivos existentes para modificar ou remover. A implantação começa de uma base nova após aprovação desta fase.

## 2. Leitura técnica da referência

O canvas usa cabeçalho horizontal de cerca de 80 px, menu lateral de cerca de 175 px, hero assimétrico dividido entre texto e mapa, faixa de indicadores e uma grade inferior de ranking, comparador e relatórios. A interface usa azul cobalto, ciano, laranja e amarelo sobre branco, linhas finas, cantos retos e títulos pesados. O mapa é o elemento dominante do primeiro quadro. Há controles visíveis de zoom, abas de indicador, pesquisa, navegação, chips de países e links de exploração.

Na Fase 2, medir tokens e componentes diretamente da imagem e projetar estados de foco, carregamento, erro e ausência de dados. A tipografia exata e os valores de cor ainda não são conhecidos. O mapa do mockup não deverá ser reutilizado como dado geográfico nem seus preenchimentos como classificação factual.

## 3. Escopo de produto e páginas

| Rota | Conteúdo mínimo | Prioridade |
|---|---|---|
| `/` | panorama global, mapa, indicadores com fontes, ranking e acesso às análises | P0 |
| `/methodology` | definições, fontes, licenças, unidades, cobertura, cálculos e limitações | P0 |
| `/countries` | catálogo, pesquisa e cobertura por indicador | P1 |
| `/countries/[code]` | perfil, séries históricas e dados ausentes | P1 |
| `/regions` | catálogo e visão regional | P1 |
| `/regions/[slug]` | perfil regional e séries | P1 |
| `/compare` | até quatro países, anos e indicadores equivalentes | P1 |
| `/data` | filtros, tabela, gráficos e CSV com metadados | P1 |
| `/reports` | catálogo editorial | P2 |
| `/reports/[slug]` | análise verificável com referências | P2 |
| `/about` | missão e responsabilidade editorial | P2 |

Rotas são o inventário proposto para implementação, sujeito apenas a revisão por descoberta de dados ou usabilidade. A navegação do mockup contém seis entradas; páginas de país e região serão alcançadas por pesquisa, mapa, tabela e links contextuais. Internacionalização de conteúdo essencial em português e inglês permanece na Fase 9. Autenticação e painel administrativo estão fora do escopo inicial.

## 4. Matriz de funcionalidades

| Funcionalidade | Entrada | Saída verificável | Dependência | Fase |
|---|---|---|---|---|
| Mapa coroplético | indicador, ano, região, seleção | cores, legenda, detalhes e equivalente tabular para o mesmo recorte | geometrias e observações reconciliadas | 6 |
| Indicadores de destaque | recorte e ano | valor, unidade, período, origem e cobertura | regras analíticas | 5–6 |
| Perfis | país ou região | séries, comparações e ausências explícitas | identidade geográfica | 7 |
| Comparador | até quatro países, indicadores e período | valores e séries coerentes | API analítica | 8 |
| Explorador | filtros, pesquisa e ordenação | tabela, gráficos e CSV equivalentes | API paginada | 8 |
| Relatórios | tema editorial | texto com afirmações rastreáveis | dados homologados | 9 |
| Sincronização | execução manual ou agenda | versão válida, log e falhas observáveis | ETL e banco | 4, 9 |

Todos os controles mostrados ao usuário devem produzir efeito real, informar indisponibilidade ou ser omitidos até existir suporte. Não exibir números do mockup em produção.

## 5. Inventário técnico e decisões

| ID | Decisão proposta | Justificativa / condição |
|---|---|---|
| D1 | Next.js + TypeScript, CSS Modules e tokens CSS | atende rotas públicas, composição própria e manutenção tipada; confirmar versões na Fase 3 |
| D2 | PostgreSQL para observações, metadados e execuções; migrações versionadas | consultas relacionais e rastreabilidade |
| D3 | Python para ETL; Route Handlers para leitura pública | evita serviço adicional no escopo inicial |
| D4 | Banco Mundial WDI como primeiro fluxo automatizado | API v2 documentada e consulta de metadados acessível |
| D5 | Natural Earth como candidato para geometrias | licença de domínio público; confirmar escala, fronteiras e junção de códigos |
| D6 | ECharts para séries e tabelas HTML para alternativa acessível | gráficos interativos sem depender deles para acessar valores |
| D7 | Escolher MapLibre ou alternativa geográfica após prova de conceito na Fase 2/3 | custo, acessibilidade, volume e estilo ainda não testados |
| D8 | GitHub Actions para CI e sincronização; Vercel para web | proposta sujeita à avaliação de limites, custo e credenciais |

Não há componentes reaproveitáveis. Logotipo e demais artes precisam ser criados ou obtidos com direitos adequados; a imagem enviada é referência, sem licença informada para republicação integral.

## 6. Indicadores e fontes candidatos

| Indicador | Código WDI candidato | Unidade | Situação |
|---|---|---|---|
| Pessoas que usam a internet | `IT.NET.USER.ZS` | % da população | metadados confirmados na API v2; origem indicada como UIT |
| População | `SP.POP.TOTL` | pessoas | metadados confirmados; origem e estimativas detalhadas na ficha |
| Assinaturas de banda larga fixa | `IT.NET.BBND.P2` | por 100 pessoas | confirmar disponibilidade, cobertura e definição antes de uso |
| Assinaturas de celular | `IT.CEL.SETS.P2` | por 100 pessoas | confirmar disponibilidade, cobertura e definição antes de uso |
| Renda / grupo econômico | metadados de país e indicador econômico a selecionar | variável | selecionar indicador comparável e período na Fase 4 |
| Habilidades digitais, gênero e preço | fonte UIT específica a homologar | variável | não incluídos no primeiro fluxo |

**Atenção à proveniência:** mesmo quando distribuído pela API do Banco Mundial, `IT.NET.USER.ZS` declara a UIT como organização de origem. Registrar a cadeia de fonte e conferir metadados e eventuais condições de terceiros por indicador. A página de termos do Banco Mundial informa CC BY 4.0 como regra geral dos datasets, com exceções para indicadores de terceiros. O DataHub da UIT informa CC BY-NC-SA 3.0 IGO para seus dados e condições próprias para conteúdo de terceiros. Não assumir que os dois canais conferem direitos idênticos.

O endpoint de países da API do Banco Mundial também inclui agregados; usar metadados geográficos e tabela de correspondência para não classificá-los como países. Alguns identificadores retornados são códigos próprios do Banco Mundial quando não há ISO. Séries devem manter ano de observação distinto da data de sincronização. Agregados regionais devem usar a série publicada pela fonte ou uma fórmula e cobertura documentadas, jamais média simples implícita de percentuais nacionais.

## 7. Regras de negócio e dados

1. Cada observação: entidade, indicador, ano, valor anulável, unidade, fonte primária, canal de acesso, tipo (observado/estimado/calculado), revisão e data de ingestão.
2. Chave lógica de observação por fonte, entidade, indicador e ano; revisões devem preservar histórico ou trilha de alteração. Reexecução idempotente.
3. Ausência de dado tem estado explícito; não interpolar ou substituir por zero sem apresentação e metodologia próprias.
4. Comparação só entre valores da mesma definição e unidade. Diferenciar variação relativa (%) de diferença em pontos percentuais.
5. Todo CSV exportado inclui cabeçalho ou arquivo complementar com fonte, unidade, data de extração, ano e filtros.
6. Versão publicada muda apenas após carga e validação completas. Em falha, preservar a última versão válida.
7. *Digital Opportunity Index* fica fora do primeiro conjunto de métricas. Exige proposta metodológica, pesos, normalização, cobertura e revisão antes de possível inclusão como índice experimental.

## 8. Riscos, restrições e perguntas em aberto

| ID | Risco / restrição | Impacto | Tratamento |
|---|---|---|---|
| R1 | Mockup apresenta fatos não verificados | alto | nenhum número ilustrativo publicado; substituição por dados com proveniência |
| R2 | Cobertura anual desigual entre indicadores | alto | auditoria de cobertura, ano explícito e estados de ausência |
| R3 | Licenças e origem de dados de terceiros | alto | revisão por dataset/indicador antes de ingestão e redistribuição |
| R4 | Países, territórios e agregados não casam perfeitamente com geometrias | alto | tabela de concordância versionada e exceções documentadas |
| R5 | Índice composto pode criar falsa precisão | alto | omissão até homologação metodológica |
| R6 | Custos e limites de hospedagem, banco e mapas desconhecidos | médio | prova de conceito e estimativa antes de provisionar produção |
| R7 | Referência cobre apenas desktop | médio | protótipos responsivos e teste de teclado na Fase 2 |
| R8 | Atualização pode alterar séries históricas da fonte | médio | snapshots, detecção de revisão e publicação atômica |

Decisões ainda necessárias: responsável editorial e institucional; idioma primário; nome/logotipo final e direitos sobre a imagem; provedor e orçamento de banco/hospedagem; granularidade geográfica de territórios contestados; frequência de atualização. Nenhuma delas impede a entrega da especificação, mas deve ser resolvida antes da fase que depender dela.

## 9. Backlog priorizado

| Ordem | Item | Aceite objetivo |
|---|---|---|
| 1 | Tokens, layout e protótipos responsivos | quatro larguras previstas e estados interativos documentados |
| 2 | Fundação, migrações e CI | instalação limpa, migração repetível, build e testes |
| 3 | Homologar indicadores WDI e licenças | fichas de definição, cobertura e termos por indicador |
| 4 | ETL idempotente e relatório exploratório | reexecução sem duplicações, amostras comparadas à fonte |
| 5 | Consultas/API e metodologia | contratos com unidades, ano, origem e cálculos testados |
| 6 | Home com dados reais e mapa acessível | composição visual, controles e tabela equivalente validados |
| 7 | Catálogos e perfis | todas as entidades elegíveis acessíveis e ausências claras |
| 8 | Comparador e explorador | gráfico/tabela/CSV concordantes para o mesmo filtro |
| 9 | Relatórios, traduções e sincronização agendada | conteúdo revisado e falha sem perda da última versão |
| 10 | Auditoria e produção | regressão, acessibilidade, desempenho e deploy validados |

## 10. Verificações feitas nesta fase

- Inventário recursivo da pasta e teste Git: somente a imagem; `git status` confirma que não é um repositório.
- Abertura visual e leitura técnica da imagem; dimensão verificada em 1672 × 941 px.
- Consulta direta ao endpoint de metadados `IT.NET.USER.ZS` da API v2: retorno JSON válido com nome, fonte WDI e organização de origem UIT.
- Revisão de documentação oficial da API, termos do Banco Mundial, DataHub da UIT e licença do Natural Earth (links abaixo).
- Não houve aplicação executável, testes automatizados ou evidência de funcionamento de produto nesta fase.

## 11. Divergências, pendências e aprovação

O plano inicial supunha possível projeto existente; a auditoria confirmou início sem código. O escopo proposto permanece com 11 rotas. A integração direta de dados UIT e o índice composto ficam condicionados à revisão de metodologia e direitos. A seleção de biblioteca de mapa e infraestrutura de produção permanece hipótese técnica, não decisão irrevogável.

**Arquivos criados:** este relatório. **Arquivos alterados/removidos:** nenhum. **Funcionalidades implementadas:** nenhuma, conforme objetivo da Fase 1. **Situação:** pronto para revisão e aprovação expressa; Fase 2 não iniciada.

## Referências verificadas

- [Banco Mundial — estrutura da API v2](https://datahelpdesk.worldbank.org/knowledgebase/articles/898581-api-basic-call-structures)
- [Banco Mundial — consultas de países e códigos](https://datahelpdesk.worldbank.org/knowledgebase/articles/898590-country-api-queries)
- [Banco Mundial — agregados na API](https://datahelpdesk.worldbank.org/knowledgebase/articles/898614-aggregate-api-queries)
- [Banco Mundial — metadados](https://datahelpdesk.worldbank.org/knowledgebase/articles/1886695-metadata-api-queries)
- [Banco Mundial — termos resumidos de dados](https://data.worldbank.org/summary-terms-of-use)
- [UIT — DataHub, origem e licença](https://datahub.itu.int/about/)
- [Natural Earth — termos de uso](https://www.naturalearthdata.com/about/terms-of-use/)
- [Metadados WDI — pessoas que usam a internet](https://api.worldbank.org/v2/indicator/IT.NET.USER.ZS?format=json)
