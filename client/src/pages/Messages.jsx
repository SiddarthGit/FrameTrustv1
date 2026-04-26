import React, { useState, useEffect, useCallback } from "react";
import { Eye, MessageSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";

const Messages = () => {
  const navigate = useNavigate();
  const { getToken } = useAuth();
  const [connections, setConnections] = useState([]);

  const fetchConnections = useCallback(async () => {
    try {
      const token = await getToken();
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/user/connections`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data.success) setConnections(data.connections);
    } catch (err) {
      console.error('Failed to fetch connections:', err);
    }
  }, [getToken]);

  useEffect(() => { fetchConnections() }, [fetchConnections]);

  return (
    <div className='min-h-screen relative bg-slate-50'>
      <div className='max-w-6xl mx-auto p-3'></div>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold text-slate-900 mb-2'>Messages</h1>
        <p className='text-slate-600'>Talk to your friends and family</p>
      </div>

      <div className="flex flex-col gap-3">
        {connections.map((user) => (
          <div key={user._id} className="max-w-xl flex flex-wrap gap-5 p-6 bg-white shadow rounded-md">
            <img src={user.profile_picture} alt="" className="rounded-full size-12 mx-auto"/>
            <div className="flex-1">
              <p className="font-medium text-slate-700">{user.full_name}</p>
              <p className="text-slate-500">@{user.username}</p>
              <p className="text-sm text-gray-600">{user.bio}</p>
            </div>
            <div className="flex flex-col gap-2 mt-4">
              <button onClick={() => navigate(`/messages/${user._id}`)} className="size-10 flex items-center justify-center text-sm rounded bg-slate-100 hover:bg-slate-200 text-slate-800 active:scale-95 transition cursor-pointer gap-1">
                <MessageSquare className="w-4 h-4" />
              </button>
              <button onClick={() => navigate(`/profile/${user._id}`)} className="size-10 flex items-center justify-center text-sm rounded bg-slate-100 hover:bg-slate-200 text-slate-800 active:scale-95 transition cursor-pointer">
                <Eye className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Messages;
