import type { Metadata } from 'next';
import Partner from '../../src/views/Partner';

export const metadata: Metadata = {
  "title": "Partner & Referral Program — Earn 15% to 20% Commission | SamaXon Digital Solutions",
  "description": "Join the SamaXon Partner Program. Refer businesses needing custom websites, mobile apps, or AI automations and earn 15%–20% direct payout within 48 hours of the referred client clearing their kickoff or milestone invoice.",
  "alternates": {
    "canonical": "https://samaxon.site/partner-program"
  }
};

export default function Page() {
  return <Partner />;
}
