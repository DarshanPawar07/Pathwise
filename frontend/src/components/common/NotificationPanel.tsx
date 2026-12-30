// ── File: frontend/src/components/common/NotificationPanel.tsx ───────────────
// Drop-in replacement for the Bell button in DashboardLayout.tsx
// Usage: replace the static <button> with <NotificationPanel />

import { useEffect, useRef, useState } from 'react';
import { Bell, Check, CheckCheck, Trash2, X, ExternalLink } from 'lucide-react';
import { notificationService, type AppNotification } from '@/services/notificationService';
import { useNavigate } from 'react-router-dom';

const TYPE_STYLES: Record<string, { bg: string; color: string; dot: string }> = {
  Info:        { bg: 'rgba(79,53,232,0.10)',  color: '#4f35e8', dot: '#4f35e8' },
  Success:     { bg: 'rgba(16,185,129,0.10)', color: '#10b981', dot: '#10b981' },
  Warning:     { bg: 'rgba(245,158,11,0.10)', color: '#f59e0b', dot: '#f59e0b' },
  Achievement: { bg: 'rgba(124,92,255,0.10)', color: '#7c5cff', dot: '#7c5cff' },
  Course:      { bg: 'rgba(6,182,212,0.10)',  color: '#06b6d4', dot: '#06b6d4' },
  Quiz:        { bg: 'rgba(249,115,22,0.10)', color: '#f97316', dot: '#f97316' },
  System:      { bg: 'rgba(100,116,139,0.10)',color: '#64748b', dot: '#64748b' },
};

const TYPE_EMOJI: Record<string, string> = {
  Info: 'ℹ️', Success: '✅', Warning: '⚠️',
  Achievement: '🏆', Course: '📚', Quiz: '📝', System: '🔔',
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 1)   return 'Just now';
  if (mins < 60)  return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

