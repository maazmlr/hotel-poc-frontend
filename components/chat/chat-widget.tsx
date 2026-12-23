"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { MessageCircleIcon } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { ChatPanel } from "@/components/chat/chat-panel";
import { Button } from "@/components/ui/button";
import { Dialog, DialogPortal, DialogTrigger } from "@/components/ui/dialog";
import { hydrateChatStore, useChatStore } from "@/lib/chat/store";

/** Below Tailwind's `sm`, where the chat is a full-screen modal. */
const PHONE = "(max-width: 639px)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Follow the visual viewport so the on-screen keyboard does not cover the composer. */
function useVisualViewport(active: boolean): React.CSSProperties | undefined {
  const [box, setBox] = useState<{ top: number; height: number } | null>(null);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!active || !viewport) return;
    const update = () => setBox({ top: viewport.offsetTop, height: viewport.height });
    const frame = requestAnimationFrame(update);
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
    };
  }, [active]);
  return active && box ? { top: box.top, height: box.height } : undefined;
}

export function ChatWidget() {
  const open = useChatStore((s) => s.open);
  const unread = useChatStore((s) => s.unread);
  const setOpen = useChatStore((s) => s.setOpen);
  const isPhone = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(PHONE).matches,
    () => false,
  );
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const viewportStyle = useVisualViewport(open && isPhone);

  useEffect(() => {
    void hydrateChatStore();
  }, []);

  return (
    <Dialog
      open={open}
      modal={isPhone}
      disablePointerDismissal
      onOpenChange={(next, details) => {
        // Escape belongs to the chat only when pressed inside it, so closing
        // the date picker on the page does not also close the chat.
        if (
          details.reason === "escape-key" &&
          !popupRef.current?.contains(details.event.target as Node)
        ) {
          details.cancel();
          details.allowPropagation();
          return;
        }
        setOpen(next);
      }}
    >
      <DialogTrigger
        render={
          <Button
            className="fixed right-4 bottom-4 z-30 h-12 min-w-12 gap-2 border-2 border-white px-0 text-base max-lg:in-[body:has([data-bottom-bar])]:bottom-20 sm:px-5"
            aria-label={
              unread === "reply"
                ? "Chat with us, new reply"
                : unread === "problem"
                  ? "Chat with us, your message needs attention"
                  : "Chat with us"
            }
          />
        }
      >
        <MessageCircleIcon className="size-5" aria-hidden />
        <span className="hidden sm:inline">Chat with us</span>
        {unread && (
          <span
            className="absolute -top-0.5 -right-0.5 size-3.5 rounded-full border-2 border-white bg-destructive"
            aria-hidden
          />
        )}
      </DialogTrigger>
      <DialogPortal>
        <DialogPrimitive.Popup
          ref={popupRef}
          style={viewportStyle}
          // On touch, keep the default so the keyboard does not pop up.
          initialFocus={(openType) =>
            openType === "touch"
              ? true
              : (popupRef.current?.querySelector<HTMLElement>("[data-chat-unknown]") ??
                inputRef.current ??
                true)
          }
          className="fixed z-40 flex flex-col overflow-hidden bg-popover text-popover-foreground outline-none duration-100 max-sm:inset-x-0 max-sm:top-0 max-sm:h-dvh max-sm:pt-[env(safe-area-inset-top)] max-sm:pb-[env(safe-area-inset-bottom)] sm:right-4 sm:bottom-[4.75rem] sm:h-[min(640px,calc(100dvh-11rem))] sm:w-[400px] sm:rounded-xl sm:border sm:shadow-sm motion-safe:data-open:animate-in motion-safe:data-open:fade-in-0 motion-safe:data-closed:animate-out motion-safe:data-closed:fade-out-0 sm:max-lg:in-[body:has([data-bottom-bar])]:bottom-[8.75rem]"
        >
          <ChatPanel
            inputRef={inputRef}
            onNavigate={() => {
              if (isPhone) setOpen(false);
            }}
          />
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  );
}
