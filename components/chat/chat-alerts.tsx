"use client";

import { AlertCircleIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { ContactLines } from "@/components/booking/availability-empty";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useChatStore } from "@/lib/chat/store";
import type { ChatSendFailure } from "@/types/chat";

const ACTION = "h-11 px-5";
const DESCRIPTION = "space-y-2 [&_p:not(:last-child)]:mb-0";

interface ActionsProps {
  /** Move focus back to the composer when the focused button disappears. */
  focusComposer: () => void;
  /** Close the full-screen panel before following a link. */
  onNavigate: () => void;
}

function LookupLink({ onNavigate }: { onNavigate: () => void }) {
  return (
    <p>
      Already have your booking reference?{" "}
      <Link href="/book/confirmation" onClick={onNavigate}>
        Find your booking
      </Link>
    </p>
  );
}

export function FailureAlert({
  result,
  focusComposer,
  onNavigate,
}: ActionsProps & { result: ChatSendFailure }) {
  const retry = useChatStore((s) => s.retry);
  const editFailed = useChatStore((s) => s.editFailed);

  const maybeProcessed = result.kind === "assistant_error" && result.maybeProcessed;
  const message =
    result.kind === "invalid"
      ? "That message couldn't be sent. Please shorten or reword it."
      : result.kind === "rate_limited"
        ? "Too many messages right now. Your message was not sent. Please wait a minute."
        : result.kind === "assistant_error"
          ? result.message
          : "We couldn't reach the assistant. Please try again shortly.";
  const edit = result.kind === "invalid" || maybeProcessed;

  return (
    <Alert>
      <AlertCircleIcon aria-hidden />
      <AlertDescription className={DESCRIPTION}>
        <p className="text-foreground">{message}</p>
        {maybeProcessed && (
          <>
            <p>
              If you had just agreed to a booking or cancellation, it may already have gone through.
              Please check with the hotel before agreeing again.
            </p>
            <details>
              <summary className="cursor-pointer font-medium text-foreground">
                Contact the hotel
              </summary>
              <ContactLines />
            </details>
            <LookupLink onNavigate={onNavigate} />
          </>
        )}
        {result.kind === "unavailable" && <ContactLines />}
        <Button
          variant="outline"
          className={ACTION}
          onClick={() => {
            if (edit) editFailed();
            else void retry();
            focusComposer();
          }}
        >
          {result.kind === "invalid"
            ? "Edit message"
            : maybeProcessed
              ? "Edit and send again"
              : "Try again"}
        </Button>
      </AlertDescription>
    </Alert>
  );
}

export function UnknownOutcomeAlert({ focusComposer, onNavigate }: ActionsProps) {
  const sessionId = useChatStore((s) => s.sessionId);
  const checked = useChatStore((s) => s.checked);
  const phase = useChatStore((s) => s.phase);
  const checkFailed = useChatStore((s) => s.checkFailed);
  const checkForReply = useChatStore((s) => s.checkForReply);
  const keepChatting = useChatStore((s) => s.keepChatting);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only take focus from within the chat, never from the page behind it.
    if (ref.current?.closest("[data-chat-panel]")?.contains(document.activeElement)) {
      ref.current?.focus({ preventScroll: true });
    }
  }, []);

  return (
    <Alert ref={ref} tabIndex={-1} data-chat-unknown>
      <AlertCircleIcon aria-hidden />
      <AlertTitle>We didn&apos;t get a reply</AlertTitle>
      <AlertDescription className={DESCRIPTION}>
        <p>
          If you were only asking a question, nothing is lost. If you had just agreed to a booking or
          cancellation, it may have gone through, so please don&apos;t agree again until you have
          checked with the hotel.
        </p>
        <ContactLines />
        <LookupLink onNavigate={onNavigate} />
        {sessionId && checkFailed ? (
          <p>We couldn&apos;t check just now. Please try again.</p>
        ) : (
          sessionId && checked && <p>No reply found yet. It may still arrive.</p>
        )}
        <div className="flex flex-wrap gap-2">
          {sessionId && (
            <Button className={ACTION} disabled={phase !== "idle"} onClick={() => void checkForReply()}>
              {phase === "checking" ? "Checking..." : "Check for a reply"}
            </Button>
          )}
          {checked && (
            <Button
              variant="outline"
              className={ACTION}
              disabled={phase !== "idle"}
              onClick={() => {
                keepChatting();
                // The textarea is enabled again after this render.
                requestAnimationFrame(focusComposer);
              }}
            >
              Keep chatting
            </Button>
          )}
        </div>
      </AlertDescription>
    </Alert>
  );
}
