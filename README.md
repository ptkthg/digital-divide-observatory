![Digital Divide Observatory](docs/brand/banner.svg)

# Digital Divide Observatory

Atlas público de indicadores de conectividade. Exibe dados reais do World Development Indicators (WDI) do Banco Mundial — uso da internet, banda larga fixa, telefonia móvel e população, de 2015 a 2025 — com ano, unidade, fonte e lacunas de cobertura sempre visíveis.

**Site:** https://digital-divide-observatory.vercel.app · Português (padrão) e inglês (`/en`).

## O que tem

- Panorama global com mapa interativo, ranking e comparação rápida.
- Perfis de 217 países e territórios e de 7 regiões do Banco Mundial.
- Comparador de até 4 países e explorador de dados com filtros, paginação e exportação CSV. Os filtros ficam na URL, então o link é compartilhável.
- Metodologia, licenças e duas notas de análise.
- Acessibilidade: tabelas equivalentes aos gráficos, navegação por teclado e verificação automática WCAG 2.1 A/AA.

## Executar localmente

Requer Node.js 22+.

```bash
npm ci
npm run dev
```

Verificações:

```bash
npm run typecheck
npm test            # integridade dos dados
npm run build
npm run test:e2e    # Playwright + axe (WCAG); localmente usa o Chrome instalado
```

No CI, o Playwright instala o Chromium (`npx playwright install --with-deps chromium`).

## Dados e atualização diária

O snapshot versionado fica em `src/data/world-bank.json`. A aplicação lê o arquivo no build e serve a API paginada `/api/observations` (JSON e CSV). Não há banco de dados: para este volume (cerca de 8 mil observações) um arquivo é mais simples e mais confiável.

`npm run data:sync` consulta a API v2 do Banco Mundial, exclui agregados e valida contagens mínimas, chaves duplicadas e queda de volume. Uma queda maior que 2% é recusada e a última cópia válida é mantida. O arquivo só é reescrito quando o dado realmente muda; por isso a data de sincronização exibida no site reflete atualização real.

O workflow `.github/workflows/sync.yml` roda **todo dia** às 06:17 UTC. Se houver dado novo e os testes passarem, o robô faz commit na `main` e a Vercel publica. Se a rotina falhar, abre uma issue com o rótulo `sync-failure`. O Banco Mundial revisa esses indicadores poucas vezes por ano, então a maioria das execuções não encontra novidade.

`node scripts/build-map.mjs` reconcilia o mapa simplificado ao catálogo de países.

## Estrutura

- `src/app`: rotas, páginas e API.
- `src/components`: interface interativa (mapa, gráficos, comparador, explorador).
- `src/lib/data.ts`: leitura e seleção do snapshot. `src/lib/i18n.ts`: textos nos dois idiomas, nomes de países e formatação.
- `src/data`: snapshot WDI. `public/data`: mapa simplificado.
- `scripts`: sincronização e mapa.
- `tests`: integridade dos dados (`*.test.mjs`) e E2E/acessibilidade (`e2e/`).

## Fontes e limites

Os indicadores e códigos estão descritos em `/methodology`. O WDI identifica a UIT como fonte subjacente dos indicadores de conectividade; o DataHub da UIT usa CC BY-NC-SA 3.0 IGO, então revise os termos antes de reutilizar os dados comercialmente. O *Digital Opportunity Index* não é exibido por falta de metodologia homologada. O mapa usa geometrias Natural Earth (pacote `world-atlas`); alguns territórios pequenos aparecem nas tabelas, mas não no mapa. Este projeto não é afiliado nem endossado pelo Banco Mundial ou pela UIT.

## Licença

O **código** é distribuído sob a licença MIT (arquivo `LICENSE`). Os **dados** vêm do Banco Mundial/UIT e seguem os termos das fontes, não a licença do código (veja a seção acima).

## Publicação e indexação

O endereço do site vem de `NEXT_PUBLIC_SITE_URL` (padrão: `https://digital-divide-observatory.vercel.app`). Buscadores só podem indexar o deploy de produção da Vercel (`VERCEL_ENV=production`); previews e execuções locais saem com `noindex`. Para forçar a indexação fora da Vercel, use `INDEX_PUBLIC_SITE=true`.
