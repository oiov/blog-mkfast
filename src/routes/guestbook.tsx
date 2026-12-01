import { createFileRoute } from '@tanstack/react-router';
import { Comments } from '@/components/blog/comments';
import { getRequestOrigin } from '@/lib/request-origin';
import { pageHead } from '@/lib/seo';
export const Route = createFileRoute('/guestbook')({
  head: () =>
    pageHead(
      '留言墙',
      '路过的话，给 Oiov 留个脚印。',
      '/guestbook',
      getRequestOrigin()
    ),
  component: () => (
    <main
      id="main-content"
      className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-20"
    >
      <p className="mb-4 text-sm font-black tracking-widest text-muted-foreground">
        GUESTBOOK
      </p>
      <h1 className="text-4xl font-black sm:text-6xl">
        留个脚印<span className="text-orange">.</span>
      </h1>
      <p className="mt-5 text-lg leading-8 text-muted-foreground">
        分享你的想法，聊聊你的项目，或者只是打声招呼。
      </p>
      <Comments path="/guestbook" guestbook />
    </main>
  ),
});
