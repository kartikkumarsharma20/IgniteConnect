import Avatar from '../common/Avatar';

export default function ConversationList({
  conversations,
  selectedId,
  onSelect,
  currentUserId,
  onlineUserIds = [],
}) {
  return (
    <div className="divide-y divide-purple-50">
      {conversations.map((conv) => {
        const cid = conv.id || conv._id;
        const isTeam = conv.type === 'TEAM';
        const other = !isTeam
          ? conv.participants?.find((p) => (p.id || p._id) !== currentUserId)
          : null;
        const title = isTeam
          ? conv.teamId?.name || 'Team Chat'
          : other?.name || 'Direct Message';
        const isOnline = other && onlineUserIds.includes(other.id || other._id);

        return (
          <button
            key={cid}
            type="button"
            onClick={() => onSelect(conv)}
            className={`flex w-full items-center gap-3 px-4 py-3 text-left transition ${
              selectedId === cid ? 'bg-[#F3EAFE]' : 'hover:bg-purple-50/50'
            }`}
          >
            <div className="relative">
              <Avatar name={title} src={other?.profileImage} size="md" />
              {isOnline && (
                <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-[#1F9D55]" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-bold text-[#21152D]">{title}</p>
                {conv.lastMessageAt && (
                  <span className="shrink-0 text-[11px] text-[#756B80]">
                    {new Date(conv.lastMessageAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                )}
              </div>
              <p className="mt-0.5 truncate text-xs text-[#756B80]">
                {conv.lastMessage || (isTeam ? 'Team channel' : 'Start chatting...')}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
