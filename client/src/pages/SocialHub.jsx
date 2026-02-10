import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, UserPlus, UserMinus, MessageSquare, Search, Send,
  CheckCircle, XCircle, Clock, MoreVertical, Crown, Heart,
  TrendingUp, Award, Calendar, MapPin, Mail, Phone, Globe,
  ThumbsUp, Smile, Paperclip, Image as ImageIcon
} from 'lucide-react';
import { socialAPI } from '../api';
import { cn } from '../lib/utils';
import { extractArray } from '../utils/apiResponse';

/**
 * Social Hub Page - Social features for EduQuest
 * Features:
 * - Friends list with online status
 * - Friend request management
 * - User search and discovery
 * - Private messaging
 * - User profiles
 * - Social stats
 */
export function SocialHub({ user, onNavigate, onLogout }) {
  const [friends, setFriends] = useState([]);
  const [friendRequests, setFriendRequests] = useState([]);
  const [messages, setMessages] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedTab, setSelectedTab] = useState('friends'); // friends, requests, messages, search
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [sendingMessage, setSendingMessage] = useState(false);

  // Fetch data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [friendsRes, requestsRes] = await Promise.all([
          socialAPI.getFriends(),
          socialAPI.getFriendRequests(),
        ]);

        const friendsData = extractArray(friendsRes);
        const requestsData = extractArray(requestsRes);

        setFriends(friendsData);
        setFriendRequests(requestsData);
      } catch (error) {
        console.error('Failed to fetch social data:', error);
        setFriends([]);
        setFriendRequests([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Fetch messages when friend is selected
  useEffect(() => {
    if (selectedFriend) {
      const fetchMessages = async () => {
        try {
          const res = await socialAPI.getMessages({ userId: selectedFriend.id });
          const messagesData = extractArray(res);
          setMessages(messagesData);
          setSelectedTab('messages');
        } catch (error) {
          console.error('Failed to fetch messages:', error);
        }
      };

      fetchMessages();
    }
  }, [selectedFriend]);

  // Search users
  const handleSearch = async (query) => {
    setSearchQuery(query);

    if (query.length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      const res = await socialAPI.searchUsers(query);
      const results = extractArray(res);
      // Filter out current user and existing friends
      const filtered = results.filter(
        u => u.id !== user.id && !friends.some(f => f.id === u.id)
      );
      setSearchResults(filtered);
    } catch (error) {
      console.error('Failed to search users:', error);
    }
  };

  // Send friend request
  const sendFriendRequest = async (userId) => {
    try {
      await socialAPI.sendFriendRequest(userId);
      setSearchResults(prev => prev.filter(u => u.id !== userId));
    } catch (error) {
      console.error('Failed to send friend request:', error);
    }
  };

  // Accept friend request
  const acceptFriendRequest = async (requestId) => {
    try {
      await socialAPI.acceptFriendRequest(requestId);
      setFriendRequests(prev => prev.filter(r => r.id !== requestId));
      // Refetch friends list
      const res = await socialAPI.getFriends();
      setFriends(extractArray(res));
    } catch (error) {
      console.error('Failed to accept friend request:', error);
    }
  };

  // Reject/remove friend
  const removeFriend = async (userId) => {
    try {
      await socialAPI.removeFriend(userId);
      setFriends(prev => prev.filter(f => f.id !== userId));
      if (selectedFriend?.id === userId) {
        setSelectedFriend(null);
        setMessages([]);
      }
    } catch (error) {
      console.error('Failed to remove friend:', error);
    }
  };

  // Send message
  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedFriend) return;

    try {
      setSendingMessage(true);
      await socialAPI.sendMessage({
        recipientId: selectedFriend.id,
        content: newMessage,
      });

      // Add message to local state
      const tempMessage = {
        id: `temp-${Date.now()}`,
        senderId: user.id,
        recipientId: selectedFriend.id,
        content: newMessage,
        createdAt: new Date().toISOString(),
      };

      setMessages(prev => [...prev, tempMessage]);
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setSendingMessage(false);
    }
  };

  // Get online status indicator
  const getOnlineStatus = (lastLogin) => {
    if (!lastLogin) return 'offline';
    const diff = Date.now() - new Date(lastLogin).getTime();
    const minutes = Math.floor(diff / 60000);

    if (minutes < 5) return { status: 'online', color: 'bg-green-500', text: 'Online' };
    if (minutes < 60) return { status: 'away', color: 'bg-yellow-500', text: 'Away' };
    return { status: 'offline', color: 'bg-gray-500', text: 'Offline' };
  };

  // Calculate stats
  const stats = {
    totalFriends: friends.length,
    onlineFriends: friends.filter(f => {
      const status = getOnlineStatus(f.lastLogin);
      return status.status === 'online';
    }).length,
    pendingRequests: friendRequests.filter(r => r.status === 'pending').length,
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
          <p className="text-text-muted">Loading Social Hub...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-slate-100 bg-surface-1/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
                <Users className="w-8 h-8 text-primary" />
                Social Hub
              </h1>
              <p className="text-text-muted text-sm mt-1">Connect with other learners</p>
            </div>
            <button
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-2 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-lg transition-all border border-slate-200 interactive"
            >
              Back to Dashboard
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="glass-panel rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-text-primary">{stats.totalFriends}</p>
              <p className="text-text-muted text-xs">Friends</p>
            </div>
            <div className="glass-panel rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-green-400">{stats.onlineFriends}</p>
              <p className="text-text-muted text-xs">Online</p>
            </div>
            <div className="glass-panel rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-yellow-400">{stats.pendingRequests}</p>
              <p className="text-text-muted text-xs">Pending</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Tab Navigation */}
            <div className="glass-panel rounded-xl border border-slate-200 mb-4 overflow-hidden">
              <button
                onClick={() => { setSelectedTab('friends'); setSelectedFriend(null); }}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 transition-all",
                  selectedTab === 'friends' && !selectedFriend
                    ? "bg-primary text-white"
                    : "text-text-muted hover:text-text-primary hover:bg-slate-100"
                )}
              >
                <Users className="w-5 h-5" />
                <span className="font-medium">Friends</span>
                {stats.totalFriends > 0 && (
                  <span className="ml-auto bg-primary text-white text-xs px-2 py-0.5 rounded-full">
                    {stats.totalFriends}
                  </span>
                )}
              </button>

              <button
                onClick={() => setSelectedTab('requests')}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 transition-all",
                  selectedTab === 'requests'
                    ? "bg-primary text-white"
                    : "text-text-muted hover:text-text-primary hover:bg-slate-100"
                )}
              >
                <UserPlus className="w-5 h-5" />
                <span className="font-medium">Requests</span>
                {friendRequests.length > 0 && (
                  <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                    {friendRequests.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setSelectedTab('search')}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 transition-all",
                  selectedTab === 'search'
                    ? "bg-primary text-white"
                    : "text-text-muted hover:text-text-primary hover:bg-slate-100"
                )}
              >
                <Search className="w-5 h-5" />
                <span className="font-medium">Find People</span>
              </button>
            </div>

            {/* Friends List (Quick View) */}
            {(selectedTab === 'friends' || selectedTab === 'messages') && (
              <div className="glass-panel rounded-xl border border-slate-200 p-4">
                <h3 className="text-text-primary font-semibold mb-3 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Friends ({stats.onlineFriends}/{stats.totalFriends})
                </h3>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {friends.map((friend) => {
                    const status = getOnlineStatus(friend.lastLogin);
                    return (
                      <motion.button
                        key={friend.id}
                        onClick={() => setSelectedFriend(friend)}
                        className={cn(
                          "w-full flex items-center gap-3 p-2 rounded-lg transition-all",
                          selectedFriend?.id === friend.id
                            ? "bg-primary text-white"
                            : "hover:bg-slate-100 text-text-muted hover:text-text-primary"
                        )}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="relative">
                          <img
                            src={friend.profilePic || 'https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg'}
                            alt={friend.name}
                            className="w-10 h-10 rounded-full"
                          />
                          <div className={cn(
                            "absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-surface-1",
                            status.color
                          )} />
                        </div>
                        <div className="flex-1 text-left min-w-0">
                          <p className="font-medium truncate">{friend.name}</p>
                          <p className={cn(
                            "text-xs truncate",
                            selectedFriend?.id === friend.id ? "text-text-primary/70" : "text-text-muted"
                          )}>
                            Level {friend.level} • {status.text}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Friends List */}
            {selectedTab === 'friends' && !selectedFriend && (
              <div className="glass-panel rounded-xl border border-slate-200 p-6">
                <h2 className="text-xl font-bold text-text-primary mb-4">All Friends</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {friends.map((friend) => {
                    const status = getOnlineStatus(friend.lastLogin);
                    return (
                      <motion.div
                        key={friend.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-panel rounded-xl p-4 border border-slate-200 hover:border-primary/50 transition-all"
                      >
                        <div className="flex items-start gap-4">
                          <div className="relative">
                            <img
                              src={friend.profilePic || 'https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg'}
                              alt={friend.name}
                              className="w-16 h-16 rounded-full"
                            />
                            <div className={cn(
                              "absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-surface-1",
                              status.color
                            )} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-text-primary font-semibold truncate">{friend.name}</h3>
                              {friend.role === 'admin' && (
                                <Crown className="w-4 h-4 text-warning flex-shrink-0" />
                              )}
                            </div>
                            <p className="text-text-muted text-sm mb-2">
                              Level {friend.level} • {friend.xp} XP
                            </p>
                            <div className="flex items-center gap-2 text-xs text-text-muted">
                              <Calendar className="w-3 h-3" />
                              <span>Joined {new Date(friend.createdAt || Date.now()).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            <button
                              onClick={() => setSelectedFriend(friend)}
                              className="p-2 bg-primary hover:bg-primary-hover text-white rounded-lg transition-all interactive"
                              title="Message"
                            >
                              <MessageSquare className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => removeFriend(friend.id)}
                              className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-all interactive"
                              title="Remove Friend"
                            >
                              <UserMinus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
                {friends.length === 0 && (
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 text-text-muted mx-auto mb-4" />
                    <p className="text-text-muted">No friends yet</p>
                    <button
                      onClick={() => setSelectedTab('search')}
                      className="mt-4 px-4 py-2 bg-primary text-white rounded-lg interactive"
                    >
                      Find People
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Friend Requests */}
            {selectedTab === 'requests' && (
              <div className="glass-panel rounded-xl border border-slate-200 p-6">
                <h2 className="text-xl font-bold text-text-primary mb-4">Friend Requests</h2>
                <div className="space-y-3">
                  {friendRequests.map((request) => {
                    const requester = request.user1 || request.user2;
                    const isSender = request.user1Id === user.id;
                    return (
                      <motion.div
                        key={request.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="glass-panel rounded-xl p-4 border border-slate-200"
                      >
                        <div className="flex items-center gap-4">
                          <img
                            src={requester?.profilePic || 'https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg'}
                            alt={requester?.name}
                            className="w-14 h-14 rounded-full"
                          />
                          <div className="flex-1">
                            <h3 className="text-text-primary font-semibold">{requester?.name}</h3>
                            <p className="text-text-muted text-sm">
                              Level {requester?.level} • {requester?.xp} XP
                            </p>
                            <p className="text-text-muted text-xs mt-1">
                              {isSender ? 'Request sent' : 'Wants to be your friend'}
                            </p>
                          </div>
                          {!isSender && (
                            <div className="flex gap-2">
                              <button
                                onClick={() => acceptFriendRequest(request.id)}
                                className="px-4 py-2 bg-green-500 hover:bg-green-600 text-text-primary rounded-lg transition-all interactive flex items-center gap-2"
                              >
                                <CheckCircle className="w-4 h-4" />
                                Accept
                              </button>
                              <button
                                onClick={() => removeFriend(request.id)}
                                className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-all interactive flex items-center gap-2"
                              >
                                <XCircle className="w-4 h-4" />
                                Decline
                              </button>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
                {friendRequests.length === 0 && (
                  <div className="text-center py-12">
                    <UserPlus className="w-16 h-16 text-text-muted mx-auto mb-4" />
                    <p className="text-text-muted">No pending requests</p>
                  </div>
                )}
              </div>
            )}

            {/* User Search */}
            {selectedTab === 'search' && (
              <div className="glass-panel rounded-xl border border-slate-200 p-6">
                <h2 className="text-xl font-bold text-text-primary mb-4">Find People</h2>
                <div className="relative mb-6">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    placeholder="Search by name..."
                    className="w-full pl-10 pr-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="space-y-3">
                  {searchResults.map((foundUser) => (
                    <motion.div
                      key={foundUser.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="glass-panel rounded-xl p-4 border border-slate-200"
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={foundUser.profilePic || 'https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg'}
                          alt={foundUser.name}
                          className="w-14 h-14 rounded-full"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="text-text-primary font-semibold">{foundUser.name}</h3>
                            {foundUser.role === 'admin' && (
                              <Crown className="w-4 h-4 text-warning" />
                            )}
                          </div>
                          <p className="text-text-muted text-sm">
                            Level {foundUser.level} • {foundUser.xp} XP
                          </p>
                          <p className="text-text-muted text-xs flex items-center gap-1 mt-1">
                            <Award className="w-3 h-3" />
                            {foundUser.achievements?.length || 0} achievements
                          </p>
                        </div>
                        <button
                          onClick={() => sendFriendRequest(foundUser.id)}
                          className="px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg transition-all interactive flex items-center gap-2"
                        >
                          <UserPlus className="w-4 h-4" />
                          Add Friend
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
                {searchQuery.length >= 2 && searchResults.length === 0 && (
                  <div className="text-center py-8">
                    <Search className="w-12 h-12 text-text-muted mx-auto mb-3" />
                    <p className="text-text-muted">No users found matching "{searchQuery}"</p>
                  </div>
                )}
                {searchQuery.length < 2 && (
                  <div className="text-center py-8">
                    <Search className="w-12 h-12 text-text-muted mx-auto mb-3" />
                    <p className="text-text-muted">Type at least 2 characters to search</p>
                  </div>
                )}
              </div>
            )}

            {/* Messages */}
            {selectedTab === 'messages' && selectedFriend && (
              <div className="glass-panel rounded-xl border border-slate-200 h-[600px] flex flex-col">
                {/* Messages Header */}
                <div className="p-4 border-b border-slate-200 flex items-center gap-3">
                  <button
                    onClick={() => setSelectedFriend(null)}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-all"
                  >
                    <XCircle className="w-5 h-5 text-text-muted" />
                  </button>
                  <img
                    src={selectedFriend.profilePic || 'https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg'}
                    alt={selectedFriend.name}
                    className="w-10 h-10 rounded-full"
                  />
                  <div className="flex-1">
                    <h3 className="text-text-primary font-semibold">{selectedFriend.name}</h3>
                    <p className="text-text-muted text-xs">Level {selectedFriend.level}</p>
                  </div>
                </div>

                {/* Messages List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.map((msg) => {
                    const isSent = msg.senderId === user.id;
                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={cn(
                          "flex max-w-[70%]",
                          isSent ? "ml-auto" : "mr-auto"
                        )}
                      >
                        <div className={cn(
                          "rounded-2xl px-4 py-2",
                          isSent
                            ? "bg-primary text-white rounded-br-sm"
                            : "bg-surface-1 text-text-muted rounded-bl-sm"
                        )}>
                          <p>{msg.content}</p>
                          <p className={cn(
                            "text-xs mt-1",
                            isSent ? "text-text-primary/60" : "text-text-muted/60"
                          )}>
                            {new Date(msg.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                  {messages.length === 0 && (
                    <div className="text-center py-12">
                      <MessageSquare className="w-12 h-12 text-text-muted mx-auto mb-3" />
                      <p className="text-text-muted">Start a conversation with {selectedFriend.name}</p>
                    </div>
                  )}
                </div>

                {/* Message Input */}
                <div className="p-4 border-t border-slate-200">
                  <div className="flex gap-2">
                    <button className="p-2 text-text-muted hover:text-text-primary transition-all">
                      <Smile className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-text-muted hover:text-text-primary transition-all">
                      <ImageIcon className="w-5 h-5" />
                    </button>
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                      placeholder="Type a message..."
                      className="flex-1 px-4 py-2 bg-surface-1 border border-slate-200 rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-primary"
                    />
                    <button
                      onClick={sendMessage}
                      disabled={!newMessage.trim() || sendingMessage}
                      className={cn(
                        "p-2 rounded-xl transition-all",
                        newMessage.trim()
                          ? "bg-primary text-white hover:bg-primary-hover"
                          : "bg-surface-1 text-text-muted cursor-not-allowed"
                      )}
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SocialHub;
