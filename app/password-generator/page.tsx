import Tools from '../../src/views/Tools';
import { toolPageMetadata } from '../_lib/page-metadata';

export const metadata = toolPageMetadata("password-generator", "/password-generator");

export default function Page() {
  return <Tools />;
}
