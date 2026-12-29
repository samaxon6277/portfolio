import Tools from '../../src/views/Tools';
import { toolPageMetadata } from '../_lib/page-metadata';

export const metadata = toolPageMetadata("regex-tester", "/regex-tester");

export default function Page() {
  return <Tools />;
}
