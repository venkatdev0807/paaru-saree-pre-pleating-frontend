import { useCallback, useEffect, useState } from 'react';
import { Images, Play } from 'lucide-react';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { getPublishedPosts } from '../services/postApi.js';
import { formatDate } from '../../../utils/formatters.js';
import { resolveMediaUrl } from '../../../config/env.js';
import ImageWithFallback from '../../../components/common/ImageWithFallback.jsx';
import Modal from '../../../components/common/Modal.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { CardSkeleton } from '../../../components/common/LoadingSkeleton.jsx';

export default function MyWorksPage() {
  useDocumentTitle('My Works');

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getPublishedPosts();
      setPosts(list.filter((p) => p.isPublished));
    } catch (err) {
      setError(err);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium tracking-wide text-[#9A7432] mb-2">Portfolio Gallery</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#3F0A15] leading-tight">
            My Works
          </h1>
          <p className="mt-3 text-[15px] text-[#5F4B51] leading-relaxed">
            Completed bridal, silk, and festive saree pre-pleating showcases published by our studio.
          </p>
        </div>

        {loading ? (
          <CardSkeleton count={4} className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" />
        ) : error ? (
          <ErrorState title="Could not load portfolio" message={error.message} onRetry={loadPosts} />
        ) : posts.length === 0 ? (
          <EmptyState
            icon={Images}
            title="No portfolio works published yet"
            description="Check back soon for images and videos of our finished saree pre-pleating work."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <button
                key={post.id}
                type="button"
                onClick={() => setSelectedPost(post)}
                className="group text-left bg-white border border-[#E4D8CA] rounded-sm overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
              >
                <div className="relative aspect-[4/5] bg-[#F6F0E8] overflow-hidden">
                  {post.mediaType === 'video' ? (
                    <div className="w-full h-full flex items-center justify-center bg-[#24161A] text-white">
                      <Play className="h-10 w-10" aria-hidden="true" />
                    </div>
                  ) : (
                    <ImageWithFallback
                      src={post.mediaUrl}
                      alt={post.title}
                      fallbackTitle={post.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                </div>
                <div className="p-5">
                  {post.createdAt ? (
                    <p className="text-xs text-[#826D73] tabular-nums">{formatDate(post.createdAt)}</p>
                  ) : null}
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-[#24161A] group-hover:text-[#5A1221] transition-colors leading-snug">
                    {post.title}
                  </h2>
                  {post.description ? (
                    <p className="mt-2 text-sm text-[#5F4B51] leading-relaxed line-clamp-2">{post.description}</p>
                  ) : null}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={Boolean(selectedPost)}
        onClose={() => setSelectedPost(null)}
        title={selectedPost?.title || ''}
        description={selectedPost?.createdAt ? formatDate(selectedPost.createdAt) : ''}
        maxWidth="max-w-2xl"
      >
        {selectedPost ? (
          <div className="space-y-4">
            <div className="aspect-[4/3] bg-[#F6F0E8] border border-[#E4D8CA] rounded-sm overflow-hidden">
              {selectedPost.mediaType === 'video' ? (
                <video
                  src={resolveMediaUrl(selectedPost.mediaUrl)}
                  controls
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                <ImageWithFallback
                  src={selectedPost.mediaUrl}
                  alt={selectedPost.title}
                  fallbackTitle={selectedPost.title}
                  className="w-full h-full object-contain"
                />
              )}
            </div>
            {selectedPost.description ? (
              <p className="text-sm text-[#5F4B51] leading-relaxed">{selectedPost.description}</p>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
