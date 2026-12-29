import Tools from '../../src/views/Tools';
import { toolPageMetadata } from '../_lib/page-metadata';

export const metadata = toolPageMetadata("age-calculator", "/age-calculator");

export default function Page() {
  return <Tools />;
}
