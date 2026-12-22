import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Upload, Images, Play, RefreshCw } from 'lucide-react';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { useToast } from '../../../context/ToastContext.jsx';
import {
  createPost,
  deletePost,
  getAdminPosts,
  setPostPublished,
  updatePost,
} from '../../my-works/services/postApi.js';
import { ALLOWED_MEDIA_TYPES, MAX_MEDIA_FILE_SIZE_BYTES } from '../../../utils/constants.js';
import { formatDate } from '../../../utils/formatters.js';
import { resolveMediaUrl } from '../../../config/env.js';
import { validatePostForm } from '../../../utils/validators.js';
import Button from '../../../components/common/Button.jsx';
import Modal from '../../../components/common/Modal.jsx';
import ConfirmDialog from '../../../components/common/ConfirmDialog.jsx';
import StatusText from '../../../components/common/StatusText.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import ImageWithFallback from '../../../components/common/ImageWithFallback.jsx';
import { CardSkeleton } from '../../../components/common/LoadingSkeleton.jsx';

const EMPTY_POST = {
  title: '',
  description: '',
  mediaType: 'image',
  file: null,
  previewUrl: '',
};

export default function AdminWorksPage() {
  useDocumentTitle('Manage My Works');
  const toast = useToast();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [form, setForm] = useState(EMPTY_POST);
  const [formErrors, setFormErrors] = useState({});
  const [uploadProgress, setUploadProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getAdminPosts();
      setPosts(list);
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

  const openCreateModal = () => {
    setEditingPost(null);
    setForm(EMPTY_POST);
    setFormErrors({});
    setUploadProgress(0);
    setModalOpen(true);
  };

  const openEditModal = (post) => {
    setEditingPost(post);
    setForm({
      title: post.title || '',
      description: post.description || '',
      mediaType: post.mediaType || 'image',
      file: null,
      previewUrl: post.mediaUrl ? resolveMediaUrl(post.mediaUrl) : '',
    });
    setFormErrors({});
    setUploadProgress(0);
    setModalOpen(true);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MEDIA_TYPES.includes(file.type)) {
      setFormErrors((prev) => ({
        ...prev,
        media: 'Unsupported file type. Upload JPG, PNG, WebP, GIF, MP4, WebM, or MOV.',
      }));
      return;
    }

    if (file.size > MAX_MEDIA_FILE_SIZE_BYTES) {
      setFormErrors((prev) => ({
        ...prev,
        media: 'File exceeds the 50 MB size limit.',
      }));
      return;
    }

    const isVideo = file.type.startsWith('video/');
    setFormErrors((prev) => ({ ...prev, media: undefined }));
    setForm((prev) => ({
      ...prev,
      file,
      mediaType: isVideo ? 'video' : 'image',
      previewUrl: URL.createObjectURL(file),
    }));
  };

  const handleRemoveSelectedMedia = () => {
    setFormErrors((prev) => ({ ...prev, media: undefined }));
    if (editingPost) {
      setForm((prev) => ({
        ...prev,
        file: null,
        mediaType: editingPost.mediaType || 'image',
        previewUrl: editingPost.mediaUrl ? resolveMediaUrl(editingPost.mediaUrl) : '',
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        file: null,
        mediaType: 'image',
        previewUrl: '',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validatePostForm(form, { requireMedia: !editingPost });
    if (Object.keys(validation).length > 0) {
      setFormErrors(validation);
      return;
    }

    setSaving(true);
    setUploadProgress(0);
    const onProgress = (evt) => {
      if (evt.total) {
        setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
      }
    };

    try {
      if (editingPost) {
        await updatePost(editingPost.id, form, onProgress);
        toast.success('Post updated successfully.');
      } else {
        await createPost(form, onProgress);
        toast.success('Post uploaded successfully.');
      }
      setModalOpen(false);
      await loadPosts();
    } catch (err) {
      toast.error(err.message || 'Could not save post.');
    } finally {
      setSaving(false);
      setUploadProgress(0);
    }
  };

  const handleTogglePublish = async (post) => {
    setTogglingId(post.id);
    const nextState = !post.isPublished;
    try {
      await setPostPublished(post.id, nextState);
      toast.success(nextState ? 'Post published publicly.' : 'Post unpublished.');
      await loadPosts();
    } catch (err) {
      toast.error(err.message || 'Could not update publish status.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deletePost(deleteTarget.id);
      toast.success('Post deleted successfully.');
      setDeleteTarget(null);
      await loadPosts();
    } catch (err) {
      toast.error(err.message || 'Failed to delete post.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#24161A]">My Works</h1>
          <p className="mt-1 text-sm text-[#5F4B51]">
            Upload images or videos, edit captions, and control which posts are published publicly.
          </p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Upload Work
        </Button>
      </div>

      {loading ? (
        <CardSkeleton count={3} />
      ) : error ? (
        <ErrorState title="Could not load posts" message={error.message} onRetry={loadPosts} />
      ) : posts.length === 0 ? (
        <EmptyState
          icon={Images}
          title="No portfolio posts yet"
          description="Upload images or videos of completed saree pre-pleating orders."
          action={<Button onClick={openCreateModal}>Upload First Work</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <article key={post.id} className="bg-white border border-[#E4D8CA] rounded-sm overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[#F6F0E8] overflow-hidden relative">
                {post.mediaType === 'video' ? (
                  <div className="w-full h-full flex items-center justify-center bg-[#24161A] text-white">
                    <Play className="h-8 w-8" aria-hidden="true" />
                  </div>
                ) : (
                  <ImageWithFallback
                    src={post.mediaUrl}
                    alt={post.title}
                    fallbackTitle={post.title}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 text-xs text-[#826D73]">
                  <span className="capitalize">{post.mediaType}</span>
                  <StatusText status={post.isPublished ? 'published' : 'unpublished'} />
                </div>
                <h2 className="mt-1.5 font-serif text-xl font-semibold text-[#24161A] leading-snug">
                  {post.title}
                </h2>
                {post.description ? (
                  <p className="mt-1.5 text-sm text-[#5F4B51] line-clamp-2 flex-1">{post.description}</p>
                ) : (
                  <div className="flex-1" />
                )}
                {post.createdAt ? (
                  <p className="mt-2 text-xs text-[#826D73] tabular-nums">{formatDate(post.createdAt)}</p>
                ) : null}

                <div className="mt-4 pt-3 border-t border-[#EDE3D7] flex items-center justify-between gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={togglingId === post.id}
                    onClick={() => handleTogglePublish(post)}
                  >
                    {post.isPublished ? 'Unpublish' : 'Publish'}
                  </Button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(post)}
                      aria-label={`Edit ${post.title}`}
                      className="p-2 text-[#5F4B51] hover:text-[#5A1221] hover:bg-[#F6F0E8] rounded-sm cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(post)}
                      aria-label={`Delete ${post.title}`}
                      className="p-2 text-[#5F4B51] hover:text-[#991B1B] hover:bg-[#FEF2F2] rounded-sm cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={saving ? undefined : () => setModalOpen(false)}
        title={editingPost ? 'Edit Work Post' : 'Upload New Work'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="post-title" className="block text-sm font-medium text-[#24161A] mb-1.5">
              Title *
            </label>
            <input
              id="post-title"
              type="text"
              value={form.title}
              onChange={(e) => {
                setForm((p) => ({ ...p, title: e.target.value }));
                if (formErrors.title) setFormErrors((p) => ({ ...p, title: undefined }));
              }}
              placeholder="e.g., Bridal Saree Pre-Pleating"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none"
            />
            {formErrors.title ? <p className="mt-1 text-xs text-[#991B1B]">{formErrors.title}</p> : null}
          </div>

          <div>
            <label htmlFor="post-desc" className="block text-sm font-medium text-[#24161A] mb-1.5">
              Description
            </label>
            <textarea
              id="post-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Optional caption about the saree and pleat finishing"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none resize-y"
            />
          </div>

          <div className="space-y-3">
            <span className="block text-sm font-medium text-[#24161A]">
              Photo or Video {editingPost ? '(optional replacement)' : '*'}
            </span>

            {form.previewUrl ? (
              <div className="space-y-3">
                <div className="aspect-[4/3] max-h-52 border border-[#E4D8CA] rounded-sm overflow-hidden bg-[#F6F0E8]">
                  {form.mediaType === 'video' ? (
                    <video src={form.previewUrl} controls className="w-full h-full object-contain bg-black" />
                  ) : (
                    <img src={form.previewUrl} alt="Work preview" className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#24161A] bg-[#F6F0E8] hover:bg-[#EDE3D7] border border-[#D8C8B6] rounded-sm cursor-pointer">
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    Replace Media
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                      onChange={(e) => {
                        handleFileSelect(e);
                        e.target.value = '';
                      }}
                      className="sr-only"
                    />
                  </label>
                  {form.file ? (
                    <button
                      type="button"
                      onClick={handleRemoveSelectedMedia}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded-sm cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Remove
                    </button>
                  ) : null}
                </div>
              </div>
            ) : (
              <label className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-[#5A1221] bg-[#FCF9F5] hover:bg-[#F6E7EA] border border-dashed border-[#C8A45D] rounded-sm cursor-pointer">
                <Upload className="h-4 w-4" aria-hidden="true" />
                Upload Image or Video
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                  onChange={(e) => {
                    handleFileSelect(e);
                    e.target.value = '';
                  }}
                  className="sr-only"
                />
              </label>
            )}

            <p className="text-xs text-[#826D73]">
              JPG, PNG, WebP, GIF, MP4, WebM, or MOV (max 50 MB).
            </p>
            {formErrors.media ? (
              <p className="text-xs text-[#991B1B]" role="alert">
                {formErrors.media}
              </p>
            ) : null}
          </div>

          {saving && uploadProgress > 0 ? (
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-[#5F4B51] tabular-nums">
                <span>Uploading media…</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="h-1.5 w-full bg-[#EDE3D7] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#5A1221] transition-all duration-150"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          ) : null}

          <div className="pt-2 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingPost ? 'Save Changes' : 'Upload Post'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Portfolio Post"
        message={`Remove "${deleteTarget?.title || ''}" permanently?`}
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
}
