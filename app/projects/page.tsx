import { pageMetadata } from '../_lib/page-metadata';
import { fetchShowcaseProjectsServer } from '../_lib/portfolio';
import ProjectsShowcase from './ProjectsShowcase';

export const metadata = pageMetadata({
  title: 'Work & Live Demos | SamaXon Digital Solutions',
  description:
    'Explore interactive live demos, client deployments, and concept builds for hospitality, architecture, healthcare, and custom business web apps engineered by SamaXon.',
  path: '/projects',
});

// ISR: server-render the real Supabase portfolio (refreshed every 5 minutes)
// so first paint already shows the live projects — no flash of the built-in
// concept builds and no layout shift when the client fetch lands. Falls back
// to the concept builds when Supabase env/fetch is unavailable.
export const revalidate = 300;

export default async function Page() {
  const initialProjects = await fetchShowcaseProjectsServer();
  return <ProjectsShowcase initialProjects={initialProjects} />;
}
