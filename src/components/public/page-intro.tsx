import { Container } from "@/components/public/container";

/** The title block at the top of a list page. */
export function PageIntro({ title, text }: { title: string; text?: string }) {
  return (
    <Container as="header" className="pt-[clamp(36px,6vw,88px)]">
      <h1 className="type-page text-balance">{title}</h1>
      {text ? <p className="mt-5 max-w-[56ch] text-[clamp(18px,1.6vw,23px)] leading-[1.45] text-pretty text-muted-foreground">{text}</p> : null}
    </Container>
  );
}
