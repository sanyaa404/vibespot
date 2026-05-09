import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, MapPin, Clock, BarChart2, ThumbsUp, ThumbsDown, MessageCircle, Send, Trash2 } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import VibeChip from '../ui/VibeChip'
import StarRating from '../ui/StarRating'
import api from '../../utils/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import clsx from 'clsx'

function CommentsSection({ postId }) {
  const { user } = useAuth()
  const [comments, setComments] = useState(null)
  const [loading, setLoading]   = useState(false)
  const [loaded, setLoaded]     = useState(false)
  const [text, setText]         = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loaded && !loading) {
    setLoading(true)
    api.get(`/posts/${postId}/comments`)
      .then(({ data }) => { setComments(data); setLoaded(true) })
      .catch(() => toast.error('Could not load comments'))
      .finally(() => setLoading(false))
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!text.trim()) return
    if (!user) { toast.error('Sign in to comment'); return }
    setSubmitting(true)
    try {
      const { data } = await api.post(`/posts/${postId}/comments`, { text })
      setComments(c => [...(c || []), data])
      setText('')
    } catch { toast.error('Could not post comment') }
    finally { setSubmitting(false) }
  }

  const deleteComment = async (commentId) => {
    try {
      await api.delete(`/posts/${postId}/comments/${commentId}`)
      setComments(c => c.filter(x => x._id !== commentId))
    } catch { toast.error('Could not delete') }
  }

  return (
    <div className="mt-3 pt-3 border-t border-cream-100">
      {loading && <p className="text-xs text-stone-400 mb-2">Loading...</p>}

      {comments?.length > 0 && (
        <div className="space-y-2.5 mb-3">
          {comments.map(c => (
            <div key={c._id} className="flex items-start gap-2 group">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-orange-100 to-amber-50 flex items-center justify-center text-[10px] font-bold text-orange-600 shrink-0 mt-0.5">
                {c.userId?.username?.[0]?.toUpperCase() || '?'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-semibold text-stone-700 leading-none mb-0.5">
                  @{c.userId?.username}
                  <span className="font-normal text-stone-400 ml-1.5">
                    {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                  </span>
                </p>
                <p className="text-xs text-stone-600 leading-snug">{c.text}</p>
              </div>
              {user && c.userId?._id === user._id && (
                <button onClick={() => deleteComment(c._id)}
                  className="opacity-0 group-hover:opacity-100 text-stone-300 hover:text-rose-400 transition-all shrink-0">
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {loaded && comments?.length === 0 && (
        <p className="text-xs text-stone-400 mb-2">No comments yet. Be first!</p>
      )}

      {user ? (
        <form onSubmit={submit} className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-orange-200 to-amber-100 flex items-center justify-center text-[10px] font-bold text-orange-700 shrink-0">
            {user.username?.[0]?.toUpperCase()}
          </div>
          <input
            className="flex-1 bg-cream-50 border border-cream-300 rounded-full px-3 py-1.5 text-xs text-stone-700 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-transparent"
            placeholder="Add a comment..."
            value={text}
            onChange={e => setText(e.target.value)}
            maxLength={300}
          />
          <button type="submit" disabled={submitting || !text.trim()}
            className="text-orange-500 disabled:text-stone-300 hover:text-orange-600 transition-colors">
            <Send size={15} />
          </button>
        </form>
      ) : (
        <p className="text-xs text-stone-400">
          <a href="/login" className="text-orange-500 hover:underline">Sign in</a> to comment
        </p>
      )}
    </div>
  )
}

export default function PostCard({ post: initial, onVibeVote, onDeleted }) {
  const { user }   = useAuth()
  const navigate   = useNavigate()
  const [post, setPost]           = useState(initial)
  const [liking, setLiking]       = useState(false)
  const [deleting, setDeleting]   = useState(false)
  const [pollVoted, setPollVoted] = useState(null)
  const [showComments, setShowComments] = useState(false)
  const [deleted, setDeleted]     = useState(false)

  if (deleted) return null

  const liked   = user && post.likes?.includes(user._id)
  const isOwner = user && post.userId?._id === user._id

  const handleLike = async () => {
    if (!user) { toast.error('Sign in to like posts'); return }
    setLiking(true)
    try {
      const { data } = await api.post(`/posts/${post._id}/like`)
      setPost(p => ({
        ...p,
        likesCount: data.likesCount,
        likes: data.liked
          ? [...(p.likes || []), user._id]
          : (p.likes || []).filter(id => id !== user._id),
      }))
    } catch { toast.error('Failed to like') }
    finally { setLiking(false) }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return
    setDeleting(true)
    try {
      await api.delete(`/posts/${post._id}`)
      toast.success('Post deleted')
      setDeleted(true)
      onDeleted?.(post._id)
    } catch { toast.error('Could not delete') }
    finally { setDeleting(false) }
  }

  const handlePollVote = async (idx) => {
    if (!user) { toast.error('Sign in to vote'); return }
    if (pollVoted !== null) return
    try {
      const { data } = await api.post(`/posts/${post._id}/poll-vote`, { optionIndex: idx })
      setPost(p => ({ ...p, poll: data }))
      setPollVoted(idx)
    } catch { toast.error('Could not vote') }
  }

  const totalPollVotes = post.poll?.options?.reduce((a, o) => a + (o.votes?.length || 0), 0) || 0

  const goToProfile = () => {
    const uid = post.userId?._id
    if (!uid) return
    if (user && uid === user._id) navigate('/profile')
    else navigate(`/users/${uid}`)
  }

  return (
    <article className="card p-4 fade-up">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <button onClick={goToProfile} className="flex items-center gap-2.5 hover:opacity-80 transition-opacity text-left">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-200 to-amber-100 flex items-center justify-center text-sm font-semibold text-orange-700 shrink-0">
            {post.userId?.username?.[0]?.toUpperCase() || '?'}
          </div>
          <div>
            <p className="text-sm font-semibold text-stone-800 leading-tight">@{post.userId?.username || 'user'}</p>
            <p className="text-[10px] text-stone-400 flex items-center gap-1">
              <Clock size={10} />
              {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
              {post.expiresAt && <span className="ml-1 text-rose-400">· ephemeral</span>}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          {post.rating && <StarRating value={Math.round(post.rating)} readonly size={14} />}
          {isOwner && (
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="text-stone-300 hover:text-rose-400 transition-colors p-1"
              title="Delete post"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Place tag */}
      {post.placeId && (
        <div className="flex items-center gap-1 text-[11px] text-orange-600 font-medium mb-2 bg-orange-50 rounded-lg px-2.5 py-1 w-fit">
          <MapPin size={11} /> {post.placeId.name}
        </div>
      )}

      {/* Text */}
      {post.text && <p className="text-sm text-stone-700 leading-relaxed mb-3">{post.text}</p>}

      {/* Images */}
      {post.images?.length > 0 && (
        <div className={clsx('grid gap-1.5 mb-3 rounded-xl overflow-hidden',
          post.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2')}>
          {post.images.map((src, i) => (
            <img key={i} src={src} alt="" className="w-full aspect-square object-cover" />
          ))}
        </div>
      )}

      {/* Vibes */}
      {post.vibes?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {post.vibes.map(v => {
            const upvotes   = post.vibeVotes?.filter(vv => vv.vibeId === v._id && vv.type === 'up').length   || 0
            const downvotes = post.vibeVotes?.filter(vv => vv.vibeId === v._id && vv.type === 'down').length || 0
            return (
              <div key={v._id} className="flex items-center gap-0.5">
                <VibeChip vibe={v} size="xs" onClick={() => {}} />
                <button onClick={() => onVibeVote?.(post._id, v._id, 'up')}
                  className="text-[10px] text-stone-400 hover:text-green-500 flex items-center gap-0.5">
                  <ThumbsUp size={9} />{upvotes}
                </button>
                <button onClick={() => onVibeVote?.(post._id, v._id, 'down')}
                  className="text-[10px] text-stone-400 hover:text-rose-400 flex items-center gap-0.5">
                  <ThumbsDown size={9} />{downvotes}
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Poll */}
      {post.poll?.question && (
        <div className="bg-cream-50 rounded-xl p-3 mb-3 border border-cream-200">
          <p className="text-xs font-semibold text-stone-600 mb-2 flex items-center gap-1">
            <BarChart2 size={12} />{post.poll.question}
          </p>
          <div className="space-y-1.5">
            {post.poll.options.map((opt, idx) => {
              const pct = totalPollVotes > 0
                ? Math.round(((opt.votes?.length || 0) / totalPollVotes) * 100) : 0
              const isChosen = pollVoted === idx
              return (
                <button key={idx} onClick={() => handlePollVote(idx)}
                  className={clsx('w-full text-left relative overflow-hidden rounded-lg border px-3 py-2 text-xs transition-all',
                    isChosen
                      ? 'border-orange-400 bg-orange-50 text-orange-700 font-semibold'
                      : 'border-cream-300 bg-white hover:bg-cream-50 text-stone-600'
                  )}>
                  {pollVoted !== null && (
                    <span className="absolute inset-y-0 left-0 bg-orange-100/60" style={{ width: `${pct}%` }} />
                  )}
                  <span className="relative flex justify-between">
                    <span>{opt.text}</span>
                    {pollVoted !== null && <span className="text-stone-400">{pct}%</span>}
                  </span>
                </button>
              )
            })}
          </div>
          <p className="text-[10px] text-stone-400 mt-1.5">{totalPollVotes} votes</p>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center gap-4 pt-2 border-t border-cream-100">
        <button onClick={handleLike} disabled={liking}
          className={clsx('flex items-center gap-1.5 text-xs transition-colors',
            liked ? 'text-rose-500' : 'text-stone-400 hover:text-rose-400')}>
          <Heart size={15} className={liked ? 'fill-rose-500' : ''} strokeWidth={1.8} />
          {post.likesCount || 0}
        </button>

        <button
          onClick={() => setShowComments(s => !s)}
          className={clsx('flex items-center gap-1.5 text-xs transition-colors',
            showComments ? 'text-orange-500' : 'text-stone-400 hover:text-orange-400')}>
          <MessageCircle size={15} strokeWidth={1.8} />
          {post.commentsCount || 0}
        </button>

        {post.isVerifiedLocation && (
          <span className="ml-auto text-[10px] text-teal-600 flex items-center gap-0.5 font-medium">
            <MapPin size={10} /> verified
          </span>
        )}
      </div>

      {showComments && <CommentsSection postId={post._id} />}
    </article>
  )
}
