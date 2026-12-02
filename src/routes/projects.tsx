import { createFileRoute } from '@tanstack/react-router';
import { Container } from '@/components/layout/container';
import { getRequestOrigin } from '@/lib/request-origin';
import { pageHead } from '@/lib/seo';
import projects from '../../content/projects.json';
export const Route = createFileRoute('/projects')({
  head: () =>
    pageHead(
      '我的项目',
      'Oiov 的开源项目与独立产品记录。',
      '/projects',
      getRequestOrigin()
    ),
  component: ProjectsPage,
});
function ProjectsPage() {
  return (
    <main id="main-content">
      <Container className="py-14 sm:py-20">
        <p className="mb-4 text-sm font-black tracking-widest text-muted-foreground">
          SIDE PROJECTS / {projects.length} 个项目
        </p>
        <h1 className="text-4xl font-black sm:text-6xl">
          我的项目<span className="text-orange">.</span>
        </h1>
        <p className="mt-5 text-lg text-muted-foreground">
          把想法变成可以使用的东西。
        </p>
        <div className="mt-12 grid gap-7 md:grid-cols-2">
          {projects.map((project, index) => (
            <article
              key={project.url}
              className="flex gap-5 rounded-xl border-2 border-ink bg-surface p-6 shadow-brutal sm:p-8"
            >
              <div
                className={`flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-ink text-ink ${index % 2 ? 'bg-yellow' : 'bg-cyan'}`}
              >
                {project.icon ? (
                  <img
                    src={project.icon}
                    alt=""
                    loading="lazy"
                    width={64}
                    height={64}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-2xl font-black">
                    {project.name.slice(0, 1)}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <h2 className="break-words text-xl font-black">
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline"
                  >
                    {project.name}
                  </a>
                </h2>
                <p className="mt-3 break-words leading-7 text-muted-foreground">
                  {project.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </main>
  );
}
