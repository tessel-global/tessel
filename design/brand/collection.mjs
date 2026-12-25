// The lab shows this collection as "Brand": everything with the Tessel name that is not the app window.
import { page } from '../shared/page.mjs';
import emails from './emails.mjs';
import iconOptions from './icon-options.mjs';
import identity from './identity.mjs';
import social from './social.mjs';
import website from './website.mjs';

const PARTS = [identity, website, emails, social, iconOptions];

export default {
  key: 'brand',
  order: 2,
  title: 'Brand',
  items: PARTS.map((p) => p.item),
  render: (id, key, opt) => page(PARTS.find((p) => p.item.id === id).draw(key, opt)),
};
