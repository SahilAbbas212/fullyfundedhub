import { useQuery } from '@tanstack/react-query';
import CatalogError from '@/components/CatalogError';
import { Link } from 'react-router-dom';
import { supabase } from '@/api/supabaseClient';
import SEO from '@/components/SEO';
import { blogPath, isMissingSlugColumn } from '@/lib/slug';
import { Calendar, User, Newspaper } from 'lucide-react';

export default function Blog() {
  const {data: posts = [], isPending: loading, isError, refetch} = useQuery({
    queryKey: ['public-blog'], staleTime: 60000,
    queryFn: async ({signal}) => {
      const load = (columns) => supabase.from('blog_posts')
        .select(columns)
        .eq('published', true).order('created_at', { ascending: false })
        .limit(50).abortSignal(signal);
      let { data, error } = await load('id,title,excerpt,author,category,created_at,cover_image_url,slug');
      if (isMissingSlugColumn(error)) {
        ({ data, error } = await load('id,title,excerpt,author,category,created_at,cover_image_url'));
      }
      if (error) throw error;
      return /** @type {any[]} */ (data || []);
    }
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <SEO title="Study Abroad Blog — SOP Tips, Visa Guidance & Application Advice" description="Free guides on writing a winning SOP, navigating visa applications, and meeting scholarship deadlines — practical advice from FullyFundedHub." />
      <div className="mb-10 pb-8 border-b border-white/5">
        <p className="eyebrow mb-3">Student journal</p><h1 className="font-heading text-4xl font-bold">Study Abroad Blog</h1>
        <p className="text-muted-foreground mt-2">SOP writing tips, visa guidance, application timelines, and study-abroad advice.</p>
        <Link className="inline-block mt-3 text-primary underline" to="/guides">Explore funding and eligibility guides →</Link>
      </div>
      {isError ? <CatalogError label="articles" retry={refetch}/> : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" role="status" aria-label="Loading articles">
          {[...Array(6)].map((_, i) => <div key={i} className="h-80 rounded-2xl glass-card animate-pulse" />)}
        </div>
      ) : posts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post, i) => (
            <div
              key={post.id}
            >
              <Link
                to={blogPath(post)}
                className="group relative glass-card glass-card-hover rounded-2xl overflow-hidden flex flex-col h-full transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-accent/20 border border-white/5 hover:border-accent/30"
              >
                <div className="relative aspect-video overflow-hidden bg-muted">
                  {post.cover_image_url ? (
                    <img
                      src={post.cover_image_url}
                      alt=""
                      loading="lazy" decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                      <Newspaper className="w-10 h-10 text-muted-foreground/40" />
                    </div>
                  )}
                  {/* bottom gradient for legibility + premium depth */}
                  <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/10 to-transparent opacity-70 group-hover:opacity-90 transition-opacity duration-300" />
                  {post.category && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold bg-background/60 backdrop-blur-sm border border-white/10 text-primary uppercase tracking-wider">
                      {post.category}
                    </span>
                  )}
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <h2 className="font-heading text-lg font-bold leading-snug group-hover:text-primary transition-colors line-clamp-2">{post.title}</h2>
                  {post.excerpt && <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{post.excerpt}</p>}
                  <div className="mt-auto pt-4 flex items-center gap-4 text-xs text-muted-foreground">
                    {post.author && <span className="flex items-center gap-1.5"><User className="w-3 h-3" /> {post.author}</span>}
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3 h-3" />
                      {new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-card rounded-2xl py-20 text-center">
          <Newspaper className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
          <p className="text-muted-foreground">No blog posts yet — check back soon.</p>
        </div>
      )}
    </div>
  );
}

