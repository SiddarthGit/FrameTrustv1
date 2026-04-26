import React, { useEffect, useRef, useState, useCallback } from 'react'
import { ImageIcon, SendHorizonal } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { useAuth } from '@clerk/clerk-react'
import { useCurrentUser } from '../context/UserContext'

const ChatBox = () => {
  const { userId: chatUserId } = useParams()
  const { currentUser } = useCurrentUser()
  const { getToken } = useAuth()
  const [chatUser, setChatUser] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [image, setImage] = useState(null)
  const messagesEndRef = useRef(null)

  const fetchChatUser = useCallback(async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/user/profiles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId: chatUserId }),
      })
      const data = await res.json()
      if (data.success) setChatUser(data.profile)
    } catch (err) {
      console.error('Failed to fetch chat user:', err)
    }
  }, [chatUserId])

  const fetchMessages = useCallback(async () => {
    try {
      const token = await getToken()
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/message/get`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ to_user_id: chatUserId }),
      })
      const data = await res.json()
      if (data.success) setMessages(data.messages)
    } catch (err) {
      console.error('Failed to fetch messages:', err)
    }
  }, [chatUserId, getToken])

  // SSE for real-time incoming messages
  useEffect(() => {
    if (!currentUser) return
    const es = new EventSource(`${import.meta.env.VITE_BACKEND_URL}/api/message/${currentUser._id}`)
    es.onmessage = (e) => {
      const msg = JSON.parse(e.data)
      const senderId = msg.from_user_id?._id || msg.from_user_id
      if (senderId === chatUserId) {
        setMessages((prev) => [...prev, msg])
      }
    }
    return () => es.close()
  }, [currentUser, chatUserId])

  useEffect(() => {
    fetchChatUser()
    fetchMessages()
  }, [fetchChatUser, fetchMessages])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    if (!text.trim() && !image) return
    const token = await getToken()
    const formData = new FormData()
    formData.append('to_user_id', chatUserId)
    if (text.trim()) formData.append('text', text)
    if (image) formData.append('image', image)

    const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/message/send`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    })
    const data = await res.json()
    if (data.success) {
      setMessages((prev) => [...prev, data.message])
      setText('')
      setImage(null)
    }
  }

  return chatUser ? (
    <div className='flex flex-col h-screen'>
      <div className='flex items-center gap-2 p-2 md:px-10 xl:pl-42 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-300'>
        <img src={chatUser.profile_picture} alt="" className='size-8 rounded-full'/>
        <div>
          <p className='font-medium'>{chatUser.full_name}</p>
          <p className='text-sm text-gray-500 -mt-1.5'>@{chatUser.username}</p>
        </div>
      </div>

      <div className='p-5 md:px-10 h-full overflow-y-scroll'>
        <div className='space-y-4 max-w-4xl mx-auto'>
          {[...messages].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)).map((message, index) => {
            const sentByMe = (message.from_user_id?._id || message.from_user_id) === currentUser?._id
            return (
              <div key={index} className={`flex flex-col ${sentByMe ? 'items-end' : 'items-start'}`}>
                <div className={`p-2 text-sm max-w-sm bg-white text-slate-700 rounded-lg shadow ${sentByMe ? 'rounded-br-none' : 'rounded-bl-none'}`}>
                  {message.message_type === 'image' && (
                    <img src={message.media_url} className='w-full max-w-sm rounded-lg mb-1' alt="" />
                  )}
                  <p>{message.text}</p>
                </div>
              </div>
            )
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className='px-4'>
        <div className='flex items-center gap-3 pl-5 p-1.5 bg-white w-full max-w-xl mx-auto border border-gray-200 shadow rounded-full mb-5'>
          <input
            type="text"
            className='flex-1 outline-none text-slate-700'
            placeholder='Type a message...'
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            onChange={(e) => setText(e.target.value)}
            value={text}
          />
          <label htmlFor="image">
            {image
              ? <img src={URL.createObjectURL(image)} alt="" className='h-8 rounded'/>
              : <ImageIcon className='size-7 text-gray-400 cursor-pointer'/>
            }
            <input type="file" id='image' accept='image/*' hidden onChange={(e) => setImage(e.target.files[0])}/>
          </label>
          <button onClick={sendMessage} className='bg-gradient-to-br from-indigo-500 to-purple-600 hover:from-indigo-700 hover:to-purple-800 active:scale-95 cursor-pointer text-white p-2 rounded-full'>
            <SendHorizonal size={18}/>
          </button>
        </div>
      </div>
    </div>
  ) : null
}

export default ChatBox
