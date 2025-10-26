import { useEffect, useState } from "react";
import { API } from "../api";
import PostCard from "../components/PostCard";
import { useUser } from "../context/UserContext";

export default function Feed() {
  const { user } = useUser();
  const [posts, setPosts] = useState([]);
  const [caption, setCaption] = useState("");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const fetchPosts = async () => {
    try {
      const res = await API.get("/posts", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setPosts(res.data.reverse());
    } catch (err) {
      console.error("Error fetching posts:", err);
    }
  };

  const createPost = async (e) => {
    e.preventDefault();
    if (!caption.trim() && !file) return alert("Please add caption or media!");

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("caption", caption);
      if (file) formData.append("media", file);

      await API.post("/posts", formData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setCaption("");
      setFile(null);
      setUploading(false);
      fetchPosts();
    } catch (err) {
      setUploading(false);
      console.error("Error creating post:", err);
    }
  };

  const handleLike = async (id) => {
    try {
      await API.post(
        `/posts/${id}/like`,
        { userId: user?._id },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );
      fetchPosts();
    } catch (err) {
      console.error("Like error:", err);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  return (
    <div className="max-w-xl mx-auto p-4">
      <h2 className="text-xl font-bold mb-4 text-center">Your Feed</h2>

      <form
        onSubmit={createPost}
        className="bg-white shadow p-4 rounded mb-6 flex flex-col gap-3"
      >
        <textarea
          className="border rounded p-2 resize-none text-sm"
          rows={2}
          placeholder="What's on your mind?"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />

        <input
          type="file"
          accept="image/*,video/*"
          onChange={(e) => setFile(e.target.files[0])}
          className="text-sm"
        />

        <button
          type="submit"
          disabled={uploading}
          className="bg-blue-500 text-white py-1.5 rounded text-sm hover:bg-blue-600"
        >
          {uploading ? "Posting..." : "Post"}
        </button>
      </form>

      {posts.length ? (
        posts.map((post) => (
          <PostCard key={post._id} post={post} onLike={handleLike} />
        ))
      ) : (
        <p className="text-center text-gray-600">No posts yet.</p>
      )}
    </div>
  );
}
