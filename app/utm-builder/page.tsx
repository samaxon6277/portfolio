import Tools from '../../src/views/Tools';
import { toolPageMetadata } from '../_lib/page-metadata';

export const metadata = toolPageMetadata("utm-campaign-url-builder", "/utm-builder", "Free UTM Builder \u2014 Campaign Tracking URL Generator | SamaXon");

export default function Page() {
  return <Tools />;
}
