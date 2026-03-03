import {createSharedPathnamesNavigation} from 'next-intl/navigation';

export const locales = ['en-US', 'pt-BR', 'es-ES'];
export const localePrefix = 'as-needed';

export const {Link, redirect, usePathname, useRouter} = createSharedPathnamesNavigation({
  locales,
  localePrefix,
});
