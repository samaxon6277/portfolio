import Tools from '../../src/views/Tools';
import { toolPageMetadata } from '../_lib/page-metadata';

export const metadata = toolPageMetadata("steganography", "/steganography");

export default function Page() {
  return <Tools />;
}
