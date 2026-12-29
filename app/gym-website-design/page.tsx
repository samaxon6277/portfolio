import SEOPage from '../../src/views/SEOPage';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Gym Website Design & Fitness Club Web Development | SamaXon",
  description: "Custom gym website design and fitness club web development company. Modern fitness centers, CrossFit boxes, and Pilates studios with membership cards and class schedulers.",
  path: "/gym-website-design",
});

export default function Page() {
  return <SEOPage niche="gym" />;
}
