import { useState, type FormEvent } from "react";
import { Send, UserMinus } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Language } from "@/components/landing/content";
import {
  useProductSession,
  useProjectMessages,
  useRemoveMember,
  useSendProjectMessage,
  useUpdateMemberTitle,
} from "@/lib/product/hooks";
import type { ProjectMemberInfo } from "@/lib/product/types";
import { workspaceCopy } from "./workspace-copy";

export function ProjectTeamPanel({
  projectId,
  members,
  isOwner,
  language,
}: {
  projectId: string;
  members: ProjectMemberInfo[];
  isOwner: boolean;
  language: Language;
}) {
  const copy = workspaceCopy[language];
  const t = copy.team;
  const m = copy.messages;
  const confirm = copy.confirm;
  const toasts = copy.toasts;
  const { userId } = useProductSession();
  const messages = useProjectMessages(projectId);
  const sendMessage = useSendProjectMessage();
  const removeMember = useRemoveMember();
  const updateTitle = useUpdateMemberTitle();

  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleDraft, setTitleDraft] = useState("");
  const [removeTarget, setRemoveTarget] = useState<ProjectMemberInfo | null>(null);
  const [messageError, setMessageError] = useState<string | null>(null);

  const messageList = messages.data?.ok ? messages.data.data : [];

  function submitMessage(event: FormEvent) {
    event.preventDefault();
    const body = draft.trim();
    if (!body) {
      setMessageError(m.emptyMessage);
      return;
    }
    if (body.length > 1000) {
      setMessageError(m.tooLong);
      return;
    }
    setMessageError(null);
    sendMessage.mutate(
      { projectId, body },
      {
        onSuccess: (result) => {
          if (result.ok) {
            setDraft("");
          } else {
            setMessageError(copy.errors[result.code] ?? copy.errors.generic);
          }
        },
      },
    );
  }

  function saveTitle(memberId: string) {
    updateTitle.mutate(
      { projectId, memberId, title: titleDraft },
      {
        onSuccess: (result) => {
          if (result.ok) {
            toast.success(toasts.memberUpdated);
            setEditingId(null);
          }
        },
      },
    );
  }

  function confirmRemove() {
    const target = removeTarget;
    if (!target) return;
    removeMember.mutate(
      { projectId, memberId: target.user_id },
      {
        onSuccess: (result) => {
          if (result.ok) toast.success(toasts.memberRemoved);
          setRemoveTarget(null);
        },
      },
    );
  }

  return (
    <div className="ws-team-panel">
      <section className="ws-team-section">
        <h4>{t.members}</h4>
        {members.length === 0 ? (
          <p className="ws-muted">{t.noMembers}</p>
        ) : (
          <ul className="ws-list">
            {members.map((member) => {
              const isSelf = member.user_id === userId;
              return (
                <li key={member.user_id} className="ws-list-row ws-member-row">
                  <div className="ws-member-info">
                    {member.avatar_url ? (
                      <img className="ws-avatar-sm" src={member.avatar_url} alt="" />
                    ) : (
                      <span className="ws-avatar-sm ws-avatar-placeholder" aria-hidden="true">
                        {(member.display_name || "?").charAt(0).toUpperCase()}
                      </span>
                    )}
                    <div>
                      <strong>{member.display_name || member.user_id.slice(0, 8)}</strong>
                      <span className="ws-chip ws-chip--accent">
                        {member.role === "owner" ? t.ownerBadge : t.memberBadge}
                      </span>
                      {editingId === member.user_id ? (
                        <div className="ws-inline-edit">
                          <Input
                            value={titleDraft}
                            onChange={(event) => setTitleDraft(event.target.value)}
                            maxLength={80}
                            placeholder={t.memberTitle}
                            aria-label={t.memberTitle}
                          />
                          <Button
                            variant="hero"
                            size="sm"
                            onClick={() => saveTitle(member.user_id)}
                            disabled={updateTitle.isPending}
                          >
                            {t.saveTitle}
                          </Button>
                          <Button variant="quiet" size="sm" onClick={() => setEditingId(null)}>
                            {copy.cancel}
                          </Button>
                        </div>
                      ) : (
                        member.title && <p className="ws-muted">{member.title}</p>
                      )}
                    </div>
                  </div>
                  {isOwner &&
                    member.role !== "owner" &&
                    !isSelf &&
                    editingId !== member.user_id && (
                      <div className="ws-actions">
                        <Button
                          variant="quiet"
                          size="sm"
                          onClick={() => {
                            setEditingId(member.user_id);
                            setTitleDraft(member.title ?? "");
                          }}
                        >
                          {t.memberTitle}
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => setRemoveTarget(member)}
                        >
                          <UserMinus size={14} />
                          {t.remove}
                        </Button>
                      </div>
                    )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="ws-team-section">
        <h4>{m.title}</h4>
        {messageList.length === 0 ? (
          <p className="ws-muted">{m.empty}</p>
        ) : (
          <ul className="ws-message-list">
            {messageList.map((message) => (
              <li
                key={message.id}
                className={`ws-message ${message.author_id === userId ? "is-mine" : ""}`}
              >
                <span className="ws-message-author">
                  {message.author_name ?? message.author_id.slice(0, 8)}
                </span>
                <p>{message.body}</p>
                <time className="ws-muted" dateTime={message.created_at}>
                  {new Date(message.created_at).toLocaleString(language === "ar" ? "ar" : "en", {
                    dateStyle: "short",
                    timeStyle: "short",
                  })}
                </time>
              </li>
            ))}
          </ul>
        )}
        <form className="ws-message-form" onSubmit={submitMessage}>
          <Input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={m.placeholder}
            aria-label={m.placeholder}
            maxLength={1000}
          />
          <Button type="submit" variant="hero" size="sm" disabled={sendMessage.isPending}>
            <Send size={14} />
            {sendMessage.isPending ? m.sending : m.send}
          </Button>
        </form>
        <span className="ws-muted ws-char-count">
          {draft.length}/1000 {m.charCount}
        </span>
        {messageError && (
          <p className="ws-error" role="alert">
            {messageError}
          </p>
        )}
      </section>

      <AlertDialog
        open={Boolean(removeTarget)}
        onOpenChange={(open) => !open && setRemoveTarget(null)}
      >
        <AlertDialogContent dir={language === "ar" ? "rtl" : "ltr"}>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirm.removeTitle}</AlertDialogTitle>
            <AlertDialogDescription>{confirm.removeText}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{confirm.cancel}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(event) => {
                event.preventDefault();
                confirmRemove();
              }}
            >
              {t.remove}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
