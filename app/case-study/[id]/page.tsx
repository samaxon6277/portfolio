import type { Metadata } from 'next';
import CaseStudyDetail from '../../../src/views/CaseStudyDetail';
import { pageMetadata } from '../../_lib/page-metadata';
import { SHOWCASE_PROJECTS } from '../../../src/data/projects';

export function generateStaticParams(): { id: string }[] {
  return SHOWCASE_PROJECTS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const project = SHOWCASE_PROJECTS.find((p) => p.id === id);
  if (!project) {
    return pageMetadata({
      title: 'Case Study | SamaXon Digital Solutions',
      description:
        'Explore SamaXon case studies: live demos and concept builds for hospitality, interiors, healthcare and custom business web apps.',
      path: `/case-study/${id}`,
    });
  }
  return pageMetadata({
    title: `${project.title} — Case Study | SamaXon`,
    description: project.summary,
    path: `/case-study/${project.id}`,
    image: project.desktopHeroUrl || project.image,
    imageAlt: project.imageAlt || project.title,
  });
}

export default function Page() {
  return <CaseStudyDetail />;
}
