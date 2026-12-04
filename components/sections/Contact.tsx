"use client";
import { profile } from "@/lib/knowledge";
import { Button } from "../ui/Button";
import { RevealTitle, Reveal } from "../motion/Reveal";
import { Scramble } from "../motion/Scramble";
import { useChat } from "../chat/ChatProvider";
import { gmailCompose } from "@/lib/gmail";

export function Contact() {
  const { ask, setMode } = useChat();
  return (
    <section id="contact" className="relative mx-auto max-w-[1440px] px-5 py-24 md:px-[72px] md:py-36">
      <div data-source="contact" className="card relative overflow-hidden rounded-[32px] p-7 md:p-16">
        <div aria-hidden className="absolute -right-20 -top-32 h-96 w-96 rounded-full" style={{ background: "radial-gradient(circle, var(--glow-lime), transparent 65%)" }} />
        <Scramble text="05 / Contact" className="label relative mb-4 block" />
        <RevealTitle className="relative max-w-[900px]">
          Let&apos;s build something that <span className="grad-text">ships</span><span className="text-violet">.</span>
        </RevealTitle>
        <Reveal delay={0.1}>
          <p className="relative mt-6 max-w-[560px] text-lg text-muted">Open to AI/ML, full-stack, backend and Android roles from 2027. The quickest way to reach me is email, or let my AI draft an intro for you.</p>
          <a href={gmailCompose(profile.email)} target="_blank" rel="noopener noreferrer" className="relative mt-8 inline-block break-all font-display text-2xl tracking-tight underline decoration-line decoration-1 underline-offset-8 transition-colors hover:decoration-lime md:text-4xl">
            {profile.email}
          </a>
          <div className="relative mt-10 flex flex-wrap gap-3">
            <Button onClick={() => { setMode("ask"); ask("I'd like to hire him", { mode: "ask" }); }}>Get an AI intro →</Button>
            <Button href={profile.resume} download variant="ghost">Download résumé</Button>
            <Button href={profile.linkedin} external variant="ghost">LinkedIn ↗</Button>
            <Button href={profile.github} external variant="ghost">GitHub ↗</Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
