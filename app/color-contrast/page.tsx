import Tools from '../../src/views/Tools';
import { toolPageMetadata } from '../_lib/page-metadata';

export const metadata = toolPageMetadata("color-contrast-checker", "/color-contrast", "Free Color Contrast Checker \u2014 WCAG Ratio Test Online | SamaXon");

export default function Page() {
  return <Tools />;
}
