import Link from 'next/link';
import Lines from '@/components/Lines';
import { syncedAt } from '@/lib/data';
import { copy, formatMonthYear, localePath } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';
import Icon from '@/components/Icon';

const notes = [
  { href: '/reports/income-and-access', en: 'Income and access', pt: 'Renda e acesso', descEn: 'How internet use differs across income groups, and how the gap has moved.', descPt: 'Como o uso da internet varia entre grupos de renda e como a distância mudou.' },
  { href: '/reports/fastest-gains', en: 'Fastest gains', pt: 'Quem mais avançou', descEn: 'Which countries gained the most percentage points since the first year.', descPt: 'Quais países mais ganharam pontos percentuais desde o primeiro ano.' },
  { href: '/reports/who-is-missing', en: 'Who is missing', pt: 'Quem ficou sem dado', descEn: 'Which entities have no value in the reference year, and which stopped reporting.', descPt: 'Quais entidades não têm valor no ano de referência e quais pararam de reportar.' },
  { href: '/reports/coverage-and-comparability', en: 'Coverage and comparability', pt: 'Cobertura e comparabilidade', descEn: 'How many countries have a same-year observation, by region.', descPt: 'Quantos países têm observação do mesmo ano, por região.' },
];

export default async function Reports() {
  const locale = await getLocale();
  const t = copy[locale];
  const en = locale === 'en';
  return (
    <div className="inner-page">
      <div className="page-intro">
        <small>{en ? 'EDITORIAL / REPORTS' : 'EDITORIAL / RELATÓRIOS'}</small>
        <h1><Lines text={t.reportsTitle} /></h1>
        <p>{t.reportsIntro}</p>
      </div>
      <div className="report-feature">
        <small>{t.dataNote} / {formatMonthYear(syncedAt, locale)}</small>
        <h2>{t.reportTitle}</h2>
        <p>{en ? 'What the atlas can and cannot tell us about internet access across countries.' : 'O que o atlas pode e o que não pode nos dizer sobre o acesso à internet entre países.'}</p>
        <Link href={localePath('/reports/reading-the-divide', locale)}>{t.readNote} <Icon name="arrow-right" /></Link>
      </div>
      <h2 className="report-list-title">{en ? 'Data notes' : 'Notas de dados'}</h2>
      {notes.map((note) => (
        <div className="report-link" key={note.href}>
          <Link href={localePath(note.href, locale)}>{en ? note.en : note.pt} <Icon name="arrow-right" /></Link>
          <p>{en ? note.descEn : note.descPt}</p>
        </div>
      ))}
      <div className="report-link"><Link href={localePath('/updates', locale)}>{en ? 'Data updates' : 'Atualizações dos dados'} <Icon name="arrow-right" /></Link><p>{en ? 'When the data was refreshed and what changed.' : 'Quando os dados foram atualizados e o que mudou.'}</p></div>
    </div>
  );
}
