import { useState } from "react";
import { API } from "../api";
import { useUser } from "../context/UserContext";
import { Link } from "react-router-dom";

export default function PostCard({ post }) {
  const { user } = useUser();
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState(post.comments || []);
  const [likes, setLikes] = useState(post.likes || []);
  const [isLiking, setIsLiking] = useState(false);
  const [isCommenting, setIsCommenting] = useState(false);

  const handleLike = async () => {
    if (!user?._id || isLiking) return;
    try {
      setIsLiking(true);
      const res = await API.post(`/posts/${post._id}/like`, { userId: user._id });
      setLikes(res.data.likes);
    } catch (err) {
      console.error("Like error:", err);
    } finally {
      setIsLiking(false);
    }
  };

  // ✅ Comment on post
  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim() || isCommenting) return;
    try {
      setIsCommenting(true);
      const res = await API.post(`/posts/${post._id}/comment`, {
        text: comment,
        userId: user._id,
      });
      setComments(res.data.comments);
      setComment("");
    } catch (err) {
      console.error("Comment error:", err);
    } finally {
      setIsCommenting(false);
    }
  };

  return (
    <div className="bg-white shadow-md rounded-2xl mb-5 p-4">
      <div className="flex items-center gap-3 mb-2">
        <Link to={`/profile/${post.user?._id}`}>
          <img
            src={
              post.user?.profilePic
                ? `${import.meta.env.VITE_API_URL}/uploads/${post.user.profilePic}`
                : "/default-avatar.png"
            }
            alt="profile"
            className="w-10 h-10 rounded-full object-cover border"
          />
        </Link>
        <div>
          <Link
            to={`/profile/${post.user?._id}`}
            className="font-semibold hover:underline"
          >
            {post.user?.username || "Unknown User"}
          </Link>
          <p className="text-xs text-gray-500">
            {new Date(post.createdAt).toLocaleString()}
          </p>
        </div>
      </div>

      {post.caption && (
        <p className="text-sm text-gray-800 mb-2">{post.caption}</p>
      )}

      {post.media && (
        <div className="my-2">
          {post.media.endsWith(".mp4") || post.media.endsWith(".mov") ? (
            <video
              src={`${import.meta.env.VITE_API_URL}/uploads/${post.media}`}
              controls
              className="w-full rounded-lg"
            />
          ) : (
            <img
              src={`${import.meta.env.VITE_API_URL}/uploads/${post.media}`}
              alt="post media"
              className="w-full rounded-lg object-cover"
            />
          )}
        </div>
      )}

      <div className="flex items-center gap-4 mt-3 text-sm">
        <button
          onClick={handleLike}
          disabled={isLiking}
          className={`${
            likes.includes(user?._id) ? "text-blue-600" : "text-gray-600"
          } hover:text-blue-500 transition`}
        >
          👍 {likes.length}
        </button>
        <span className="text-gray-600">💬 {comments.length}</span>
      </div>

      {comments.length > 0 && (
        <div className="mt-3 border-t border-gray-200 pt-2">
          {comments.map((c, i) => (
            <p key={i} className="text-sm mb-1">
              <strong>{c.user?.username || "User"}:</strong> {c.text}
            </p>
          ))}
        </div>
      )}

      <form onSubmit={handleComment} className="mt-3 flex gap-2">
        <input
          type="text"
          placeholder="Write a comment..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="border p-2 rounded flex-1 text-sm focus:outline-none focus:ring focus:ring-blue-200"
        />
        <button
          type="submit"
          disabled={isCommenting}
          className="bg-blue-500 text-white px-3 rounded text-sm hover:bg-blue-600"
        >
          {isCommenting ? "..." : "Post"}
        </button>
      </form>
    </div>
  );
}