import { Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useLanguage } from "@/components/language/language-provider";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from "@/lib/product/hooks";
import type { NotificationRecord } from "@/lib/product/types";
import { workspaceCopy } from "./workspace-copy";

function formatNotification(
  t: (typeof workspaceCopy)["ar"]["notifications"],
  item: NotificationRecord,
): string {
  const template = t.types[item.type];
  return template
    .replace("{actor}", item.actor_name ?? t.fallbackActor)
    .replace("{project}", item.project_title ?? t.fallbackProject);
}

export function NotificationsMenu({ onOpen }: { onOpen: (item: NotificationRecord) => void }) {
  const { language } = useLanguage();
  const t = workspaceCopy[language].notifications;
  const notifications = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  const items = notifications.data?.ok ? notifications.data.data : [];
  const unread = items.filter((item) => !item.read).length;

  function handleClick(item: NotificationRecord) {
    if (!item.read) markRead.mutate(item.id);
    onOpen(item);
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          aria-label={`${t.title}${unread ? ` (${unread})` : ""}`}
          className="ws-notif-trigger"
        >
          <Bell size={16} />
          {unread > 0 && <span className="ws-badge">{unread > 99 ? "99+" : unread}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="ws-notif-panel"
        dir={language === "ar" ? "rtl" : "ltr"}
        align="end"
      >
        <div className="ws-notif-head">
          <strong>{t.title}</strong>
          {unread > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => markAll.mutate()}
              disabled={markAll.isPending}
            >
              <CheckCheck size={14} />
              {t.markAll}
            </Button>
          )}
        </div>
        {items.length === 0 ? (
          <p className="ws-muted">{t.empty}</p>
        ) : (
          <ul className="ws-notif-list">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`ws-notif-item ${item.read ? "" : "is-unread"}`}
                  onClick={() => handleClick(item)}
                >
                  {!item.read && <span className="ws-notif-dot" aria-label={t.unread} />}
                  <span>{formatNotification(t, item)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
