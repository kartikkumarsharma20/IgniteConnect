import { Trash2 } from 'lucide-react';

export default function MessageBubble({ message, isMine, onDelete }) {
  const msgId = message.id || message._id;
  return (
    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`group relative max-w-[78%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
          isMine
            ? 'rounded-br-sm bg-[#6415A8] text-white'
            : 'rounded-bl-sm border border-purple-100 bg-white text-[#21152D]'
        }`}
      >
        {!isMine && (
          <p className="mb-0.5 text-[11px] font-bold text-[#6415A8]">
            {message.senderId?.name}
          </p>
        )}
        <p className="whitespace-pre-wrap break-words leading-relaxed">{message.content}</p>
        <div
          className={`mt-1 flex items-center justify-end gap-2 text-[10px] ${
            isMine ? 'text-purple-200' : 'text-[#756B80]'
          }`}
        >
          <span>
            {new Date(message.createdAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
          {isMine && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(msgId)}
              className="opacity-0 transition group-hover:opacity-100"
              aria-label="Delete message"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
