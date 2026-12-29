import Updates from '../../src/views/Updates';
import { pageMetadata } from '../_lib/page-metadata';

export const metadata = pageMetadata({
  title: "SamaXon Changelog — Product & Website Updates",
  description: "Release notes and changelog for the SamaXon website, free tools and client delivery platform.",
  path: "/changelog",
});

export default function Page() {
  return <Updates />;
}
