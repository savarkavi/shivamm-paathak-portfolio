import Hero from "@/components/sections/hero";
import { sanityFetch } from "@/sanity/lib/live";
import {
  ABOUT_PAGE_QUERY,
  LATEST_PROJECTS_QUERY,
  type LatestProject,
} from "@/sanity/lib/queries";

export default async function Home() {
  const [{ data: aboutInfo }, { data: latestProjects }] = await Promise.all([
    sanityFetch({ query: ABOUT_PAGE_QUERY }),
    sanityFetch({ query: LATEST_PROJECTS_QUERY }),
  ]);
  const projects = (latestProjects || []) as LatestProject[];

  return (
    <div className="bg-black">
      <Hero aboutInfo={aboutInfo} latestProjects={projects} />
    </div>
  );
}
