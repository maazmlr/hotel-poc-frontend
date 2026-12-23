"use client";

import { Fragment } from "react";

import { ChatBookingCard } from "@/components/chat/chat-booking-card";
import { isRtl, parseReply, splitBold, splitLtrRuns } from "@/lib/chat/format";
import { cn } from "@/lib/utils";
import type { ChatMessage as Message } from "@/types/chat";

/** Keeps dates, phone numbers, emails and references in order inside RTL text. */
function Isolated({ text, rtl }: { text: string; rtl: boolean }) {
  if (!rtl) return text;
  return splitLtrRuns(text).map((part, i) =>
    i % 2 ? (
      <bdi key={i} dir="ltr">
        {part}
      </bdi>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

function Inline({ text, rtl }: { text: string; rtl: boolean }) {
  return splitBold(text).map((part, i) =>
    i % 2 ? (
      <strong key={i} className="font-semibold">
        <Isolated text={part} rtl={rtl} />
      </strong>
    ) : (
      <Isolated key={i} text={part} rtl={rtl} />
    ),
  );
}

/** Assistant text as React elements only: no HTML, no links. */
function ReplyText({ text }: { text: string }) {
  const rtl = isRtl(text);
  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      lang={rtl ? "ur" : undefined}
      className={cn("space-y-2 text-start text-sm wrap-anywhere", rtl ? "leading-8" : "leading-6")}
    >
      {parseReply(text).map((block, i) =>
        block.type === "list" ? (
          <ul key={i} className="list-disc space-y-1 ps-5">
            {block.items.map((item, j) => (
              <li key={j}>
                <Inline text={item} rtl={rtl} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={i}>
            {block.lines.map((line, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                <Inline text={line} rtl={rtl} />
              </Fragment>
            ))}
          </p>
        ),
      )}
    </div>
  );
}

export function ChatMessage({ message }: { message: Message }) {
  if (message.role === "notice") {
    return <p className="text-center text-xs text-muted-foreground">{message.text}</p>;
  }
  if (message.role === "model") {
    return (
      <div className="space-y-3">
        <span className="sr-only">Assistant</span>
        <ReplyText text={message.text} />
        {message.booking && <ChatBookingCard booking={message.booking} />}
      </div>
    );
  }
  const rtl = isRtl(message.text);
  return (
    <div className="flex flex-col items-end gap-1">
      <span className="sr-only">You</span>
      <p
        dir={rtl ? "rtl" : "ltr"}
        lang={rtl ? "ur" : undefined}
        className="max-w-[85%] rounded-lg bg-secondary px-3 py-2 text-start text-sm leading-6 whitespace-pre-wrap wrap-anywhere"
      >
        <Isolated text={message.text} rtl={rtl} />
      </p>
      {message.status === "failed" && (
        <span className="text-xs text-muted-foreground">No reply received</span>
      )}
    </div>
  );
}
