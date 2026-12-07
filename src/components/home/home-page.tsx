import { PostCard } from '@/components/blog/post-card';
import { Container } from '@/components/layout/container';
import { ButtonLink } from '@/components/ui/button-link';
import type { ArticleViewCounts } from '@/lib/article-views';
import { allEnPosts, allPosts, postViewKey } from '@/lib/content';
import type { AppLocale } from '@/lib/locale';
import * as m from '@/locale/paraglide/messages';
import projects from '../../../content/projects.json';
export function HomePage({
  locale,
  views,
}: {
  locale: AppLocale;
  views: ArticleViewCounts;
}) {
  const zh = locale === 'zh';
  const activePosts = zh || allEnPosts.length === 0 ? allPosts : allEnPosts;
  const blogPath = zh ? '/blog' : '/en/blog';
  const feedPath = zh ? '/feed.xml' : '/en/feed.xml';
  const latestPosts = activePosts.slice(0, 6);
  const remainingPosts = activePosts.length - latestPosts.length;
  return (
    <main id="main-content">
      <section className="overflow-hidden border-b-2 border-ink">
        <Container className="grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="mb-6 inline-block -rotate-2 rounded border-2 border-ink bg-yellow px-3 py-1 text-sm font-black text-ink shadow-brutal-xs">
              HELLO, I'M OIOV 👋
            </p>
            <h1 className="text-5xl font-black leading-[1.2] tracking-tight sm:text-7xl">
              {zh ? '前端开花者，' : 'Build things.'}
              <br />
              <span className="text-orange">
                {zh ? '细节控, 爱折腾' : 'Share the journey.'}
              </span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-muted-foreground">
              {zh
                ? '我是 Oiov，爱好摄影、前端，倒装句患者，反射弧略长。在这里记录开发实践、开源项目，和一路折腾的新发现。'
                : 'I’m Oiov, a frontend developer who enjoys photography, open source, and making useful things. These are my projects, experiments, and notes.'}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <ButtonLink href={blogPath}>
                {zh ? '翻翻我的笔记' : 'Read my notes'}
              </ButtonLink>
              <ButtonLink href="/projects" variant="plain">
                {zh ? '看看我的项目' : 'Explore projects'}
              </ButtonLink>
            </div>
            <div className="mt-8 flex flex-wrap gap-5 text-sm font-bold underline underline-offset-4">
              <a href="https://github.com/oiov">GitHub</a>
              <a href="https://x.com/yesmoree">X / Twitter</a>
              <a href="mailto:hello@oiov.dev">Email</a>
              <a href={feedPath}>RSS</a>
              {zh ? (
                <a href="https://afdian.com/a/oiovdev">爱发电</a>
              ) : (
                <a href="/blog">中文笔记</a>
              )}
            </div>
          </div>
          <div className="hero-board relative mx-auto w-full max-w-md rotate-2 rounded-xl border-2 border-ink bg-cyan p-7 text-ink shadow-brutal-lg sm:p-10">
            <div className="mb-8 flex items-center justify-between border-b-2 border-ink pb-4">
              <span className="text-sm font-black">OIOV’S FIELD NOTES</span>
              <span aria-hidden="true">✳</span>
            </div>
            <p className="text-4xl font-black leading-tight">
              {zh ? (
                <>
                  保持好奇，
                  <br />
                  持续创造。
                </>
              ) : (
                <>
                  Stay curious.
                  <br />
                  Keep creating.
                </>
              )}
            </p>
            <div className="mt-10 grid grid-cols-2 gap-4">
              <a
                href={blogPath}
                className="rounded-lg border-2 border-ink bg-paper p-4 shadow-brutal-xs"
              >
                <strong className="block text-4xl">{activePosts.length}</strong>
                <span className="text-sm font-bold">
                  {zh ? '篇实践笔记' : 'English guides'}
                </span>
              </a>
              <a
                href="/projects"
                className="rounded-lg border-2 border-ink bg-yellow p-4 shadow-brutal-xs"
              >
                <strong className="block text-4xl">{projects.length}</strong>
                <span className="text-sm font-bold">
                  {zh ? '个项目记录' : 'projects'}
                </span>
              </a>
            </div>
            <p className="mt-7 border-t-2 border-ink pt-4 text-sm font-bold">
              CODE · PHOTOGRAPHY · LIFE
            </p>
          </div>
        </Container>
      </section>
      <Container className="py-16 sm:py-20">
        <div className="mb-9 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-black tracking-widest text-muted-foreground">
              LATEST NOTES
            </p>
            <h2 className="text-3xl font-black sm:text-4xl">
              {zh ? '最近写了什么' : 'Fresh from the notebook'}
            </h2>
          </div>
          <a
            href={blogPath}
            className="shrink-0 font-bold underline underline-offset-4"
          >
            {zh ? '全部笔记' : 'All notes'}
          </a>
        </div>
        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {latestPosts.map((post) => (
            <PostCard
              key={postViewKey(post)}
              post={post}
              views={views[postViewKey(post)]}
            />
          ))}
        </div>
        {remainingPosts > 0 && (
          <div className="mt-10 flex flex-col items-center gap-4 border-t-2 border-ink/15 pt-8 text-center sm:mt-12">
            <p className="text-sm leading-7 text-muted-foreground">
              {m.home_notes_archive_hint(
                {
                  shown: latestPosts.length,
                  remaining: remainingPosts,
                },
                { locale }
              )}
            </p>
            <ButtonLink href={blogPath} variant="secondary">
              {m.home_more_notes({}, { locale })}
            </ButtonLink>
          </div>
        )}
      </Container>
      <section className="border-y-2 border-ink bg-lavender text-ink">
        <Container className="flex flex-col justify-between gap-7 py-12 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-black">LET’S TALK</p>
            <h2 className="mt-2 text-3xl font-black">
              {zh ? '路过的话，留个脚印。' : 'Say hello before you go.'}
            </h2>
          </div>
          <ButtonLink href="/guestbook" variant="plain">
            {zh ? '去留言墙' : 'Open guestbook'}
          </ButtonLink>
        </Container>
      </section>
    </main>
  );
}
