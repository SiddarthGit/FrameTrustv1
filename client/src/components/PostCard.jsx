import { BadgeCheck, Heart, MessageCircle, Share2 } from "lucide-react";
import React, { useState } from "react";
import moment from "moment";
import { useNavigate } from "react-router-dom";
import DeepfakeBanner from "./DeepfakeBanner";
import { useCurrentUser } from "../context/UserContext";
import { useAuth } from "@clerk/clerk-react";

const PostCard = ({ post }) => {
  const postWithHashtags = (post.content || "").replace(
    /(#\w+)/g,
    '<span class="text-indigo-600">$1</span>',
  );

  const [likes, setLikes] = useState(post.likes_count || []);
  const { currentUser } = useCurrentUser();
  const { getToken } = useAuth();
  const navigate = useNavigate();

  const handleLike = async () => {
    if (!currentUser) return;
    setLikes((prev) =>
      prev.includes(currentUser._id)
        ? prev.filter((id) => id !== currentUser._id)
        : [...prev, currentUser._id],
    );
    const token = await getToken();
    await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/post/like`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ postId: post._id }),
    });
  };

  return (
    <div className="bg-white rounded-xl shadow p-4 space-y-4 w-full max-w-2xl">
      {/* user info */}
      <div
        onClick={() => navigate(`/profile/` + post.user._id)}
        className="inline-flex items-center gap-3 cursor-pointer"
      >
        <img
          src={post.user.profile_picture}
          alt=""
          className="w-10 h-10 rounded-full shadow"
        />
        <div>
          <div className="flex items-center space-x-1">
            <span>{post.user.full_name}</span>
            <BadgeCheck className="w-4 h-4 text-blue-500" />
          </div>
        </div>
        <div className="text-gray-500 text-sm">
          @{post.user.username}.{moment(post.createdAt).fromNow()}
        </div>
      </div>

      {/* content */}
      {post.content && (
        <div
          className="text-gray-800 text-sm whitespace-pre-line"
          dangerouslySetInnerHTML={{ __html: postWithHashtags }}
        />
      )}

      {/* images */}
      {post.image_urls?.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {post.image_urls.map((img, index) => (
            <div
              key={index}
              className={`relative ${post.image_urls.length === 1 && "col-span-2"}`}
            >
              <div className="absolute top-2 left-2 z-10">
                <DeepfakeBanner isDeepfake={post.image_deepfake_results?.[index] ?? null} />
              </div>
              <img
                src={img}
                className={`w-full h-48 object-cover rounded-lg ${
                  post.image_urls.length === 1 && "h-auto"
                }`}
                alt=""
              />
            </div>
          ))}
        </div>
      )}

      {/* actions */}
      <div className="flex items-center gap-4 text-gray-600 text-sm pt-2 border-t border-gray-300">
        <div className="flex items-center gap-1">
          <Heart
            className={`w-4 h-4 cursor-pointer ${
              currentUser && likes.includes(currentUser._id) && "text-red-500 fill-red-500"
            }`}
            onClick={handleLike}
          />
          <span>{likes.length}</span>
        </div>

        <div className="flex items-center gap-1">
          <MessageCircle className="w-4 h-4" />
          <span>{12}</span>
        </div>

        <div className="flex items-center gap-1">
          <Share2 className="w-4 h-4" />
          <span>{7}</span>
        </div>
      </div>
    </div>
  );
};

export default PostCard;
