"use client";
import { useState } from "react";

/** መልሱን በተማሪው ጠቅ ሲደረግ ብቻ ያሳያል (ራስን መፈተሽ)። */
export default function Reveal({ answer }: { answer: string }) {
  const [open, setOpen] = useState(false);
  return open ? (
    <p className="text-xs text-amber-300">መልስ፦ {answer}</p>
  ) : (
    <button
      onClick={() => setOpen(true)}
      className="text-xs font-bold text-indigo-300 underline underline-offset-4"
    >
      መልሱን አሳይ
    </button>
  );
}
