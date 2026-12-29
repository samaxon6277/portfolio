import Tools from '../../src/views/Tools';
import { toolPageMetadata } from '../_lib/page-metadata';

export const metadata = toolPageMetadata("markdown-to-html", "/markdown-to-html");

export default function Page() {
  return <Tools />;
}
