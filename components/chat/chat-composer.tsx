"use client";

import { SendHorizontalIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useChatStore } from "@/lib/chat/store";

const MAX_LENGTH = 1000;

export function ChatComposer({ inputRef }: { inputRef: React.RefObject<HTMLTextAreaElement | null> }) {
  const draft = useChatStore((s) => s.draft);
  const setDraft = useChatStore((s) => s.setDraft);
  const send = useChatStore((s) => s.send);
  // Locked until an unknown outcome is checked or dismissed.
  const locked = useChatStore((s) => s.unknown !== null);
  const blocked = useChatStore(
    (s) => !s.hydrated || s.phase !== "idle" || Boolean(s.sessionId && !s.restored),
  );
  const canSend = !locked && !blocked && draft.trim().length > 0;

  function submit() {
    if (canSend) void send(draft, { fromComposer: true });
  }

  return (
    <form
      className="border-t px-3 pt-3 pb-2"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
        inputRef.current?.focus();
      }}
    >
      <div className="flex items-end gap-2">
        <Textarea
          ref={inputRef}
          dir="auto"
          rows={1}
          value={draft}
          disabled={locked}
          maxLength={MAX_LENGTH}
          aria-label="Message"
          aria-describedby="chat-composer-note"
          placeholder={locked ? "Please check the message above first" : "Type your message"}
          className="max-h-32 min-h-11 flex-1 resize-none text-base md:text-base"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            submit();
          }}
        />
        <Button type="submit" disabled={!canSend} className="size-11 shrink-0" aria-label="Send message">
          <SendHorizontalIcon aria-hidden />
        </Button>
      </div>
      {draft.length >= 900 && (
        <p className="mt-1 text-end text-xs text-muted-foreground">
          {draft.length}/{MAX_LENGTH}
        </p>
      )}
      <p id="chat-composer-note" className="mt-2 text-xs text-muted-foreground">
        Automated assistant. Your chat is saved by the hotel. Please don&apos;t share card details.
      </p>
    </form>
  );
}
