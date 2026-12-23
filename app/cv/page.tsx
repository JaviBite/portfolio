"use client";

import { useEffect, useRef, useState } from "react";
import { CVPrintButton } from "@/components/CVPrintButton";
import { CVChatBubble } from "@/components/CVChatBubble";
import { CVHeader, CVSidebar } from "@/components/CVLayout";
import { ExperienceSection } from "@/components/ExperienceSection";
import { MusicEasterEggProvider } from "@/components/MusicEasterEgg";
import { useLocale } from "@/i18n/LocaleContext";
import { useData } from "@/lib/useData";
import "./cv.css";

export default function CVPage() {
  const { messages } = useLocale();
  const { profile, experience } = useData();
  const [chatOpen, setChatOpen] = useState(false);
  const [floating, setFloating] = useState(false);
  const toolbar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setFloating(entry.boundingClientRect.bottom <= 60);
    }, { rootMargin: "-60px 0px 0px" });
    if (toolbar.current) observer.observe(toolbar.current);
    return () => observer.disconnect();
  }, []);

  return (
    <MusicEasterEggProvider>
      <main className="resume web-cv">
        <div className="cv-toolbar no-print" ref={toolbar}>
          <span>{messages.cv?.subtitle} {profile.cvLastUpdated}</span>
          <button type="button" onClick={() => setChatOpen(true)}>{messages.cv?.chat_cta || "Pregunta a mi CV"}</button>
          <CVPrintButton />
        </div>
        <CVHeader />
        <div className="cv-columns">
          <ExperienceSection experience={experience} messages={messages} />
          <CVSidebar />
        </div>
        {messages.chat && <CVChatBubble open={chatOpen} floating={floating} onOpenChange={setChatOpen} />}
      </main>
    </MusicEasterEggProvider>
  );
}
