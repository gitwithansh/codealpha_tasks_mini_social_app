import { useEffect, useState } from "react";
import { API } from "../api";
import PostCard from "../components/PostCard";
import { useUser } from "../context/UserContext";
import { useParams } from "react-router-dom";

export default function Profile() {
  const { user } = useUser();
  const { id } = useParams(); // viewed user's id
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const profileId = id || user?._id;

  const fetchData = async () => {
    try {
      
      const profileRes = await API.get(`/users/${profileId}`);
      setProfile(profileRes.data);

      const postRes = await API.get("/posts");
      const userPosts = postRes.data.filter((p) => p.user?._id === profileId);
      setPosts(userPosts);

      if (profileRes.data.followers?.includes(user?._id)) {
        setIsFollowing(true);
      } else {
        setIsFollowing(false);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    }
  };

  const handleFollow = async () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) return alert("Please log in first.");

    if (isFollowing) {
      await API.put(`/users/unfollow/${profileId}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setIsFollowing(false); // ✅ instantly update UI
      setProfile((prev) => ({
        ...prev,
        followers: prev.followers.filter((id) => id !== user?._id),
      }));
    } else {
      await API.put(`/users/follow/${profileId}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setIsFollowing(true); // ✅ instantly update UI
      setProfile((prev) => ({
        ...prev,
        followers: [...prev.followers, user?._id],
      }));
    }
  } catch (error) {
    console.error("Follow error:", error);
  }
};

  const handleProfilePicUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return alert("Select a file first!");

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("profilePic", selectedFile);

      await API.post("/users/uploadProfile", formData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setSelectedFile(null);
      setUploading(false);
      fetchData();
    } catch (error) {
      setUploading(false);
      console.error("Profile pic upload error:", error);
    }
  };

  useEffect(() => {
    if (user) fetchData();
  }, [user, profileId]);

  if (!profile) return <p className="text-center mt-4">Loading profile...</p>;

  return (
    <div className="max-w-xl mx-auto p-4">
      {/* Profile Info */}
      <div className="bg-white shadow p-4 rounded mb-4 text-center">
        <div className="flex flex-col items-center">
          {profile.profilePic ? (
            <img
              src={`${API.defaults.baseURL.replace("/api", "")}/uploads/${profile.profilePic}`}
              alt="profile"
              className="w-24 h-24 rounded-full object-cover mb-2 border"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-gray-300 mb-2 flex items-center justify-center text-gray-600">
              No Pic
            </div>
          )}

          {profile._id === user?._id && (
            <form onSubmit={handleProfilePicUpload} className="mt-2">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setSelectedFile(e.target.files[0])}
                className="text-sm mb-2"
              />
              <button
                type="submit"
                disabled={uploading}
                className="bg-green-500 text-white px-3 py-1 rounded text-sm"
              >
                {uploading ? "Uploading..." : "Upload"}
              </button>
            </form>
          )}
        </div>

        <h2 className="text-2xl font-bold mt-2">{profile.username}</h2>
        <p className="text-gray-600">
          Followers: {profile.followers?.length || 0}
        </p>
        <p className="text-gray-600">
          Following: {profile.following?.length || 0}
        </p>

        {profile._id !== user?._id && (
          <button
            onClick={handleFollow}
            className={`mt-3 px-4 py-2 rounded ${
              isFollowing ? "bg-red-500" : "bg-blue-500"
            } text-white`}
          >
            {isFollowing ? "Unfollow" : "Follow"}
          </button>
        )}
      </div>

     <h3 className="text-lg font-semibold mb-2 text-center">Posts</h3>
      {posts.length ? (
        posts.map((p) => <PostCard key={p._id} post={p} />)
      ) : (
        <p className="text-center text-gray-600">No posts yet.</p>
      )}
    </div>
  );
}