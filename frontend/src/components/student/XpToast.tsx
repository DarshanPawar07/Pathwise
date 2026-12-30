import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { NewlyEarned } from "@/types";

interface XpToastProps { items: NewlyEarned[]; onDismiss: () => void; }

export function XpToast({ items, onDismiss }: XpToastProps) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (!items.length) return;
    const t = setTimeout(() => { setVisible(false); setTimeout(onDismiss, 300); }, 4000);
    return () => clearTimeout(t);
  }, [items, onDismiss]);
  if (!items.length) return null;
  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999,
      display: "flex", flexDirection: "column", gap: 8, maxWidth: 320,
      transform: visible ? "translateY(0)" : "translateY(calc(100% + 24px))",
      opacity: visible ? 1 : 0, transition: "transform 0.3s ease, opacity 0.3s ease" }}>
      {items.map((item, i) => (
        <div key={i} style={{ background: "hsl(var(--card))", borderRadius: 14,
          border: item.type === "badge" ? "1px solid rgba(245,158,11,0.4)" : "1px solid rgba(79,53,232,0.4)",
          padding: "14px 16px", display: "flex", alignItems: "center", gap: 12,
          boxShadow: "0 8px 32px rgba(0,0,0,0.12)" }}>
          <div style={{ fontSize: 28, flexShrink: 0 }}>{item.iconEmoji}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: "0.65rem", fontWeight: 700, textTransform: "uppercase",
              color: item.type === "badge" ? "#f59e0b" : "#4f35e8", marginBottom: 2 }}>
              {item.type === "badge" ? `🏅 ${item.rarity} Badge Unlocked` : "⭐ Achievement Complete"}
            </div>
            <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: "0.9rem" }}>{item.name}</div>
          </div>
          <button onClick={() => { setVisible(false); setTimeout(onDismiss, 300); }}
            style={{ background: "none", border: "none", cursor: "pointer",
              color: "hsl(var(--muted-foreground))", padding: 4 }}>
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}