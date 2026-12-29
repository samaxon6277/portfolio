import Tools from '../../src/views/Tools';
import { toolPageMetadata } from '../_lib/page-metadata';

export const metadata = toolPageMetadata("pdf-tools", "/pdf-tools");

export default function Page() {
  return <Tools />;
}
