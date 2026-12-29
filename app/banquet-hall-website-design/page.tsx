import SEOPage from '../../src/views/SEOPage';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "Banquet Hall Website Design & Booking System | SamaXon",
  description: "Custom banquet hall website design company crafting luxury wedding venue websites, interactive slot booking calendars, plate cost calculators, and direct event inquiry systems.",
  path: "/banquet-hall-website-design",
});

export default function Page() {
  return <SEOPage niche="banquet" />;
}
