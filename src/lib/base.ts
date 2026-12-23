import { options } from 'preact';

/*
 * The app can live at the root of a site, or in a folder of one, such as GitHub Pages'
 * /vietnam-yatra/. Everywhere else in the code, addresses start at the app: /money, /help.
 * Only this file knows about the folder.
 */

/** The folder without its last slash. Empty at the root of a site. */
const BASE = import.meta.env.BASE_URL.replace(/\/+$/, '');

/** An app address, as the browser needs it. */
export function toSite(address: string, base = BASE): string {
  return address.startsWith('/') && !address.startsWith('//') ? base + address : address;
}

/** The browser's address, as the app knows it. */
export function toApp(address: string, base = BASE): string {
  if (base === '' || !address.startsWith(base)) return address;
  const rest = address.slice(base.length);
  if (rest === '') return '/';
  if (rest.startsWith('?')) return `/${rest}`;
  return rest.startsWith('/') ? rest : address;
}

/** Puts the folder in front of every link to one of the app's own screens. */
export function startLinks(): void {
  if (BASE === '') return;
  const before = options.vnode;
  options.vnode = (vnode) => {
    const props = vnode.props as { href?: unknown };
    if (vnode.type === 'a' && typeof props.href === 'string') props.href = toSite(props.href);
    before?.(vnode);
  };
}
