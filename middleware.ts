import createMiddleware from 'next-intl/middleware';
import {locales, localePrefix} from './i18n/routing';

export default createMiddleware({
  locales,
  localePrefix,
  defaultLocale: 'en-US',
});

export const config = {
  // Match only internationalized pathnames
  matcher: ['/', '/(pt-BR|en-US|es-ES)/:path*']
};
