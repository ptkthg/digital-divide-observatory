# Estado de execução

**Atualizado:** 11/12/2026

## Resumo

| Área | Estado | Evidência |
|---|---|---|
| Dados (WDI, 217 entidades, 8.150 observações) | concluída | `npm test` (4 testes), sync com validação e recusa de queda > 2% |
| Atualização diária | implementada, ainda não executada no GitHub | `sync.yml`; os três caminhos do script (sem mudança, mudou, queda recusada) foram testados localmente |
| Segurança de dependências | concluída | `npm audit --omit=dev`: 0 vulnerabilidades (Next 16.5, ECharts 6.1) |
| Português e inglês | concluída | todas as páginas e componentes usam o idioma; rotas `/` e `/en` |
| Filtros na URL | concluída | explorador e comparador |
| Acessibilidade automática | concluída para WCAG 2.1 A/AA | axe em 12 páginas, 0 violações |
| E2E | concluída | 19 testes Playwright, 57/57 em três repetições |
| Produção | publicada, ver pendências | https://digital-divide-observatory.vercel.app |

## Verificações executadas

- `npm run typecheck`, `npm test`, `npm run build`: verdes.
- `npm run test:e2e`: 19 testes (rotas, idioma, comparador, explorador, API, 12 páginas no axe).
- Conferência visual no navegador: mapa, gráfico de linha e dispersão renderizam; português e inglês.

## Pendências

1. **Repositório GitHub e deploy por push:** o workflow diário e o CI só rodam depois do primeiro push; o YAML dos workflows não foi validado fora do GitHub.
2. **Revisão humana de contraste e leitor de tela:** o axe cobre o automatizável, não substitui teste com tecnologia assistiva.
3. **Licença dos dados da UIT:** documentada na metodologia; o uso comercial exige revisão dos termos.
4. **Desempenho real (Core Web Vitals):** não medido.
5. **Monitoramento externo e backup:** não há; o snapshot está versionado no Git.
6. **Política de segurança de conteúdo (CSP):** os cabeçalhos básicos existem; CSP restritiva não foi adotada.
