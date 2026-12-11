import { NextRequest, NextResponse } from 'next/server';

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  if (url.pathname === '/pt' || url.pathname.startsWith('/pt/')) {
    let path = url.pathname.slice(3) || '/';
    if (path === '/metodologia') path = '/methodology';
    if (path === '/relatorios/entendendo-desigualdade-digital') path = '/reports/reading-the-divide';
    url.pathname = path;
    return NextResponse.redirect(url, 308);
  }
  const english = url.pathname === '/en' || url.pathname.startsWith('/en/');
  const pathname = english ? url.pathname.slice(3) || '/' : url.pathname;
  const headers = new Headers(request.headers);
  headers.set('x-observatory-locale', english ? 'en' : 'pt-BR');
  headers.set('x-observatory-path', pathname);
  if (english) {
    url.pathname = pathname;
    return NextResponse.rewrite(url, { request: { headers } });
  }
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ['/((?!api/|_next/|data/|images/|photos/|favicon.ico|robots.txt|sitemap.xml).*)'],
};
