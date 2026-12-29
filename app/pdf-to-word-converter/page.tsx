import Tools from '../../src/views/Tools';
import { toolPageMetadata } from '../_lib/page-metadata';

export const metadata = toolPageMetadata("pdf-to-word-converter", "/pdf-to-word-converter");

export default function Page() {
  return <Tools />;
}
