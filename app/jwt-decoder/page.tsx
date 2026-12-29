import Tools from '../../src/views/Tools';
import { toolPageMetadata } from '../_lib/page-metadata';

export const metadata = toolPageMetadata("jwt-decoder", "/jwt-decoder");

export default function Page() {
  return <Tools />;
}
