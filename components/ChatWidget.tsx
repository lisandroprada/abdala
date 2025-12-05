import React, { useState, useRef, useEffect } from 'react';
import { sendChatMessage } from '../services/geminiService';

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'bot';
}

interface ChatWidgetProps {
    contextData: any;
}

const ChatWidget: React.FC<ChatWidgetProps> = ({ contextData }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { id: '1', text: 'Hola, soy tu asistente técnico para la Vivienda Abdala. ¿En qué puedo ayudarte?', sender: 'bot' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (isOpen) scrollToBottom();
    }, [messages, isOpen]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg: Message = { id: Date.now().toString(), text: input, sender: 'user' };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        const response = await sendChatMessage(userMsg.text, contextData);
        
        const botMsg: Message = { id: (Date.now() + 1).toString(), text: response, sender: 'bot' };
        setMessages(prev => [...prev, botMsg]);
        setLoading(false);
    };

    return (
        <>
            {/* Floating Button */}
            <button 
                onClick={() => setIsOpen(true)}
                className={`fixed bottom-6 right-6 w-14 h-14 bg-propietas-dark text-white rounded-full shadow-xl flex items-center justify-center hover:bg-blue-900 transition-transform hover:scale-105 z-40 ${isOpen ? 'hidden' : 'flex'}`}
            >
                <i className="ph ph-chat-teardrop-text text-2xl"></i>
            </button>

            {/* Widget */}
            <div className={`fixed bottom-6 right-6 w-80 md:w-96 h-[500px] bg-white rounded-2xl shadow-2xl flex flex-col z-50 transition-transform duration-300 transform ${isOpen ? 'translate-y-0 opacity-100' : 'translate-y-[120%] opacity-0'}`}>
                {/* Header */}
                <div 
                    className="bg-gradient-to-r from-propietas-dark to-blue-800 text-white p-4 rounded-t-2xl flex justify-between items-center cursor-pointer"
                    onClick={() => setIsOpen(false)}
                >
                    <div className="flex items-center gap-2">
                        <i className="ph ph-robot text-xl"></i>
                        <span className="font-bold text-sm">Asistente Propietas</span>
                    </div>
                    <i className="ph ph-caret-down"></i>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-3">
                    {messages.map(msg => (
                        <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] p-3 rounded-lg text-sm ${
                                msg.sender === 'user' 
                                ? 'bg-propietas-dark text-white rounded-br-none' 
                                : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none shadow-sm'
                            }`}>
                                {msg.text}
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="flex justify-start">
                            <div className="bg-white p-3 rounded-lg rounded-bl-none shadow-sm border border-gray-200">
                                <i className="ph ph-dots-three animate-pulse text-gray-400 text-xl"></i>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-3 bg-white border-t border-gray-200 rounded-b-2xl">
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-propietas-light focus:ring-1 focus:ring-propietas-light"
                            placeholder="Escribe tu consulta..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            disabled={loading}
                        />
                        <button 
                            onClick={handleSend}
                            disabled={loading}
                            className="bg-propietas-light text-white p-2 rounded-lg hover:bg-cyan-600 disabled:opacity-50 transition"
                        >
                            <i className="ph ph-paper-plane-right text-lg"></i>
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ChatWidget;