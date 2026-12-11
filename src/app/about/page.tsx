import Link from 'next/link';
import Lines from '@/components/Lines';
import { copy, localePath } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';
import Icon from '@/components/Icon';

export default async function About() {
  const locale = await getLocale();
  const t = copy[locale];
  const en = locale === 'en';
  return (
    <div className="inner-page prose-page">
      <div className="page-intro">
        <small>{en ? 'ABOUT / THE OBSERVATORY' : 'SOBRE / O OBSERVATÓRIO'}</small>
        <h1><Lines text={t.aboutTitle} /></h1>
        <p>{en
          ? 'The Digital Divide Observatory is an independent demonstration of transparent, accessible analysis of global connectivity.'
          : 'O Digital Divide Observatory é uma demonstração independente de análise transparente e acessível da conectividade global.'}</p>
      </div>
      <div className="article-body">
        <h2>{en ? 'Our purpose' : 'Nosso propósito'}</h2>
        <p>{en
          ? 'We bring documented indicators, country profiles and exploratory tools into one place. Every displayed value is tied to an indicator, year and source, and missing observations remain visible as missing.'
          : 'Reunimos indicadores documentados, perfis de países e ferramentas de exploração em um só lugar. Cada valor exibido está ligado a um indicador, a um ano e a uma fonte, e as observações ausentes continuam visíveis como ausentes.'}</p>
        <h2>{en ? 'Editorial approach' : 'Abordagem editorial'}</h2>
        <p>{en
          ? 'This project is not affiliated with or endorsed by the World Bank or ITU. Data should be interpreted with attention to coverage, definitions and revisions.'
          : 'Este projeto não é afiliado nem endossado pelo Banco Mundial ou pela UIT. Os dados devem ser interpretados com atenção à cobertura, às definições e às revisões.'}</p>
        <Link className="primary-button" href={localePath('/methodology', locale)}>{t.readMethod} <Icon name="arrow-right" /></Link>
      </div>
    </div>
  );
}
