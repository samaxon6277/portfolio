import Partner from '../../src/views/Partner';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "SamaXon Partner Program — Earn 15% to 20% Referral Commission",
  description: "Join the SamaXon partner program and earn 15% to 20% commission referring website, app and automation projects, with founder-led delivery.",
  path: "/partner-program",
});

export default function Page() {
  return <Partner />;
}
