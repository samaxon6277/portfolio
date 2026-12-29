import SEOPage from '../../src/views/SEOPage';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Restaurant Website Design & Online Menu Systems | SamaXon",
  description: "Custom restaurant website design company and culinary web developer. Interactive menus, online reservation calendars, corporate catering calculators, and direct order workflows.",
  path: "/restaurant-website-design",
});

export default function Page() {
  return <SEOPage niche="restaurant" />;
}
