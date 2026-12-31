import type { ReactNode } from "react";
import { Container } from "@/components/public/container";
import { MiniStage } from "@/components/stage/mini-stage";

type PageIntroProps = {
  title: string;
  text?: string;
  /** The 3D picture beside the title. */
  picture?: "website" | "request";
  children?: ReactNode;
};

/** The coloured band at the top of a list page: its title, beside a 3D picture on wide screens. */
export function PageIntro({ title, text, picture, children }: PageIntroProps) {
  return (
    <div data-band className="on-dark relative overflow-hidden rounded-b-[28px] bg-(--room-green)">
      <div aria-hidden="true" className="room-light absolute inset-0" />
      <MiniStage picture={picture} />
      <Container
        as="header"
        className="relative flex min-h-[22rem] flex-col justify-center pt-[calc(var(--nav)+4rem)] pb-14 side:min-h-[min(60svh,34rem)]"
      >
        <h1 className="type-page max-w-[12ch] text-balance">{title}</h1>
        {text ? <p className="mt-5 max-w-[38ch] text-[clamp(18px,1.6vw,23px)] leading-[1.45] text-pretty">{text}</p> : null}
        {children}
      </Container>
    </div>
  );
}
