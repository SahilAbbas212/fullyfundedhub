import tips from '@/content/reading.json';
import { articleReading } from '@/content/article-reading';
import remarkGfm from 'remark-gfm';
import AdSlot from '@/components/AdSlot';
import { useQuery } from '@tanstack/react-query';
import CatalogError from '@/components/CatalogError';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/api/supabaseClient';
import ReactMarkdown from 'react-markdown';
import SEO from '@/components/SEO';
import { Calendar, User, ArrowLeft, ArrowRight } from 'lucide-react';
import { blogPath, isUuid, isMissingSlugColumn } from '@/lib/slug';
import { seoTitle } from '@/lib/metadata';
import { BLOG_PUBLIC_COLUMNS } from '@/lib/public-columns';
import { queryWithOptionalColumns } from '@/lib/optional-columns';
import { article as articleSchema, breadcrumbList, graph } from '@/lib/structured-data';

export default function BlogPostDetail() {
  const { id } = useParams();
  const {data:post, isPending:loading, isError, refetch} = useQuery({
    queryKey: ['public-article',id], staleTime:60000,
    queryFn: async ({signal}) => {
      // Explicit public columns only (never select('*')); slug is optional
      // until its migration lands — a slug URL then resolves to null (404
      // state) while UUID URLs keep working.
      const {data,error} = await queryWithOptionalColumns({
        columns: BLOG_PUBLIC_COLUMNS,
        optional: ['slug'],
        attempt: (columns, present) => {
          if (!isUuid(id) && !present.includes('slug')) {
            return Promise.resolve({ data: null, error: null });
          }
          return supabase.from('blog_posts').select(columns)
            .eq('published',true).eq(isUuid(id) ? 'id' : 'slug',id).abortSignal(signal).maybeSingle();
        },
      });
      if(error) throw error;
      return data;
    }
  });
  const {data:related=[]} = useQuery({
    queryKey: ['other-articles',id,post?.category], enabled:Boolean(post?.category), staleTime:60000,
    queryFn:async ({signal})=>{
      const load=(columns)=>supabase.from('blog_posts').select(columns)
        .eq('published',true).eq('category',post.category).neq('id',post.id)
        .order('created_at',{ascending:false}).limit(3).abortSignal(signal);
      let {data,error}=await load('id,title,cover_image_url,slug');
      if(isMissingSlugColumn(error)) ({data,error}=await load('id,title,cover_image_url'));
      if(error) throw error;
      return /** @type {any[]} */ (data || []);
    }
  });
  if(isError) return <CatalogError label="this article" retry={refetch}/>;

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20">
        <div className="h-96 rounded-2xl glass-card animate-pulse" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <SEO title="Post Not Found — FullyFundedHub" description="This blog post doesn't exist or is no longer available." noindex />
        <p className="text-muted-foreground">Post not found.</p>
        <Link to="/blog" className="mt-4 inline-block text-primary hover:underline">← Back to blog</Link>
      </div>
    );
  }

  const tip=articleReading(post.id, tips);

  const jsonLd = graph(
    articleSchema({
      headline: post.title, path: blogPath(post), description: post.excerpt || undefined,
      image: post.cover_image_url, datePublished: post.created_at || undefined,
      dateModified: post.updated_at || post.created_at || undefined, author: post.author,
    }),
    breadcrumbList([['Home', '/'], ['Blog', '/blog'], [post.title, blogPath(post)]]),
  );

  return (
    <article>
      <SEO
        title={seoTitle(post.title, ' — FullyFundedHub Blog')}
        description={post.excerpt || `Read "${post.title}" on the FullyFundedHub blog.`}
        image={post.cover_image_url}
        type="article"
        canonicalPath={blogPath(post)}
        jsonLd={jsonLd}
      />
      {post.cover_image_url && (
        <div className="relative h-[40vh] min-h-[280px] overflow-hidden">
          <img src={post.cover_image_url} alt={post.title} decoding="async" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        </div>
      )}

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" /> All posts
        </Link>

        {post.category && (
          <span className="text-xs font-semibold text-primary uppercase tracking-wider">{post.category}</span>
        )}
        <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mt-2">{post.title}</h1>

        <div className="flex items-center gap-4 mt-5 text-sm text-muted-foreground">
          {post.author && <span className="flex items-center gap-1.5"><User className="w-4 h-4" /> {post.author}</span>}
          <span className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            {new Date(post.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </span>
        </div>

        {post.excerpt && <p className="text-lg text-muted-foreground mt-6 leading-relaxed italic border-l-2 border-primary/30 pl-4">{post.excerpt}</p>}

        {tip&&<aside className="rounded-2xl border bg-card p-5 sm:p-7 mt-8">
          <span className="eyebrow">Put it into practice</span>
          <h2 className="text-xl font-bold mt-2">{tip.heading}</h2>
          <p className="mt-3 leading-relaxed">{tip.body}</p>
          {tip.checked && <p className="text-sm text-muted-foreground mt-3">Source note checked {tip.checked}.</p>}
          {tip.sources.length > 0 && <ul className="space-y-2 mt-3 text-sm">{tip.sources.map(source => <li key={source.url}><a href={source.url} className="text-primary underline break-words">{source.label}</a></li>)}</ul>}
          <Link to={tip.guideUrl} className="text-primary underline inline-block mt-4">{tip.guideTitle} →</Link>
        </aside>}
        <div className="prose prose-invert [overflow-wrap:anywhere] max-w-none mt-8 text-foreground/90 leading-relaxed [&>h2]:font-heading [&>h2]:text-2xl [&>h2]:font-bold [&>h2]:mt-8 [&>h3]:font-heading [&>h3]:text-xl [&>h3]:font-bold [&>h3]:mt-6 [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:space-y-2 [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:space-y-2 [&>a]:text-primary [&>a]:hover:underline [&>blockquote]:border-l-2 [&>blockquote]:border-primary/40 [&>blockquote]:pl-4 [&>blockquote]:italic [&>blockquote]:text-muted-foreground [&>p]:mt-4">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
           h1:({children})=><h2>{children}</h2>,
           table:({children})=><div role="region" aria-label="Article comparison" tabIndex={0} className="overflow-x-auto my-6 rounded-xl border"><table className="text-sm text-left w-full [&_td]:p-3 [&_th]:p-3 [&_th]:bg-muted [&_tr]:border-b">{children}</table></div>,
           a:({href,children})=><a className="text-primary underline break-words" href={href}>{children}</a>
         }}>{(post.content || '').replace(/^# [^\n]+\n/,'')}</ReactMarkdown>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-5 pb-8">
        {tip&&<Link className="block font-semibold text-primary mb-5" to={'/blog/'+tip.related}>Read next · {tip.label}</Link>}
        <p className="text-muted-foreground text-sm">This article is guidance. Its publication date does not confirm current award terms. <Link className="underline" to="/editorial-policy">Review policy</Link> · <Link className="underline" to="/contact">Send a correction</Link></p>
        <AdSlot/>
      </div>
      {related.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-white/5">
          <h2 className="font-heading text-2xl font-bold mb-6">More in {post.category}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((r) => (
              <Link key={r.id} to={blogPath(r)} className="group glass-card glass-card-hover rounded-2xl overflow-hidden">
                {r.cover_image_url && (
                  <div className="aspect-video overflow-hidden">
                    <img loading="lazy" decoding="async" src={r.cover_image_url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                )}
                <div className="p-5">
                  <h3 className="font-heading text-lg font-bold group-hover:text-primary transition-colors line-clamp-2">{r.title}</h3>
                  <p className="text-sm text-primary mt-3 flex items-center gap-1.5">Read more <ArrowRight className="w-3.5 h-3.5" /></p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