export function NotificationPanel() {
  const [open, setOpen]         = useState(false);
  const [items, setItems]       = useState<AppNotification[]>([]);
  const [unread, setUnread]     = useState(0);
  const [loading, setLoading]   = useState(false);
  const [filter, setFilter]     = useState<'all' | 'unread'>('all');
  const panelRef                = useRef<HTMLDivElement>(null);
  const navigate                = useNavigate();

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Poll unread count every 30s
  useEffect(() => {
    const load = () => notificationService.getUnreadCount().then(setUnread).catch(() => {});
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  // Load notifications when panel opens
  useEffect(() => {
    if (!open) return;
    setLoading(true);
    notificationService.getAll(filter === 'unread')
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [open, filter]);

  const handleMarkRead = async (id: number) => {
    await notificationService.markRead(id);
    setItems(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    setUnread(prev => Math.max(0, prev - 1));
  };

  const handleMarkAllRead = async () => {
    await notificationService.markAllRead();
    setItems(prev => prev.map(n => ({ ...n, isRead: true })));
    setUnread(0);
  };

  const handleDelete = async (id: number) => {
    await notificationService.delete(id);
    setItems(prev => prev.filter(n => n.id !== id));
  };

  const handleClearRead = async () => {
    await notificationService.clearRead();
    setItems(prev => prev.filter(n => !n.isRead));
  };

  const handleClick = async (n: AppNotification) => {
    if (!n.isRead) await handleMarkRead(n.id);
    if (n.actionUrl) {
      setOpen(false);
      navigate(n.actionUrl);
    }
  };

  const displayed = filter === 'unread' ? items.filter(n => !n.isRead) : items;

  return (
    <div ref={panelRef} style={{ position: 'relative' }}>
      {/* Bell Button */}
      <button
        aria-label="Notifications"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
        style={{
          width: '38px', height: '38px', borderRadius: '10px',
          border: '1px solid hsl(var(--border))', background: open ? 'rgba(79,53,232,0.08)' : 'hsl(var(--card))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', position: 'relative', transition: 'background 0.15s',
        }}
      >
        <Bell size={16} color={open ? '#4f35e8' : 'hsl(var(--muted-foreground))'} />
        {unread > 0 && (
          <span style={{
            position: 'absolute', top: '6px', right: '6px',
            minWidth: '16px', height: '16px', padding: '0 4px',
            background: '#4f35e8', borderRadius: '999px',
            border: '1.5px solid hsl(var(--card))',
            fontSize: '9px', fontWeight: 700, color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: "'DM Sans', sans-serif",
          }}>
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {/* Panel */}
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 10px)', right: 0,
          width: 'min(380px, calc(100vw - 110px))', maxHeight: 'min(520px, calc(100dvh - 76px))',
          background: 'hsl(var(--card))',
          border: '1px solid hsl(var(--border))',
          borderRadius: '20px',
          boxShadow: '0 12px 48px rgba(0,0,0,0.12)',
          display: 'flex', flexDirection: 'column',
          zIndex: 1000, overflow: 'hidden',
          fontFamily: "'DM Sans', sans-serif",
        }}>
          {/* Header */}
          <div style={{
            padding: '16px 20px 12px',
            borderBottom: '1px solid hsl(var(--border))',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div>
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: '16px', fontWeight: 700, margin: 0 }}>
                Notifications
              </h3>
              {unread > 0 && (
                <p style={{ fontSize: '12px', color: '#4f35e8', margin: '2px 0 0', fontWeight: 500 }}>
                  {unread} unread
                </p>
              )}
            </div>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              {unread > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  title="Mark all as read"
                  style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '5px 10px', borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'transparent', fontSize: '11px', fontWeight: 600, color: '#4f35e8', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
                >
                  <CheckCheck size={11} /> All read
                </button>
              )}
              <button
                onClick={() => setOpen(false)}
                style={{ width: '28px', height: '28px', borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <X size={13} color="hsl(var(--muted-foreground))" />
              </button>
            </div>
          </div>

          {/* Filter tabs */}
          <div style={{ display: 'flex', gap: '4px', padding: '10px 16px 0', borderBottom: '1px solid hsl(var(--border))', paddingBottom: '10px' }}>
            {(['all', 'unread'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  padding: '5px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer',
                  background: filter === f ? '#4f35e8' : 'transparent',
                  color: filter === f ? '#fff' : 'hsl(var(--muted-foreground))',
                  fontSize: '12px', fontWeight: 600, fontFamily: "'DM Sans', sans-serif",
                }}
              >
                {f === 'all' ? 'All' : `Unread${unread > 0 ? ` (${unread})` : ''}`}
              </button>
            ))}
          </div>

          {/* List */}
          <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
            {loading ? (
              <div style={{ padding: '32px', textAlign: 'center', color: 'hsl(var(--muted-foreground))', fontSize: '13px' }}>
                Loading...
              </div>
            ) : displayed.length === 0 ? (
              <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>🔔</div>
                <p style={{ fontWeight: 600, fontSize: '14px', margin: '0 0 4px' }}>
                  {filter === 'unread' ? 'All caught up!' : 'No notifications'}
                </p>
                <p style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))', margin: 0 }}>
                  {filter === 'unread' ? 'No unread notifications.' : "You're all clear for now."}
                </p>
              </div>
            ) : (
              displayed.map(n => {
                const style = TYPE_STYLES[n.type] ?? TYPE_STYLES.Info;
                return (
                  <div
                    key={n.id}
                    onClick={() => handleClick(n)}
                    style={{
                      display: 'flex', gap: '12px', padding: '14px 16px',
                      borderBottom: '1px solid hsl(var(--border))',
                      background: n.isRead ? 'transparent' : 'rgba(79,53,232,0.03)',
                      cursor: n.actionUrl ? 'pointer' : 'default',
                      transition: 'background 0.1s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'hsl(var(--muted))')}
                    onMouseLeave={e => (e.currentTarget.style.background = n.isRead ? 'transparent' : 'rgba(79,53,232,0.03)')}
                  >
                    {/* Icon */}
                    <div style={{
                      width: '38px', height: '38px', borderRadius: '10px',
                      background: style.bg, display: 'flex', alignItems: 'center',
                      justifyContent: 'center', flexShrink: 0, fontSize: '16px',
                    }}>
                      {TYPE_EMOJI[n.type] ?? '🔔'}
                    </div>

                    {/* Content */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
                        <p style={{
                          fontSize: '13px', fontWeight: n.isRead ? 500 : 700,
                          margin: 0, color: 'hsl(var(--foreground))',
                          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                        }}>
                          {n.title}
                        </p>
                        {!n.isRead && (
                          <span style={{
                            width: '7px', height: '7px', borderRadius: '50%',
                            background: style.dot, flexShrink: 0, marginTop: '4px',
                          }} />
                        )}
                      </div>
                      <p style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))', margin: '3px 0 6px', lineHeight: 1.4 }}>
                        {n.message}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '11px', color: 'hsl(var(--muted-foreground))' }}>
                          {timeAgo(n.createdAt)}
                        </span>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          {n.actionUrl && (
                            <span style={{ fontSize: '11px', color: '#4f35e8', display: 'flex', alignItems: 'center', gap: '2px', fontWeight: 600 }}>
                              <ExternalLink size={9} /> View
                            </span>
                          )}
                          {!n.isRead && (
                            <button
                              onClick={e => { e.stopPropagation(); handleMarkRead(n.id); }}
                              title="Mark as read"
                              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0 4px', color: 'hsl(var(--muted-foreground))' }}
                            >
                              <Check size={12} />
                            </button>
                          )}
                          <button
                            onClick={e => { e.stopPropagation(); handleDelete(n.id); }}
                            title="Delete"
                            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0 4px', color: 'hsl(var(--muted-foreground))' }}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          {displayed.some(n => n.isRead) && (
            <div style={{ padding: '10px 16px', borderTop: '1px solid hsl(var(--border))', textAlign: 'center' }}>
              <button
                onClick={handleClearRead}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px', color: 'hsl(var(--muted-foreground))', fontFamily: "'DM Sans', sans-serif", fontWeight: 500 }}
              >
                Clear read notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationPanel;