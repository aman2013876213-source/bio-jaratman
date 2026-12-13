"use client";

import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, Bot, Sparkles, User, Headset, ToggleLeft, ToggleRight } from "lucide-react";
import { getAdminRooms, getSupportMessages, sendAdminMessage, toggleAiSupport } from "@/actions/support";

interface Room {
    id: string;
    aiEnabled: boolean;
    createdAt: Date;
    updatedAt: Date;
    user: {
        name: string;
        email: string;
        imageUrl: string | null;
    };
    lastMessage: {
        content: string;
        createdAt: Date;
        sender: string;
    } | null;
}

interface Message {
    id: string;
    sender: string;
    content: string;
    createdAt: Date;
}

export default function AdminSupportConsole() {
    const [rooms, setRooms] = useState<Room[]>([]);
    const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [isLoadingRooms, setIsLoadingRooms] = useState(true);
    const [isLoadingMessages, setIsLoadingMessages] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);

    const activeRoom = rooms.find(r => r.id === selectedRoomId);

    // Load support rooms
    const loadRooms = async (showLoading = false) => {
        if (showLoading) setIsLoadingRooms(true);
        const res = await getAdminRooms();
        if (res.success && res.rooms) {
            setRooms(res.rooms as any);
        }
        if (showLoading) setIsLoadingRooms(false);
    };

    useEffect(() => {
        loadRooms(true);
    }, []);

    // Scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // Load messages when room is selected
    useEffect(() => {
        if (!selectedRoomId) return;
        const roomId = selectedRoomId;
        
        async function loadMessages() {
            setIsLoadingMessages(true);
            const res = await getSupportMessages(roomId);
            if (res.success && res.messages) {
                setMessages(res.messages as any);
            }
            setIsLoadingMessages(false);
        }
        loadMessages();
    }, [selectedRoomId]);

    // Poll for new rooms and messages every 4 seconds
    useEffect(() => {
        const interval = setInterval(async () => {
            // Refresh list of rooms
            const roomsRes = await getAdminRooms();
            if (roomsRes.success && roomsRes.rooms) {
                setRooms(roomsRes.rooms as any);
            }

            // If a room is active, refresh its messages
            if (selectedRoomId) {
                const msgRes = await getSupportMessages(selectedRoomId);
                if (msgRes.success && msgRes.messages) {
                    setMessages(msgRes.messages as any);
                }
            }
        }, 4000);
        return () => clearInterval(interval);
    }, [selectedRoomId]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedRoomId || isSending) return;

        const content = newMessage.trim();
        setNewMessage("");
        setIsSending(true);

        // Optimistically add message
        const tempId = Math.random().toString();
        const optimisticMsg: Message = {
            id: tempId,
            sender: "ADMIN",
            content: content,
            createdAt: new Date()
        };
        setMessages(prev => [...prev, optimisticMsg]);

        // Send message
        const res = await sendAdminMessage(selectedRoomId, content);
        if (res.success) {
            const msgRes = await getSupportMessages(selectedRoomId);
            if (msgRes.success && msgRes.messages) {
                setMessages(msgRes.messages as any);
            }
            loadRooms(); // refresh last message on sidebar
        } else {
            alert("Ката чыкты: Билдирүү жөнөтүлгөн жок.");
        }
        setIsSending(false);
    };

    const handleToggleAi = async (roomId: string, currentEnabled: boolean) => {
        const res = await toggleAiSupport(roomId, !currentEnabled);
        if (res.success) {
            // Update room in state
            setRooms(prev => prev.map(r => r.id === roomId ? { ...r, aiEnabled: res.aiEnabled || false } : r));
        } else {
            alert("Ката чыкты: AI жөндөөсүн өзгөртүү мүмкүн болбоду.");
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch h-[600px]">
            {/* Sidebar: Rooms List */}
            <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-full">
                <div className="p-5 border-b border-slate-100 flex items-center gap-2">
                    <Headset className="text-emerald-500 shrink-0" size={20} />
                    <h2 className="font-black text-slate-800 text-sm">Окуучулардын билдирүүлөрү</h2>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
                    {isLoadingRooms ? (
                        <div className="h-full flex items-center justify-center p-8">
                            <div className="w-6 h-6 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : rooms.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400">
                            <MessageSquare size={32} className="text-slate-200 mb-2" />
                            <p className="text-xs font-bold">Азырынча чаттар жок</p>
                        </div>
                    ) : (
                        rooms.map((room) => {
                            const isSelected = room.id === selectedRoomId;
                            return (
                                <button
                                    key={room.id}
                                    onClick={() => setSelectedRoomId(room.id)}
                                    className={`w-full p-4 text-left flex items-start gap-3 transition-colors ${
                                        isSelected ? 'bg-slate-50 border-l-4 border-emerald-500' : 'hover:bg-slate-50/50'
                                    }`}
                                >
                                    {room.user.imageUrl ? (
                                        <img 
                                            src={room.user.imageUrl} 
                                            alt={room.user.name} 
                                            className="w-10 h-10 rounded-full border border-slate-100 shrink-0 object-cover"
                                        />
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center font-bold text-sm shrink-0 uppercase border border-slate-100">
                                            {room.user.name.charAt(0)}
                                        </div>
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start gap-1">
                                            <p className="font-extrabold text-xs text-slate-800 truncate">{room.user.name}</p>
                                            {room.aiEnabled && (
                                                <span className="shrink-0 text-[8px] font-black bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                                                    AI ON
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-[10px] text-slate-400 font-medium truncate mt-0.5">{room.user.email}</p>
                                        <p className="text-xs text-slate-500 font-bold truncate mt-2">
                                            {room.lastMessage 
                                                ? `${room.lastMessage.sender === "ADMIN" ? "Сиз: " : room.lastMessage.sender === "AI" ? "AI: " : ""}${room.lastMessage.content}`
                                                : "Жаңы чат бөлмөсү"
                                            }
                                        </p>
                                    </div>
                                </button>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Chat Box Panel */}
            <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden flex flex-col h-full">
                {activeRoom ? (
                    <React.Fragment>
                        {/* Active Room Header */}
                        <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-white shrink-0">
                            <div className="flex items-center gap-3">
                                {activeRoom.user.imageUrl ? (
                                    <img 
                                        src={activeRoom.user.imageUrl} 
                                        alt={activeRoom.user.name} 
                                        className="w-10 h-10 rounded-full border border-slate-800 object-cover"
                                    />
                                ) : (
                                    <div className="w-10 h-10 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center font-bold text-sm uppercase">
                                        {activeRoom.user.name.charAt(0)}
                                    </div>
                                )}
                                <div>
                                    <h3 className="text-sm font-black tracking-tight">{activeRoom.user.name}</h3>
                                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">{activeRoom.user.email}</p>
                                </div>
                            </div>

                            {/* AI Reply Toggle */}
                            <button
                                onClick={() => handleToggleAi(activeRoom.id, activeRoom.aiEnabled)}
                                className="flex items-center gap-2 hover:opacity-85 transition-opacity bg-slate-800/80 px-4 py-2 rounded-2xl border border-slate-800"
                            >
                                <Bot size={16} className={activeRoom.aiEnabled ? 'text-purple-400' : 'text-slate-400'} />
                                <span className="text-[10px] font-black uppercase tracking-wider text-slate-300">
                                    AI Жардамчы жооп берсин
                                </span>
                                {activeRoom.aiEnabled ? (
                                    <ToggleRight className="text-purple-400" size={24} />
                                ) : (
                                    <ToggleLeft className="text-slate-500" size={24} />
                                )}
                            </button>
                        </div>

                        {/* Message Stream */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
                            {isLoadingMessages ? (
                                <div className="h-full flex items-center justify-center">
                                    <div className="w-6 h-6 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                                </div>
                            ) : messages.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-center text-slate-400">
                                    <MessageSquare size={32} className="text-slate-200 mb-2" />
                                    <p className="text-xs font-bold">Билдирүүлөр жок</p>
                                </div>
                            ) : (
                                messages.map((msg) => {
                                    const isAdminMsg = msg.sender === "ADMIN";
                                    const isAi = msg.sender === "AI";
                                    
                                    return (
                                        <div 
                                            key={msg.id}
                                            className={`flex ${isAdminMsg ? 'justify-end' : 'justify-start'}`}
                                        >
                                            <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm font-medium shadow-sm ${
                                                isAdminMsg 
                                                    ? 'bg-emerald-600 text-white rounded-tr-none' 
                                                    : isAi 
                                                        ? 'bg-purple-100 text-purple-950 border border-purple-200 rounded-tl-none'
                                                        : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
                                            }`}>
                                                {/* Header labels */}
                                                {isAi && (
                                                    <div className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-purple-700 mb-1">
                                                        <Sparkles size={10} /> AI Жардамчы
                                                    </div>
                                                )}
                                                {!isAdminMsg && !isAi && (
                                                    <div className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1">
                                                        <User size={10} /> Окуучу
                                                    </div>
                                                )}
                                                
                                                <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                                                
                                                <span className={`text-[8px] block text-right mt-1.5 ${isAdminMsg ? 'text-emerald-100' : 'text-slate-400'}`}>
                                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Send Form */}
                        <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-100 flex gap-2 shrink-0">
                            <input 
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Окуучуга билдирүү жазыңыз..."
                                disabled={isSending || isLoadingMessages}
                                className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50 text-sm"
                            />
                            <button
                                type="submit"
                                disabled={isSending || isLoadingMessages || !newMessage.trim()}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white w-12 h-12 rounded-xl flex items-center justify-center transition-colors shrink-0 disabled:opacity-50"
                            >
                                <Send size={18} />
                            </button>
                        </form>
                    </React.Fragment>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-400">
                        <Headset size={48} className="text-slate-200 mb-4 animate-bounce" />
                        <h3 className="font-black text-slate-700 text-sm">Колдоо Консолуна Кош Келиңиз</h3>
                        <p className="text-xs text-slate-400 mt-1 max-w-xs">Сол тараптан окуучуну тандап, маекти баштаңыз. AI которгучу аркылуу чатты ботко өткөрүп берсеңиз болот.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
