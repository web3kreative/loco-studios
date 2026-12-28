import { BUSINESS_STEPS, LOGIN } from "@/lib/content";
import { Button } from "./ui";

/** Three cards that pile up as you scroll, like the layers of the medal. */
export function Business() {
  return (
    <section id="business" className="py-20 min-[900px]:py-28">
      <div className="shell grid gap-12 min-[900px]:grid-cols-[1fr_1.15fr] min-[900px]:gap-20">
        <div className="min-[900px]:sticky min-[900px]:top-[22svh] min-[900px]:self-start">
          <h2 className="title max-w-[18ch]">Launch a campaign without running it</h2>
          <p className="lede mt-5 max-w-[26rem]">Tell Zerra what you want to achieve. The team finds the creators, runs the campaign, and shows you what it did.</p>
          <Button href={LOGIN} className="mt-8">Request a campaign</Button>
        </div>
        <ol>
          {BUSINESS_STEPS.map((s, i) => (
            <li
              key={s.title}
              className="glass sticky mb-5 h-[300px] last:mb-0 overflow-hidden rounded-[28px] shadow-[0_-24px_50px_rgb(3_8_16/0.6)] min-[900px]:not-last:mb-[14svh] min-[900px]:h-[340px]"
              style={{ top: `calc(16svh + ${i * 72}px)` }}
            >
              <div aria-hidden className="absolute -right-10 -bottom-24 h-[360px] w-[360px] bg-[radial-gradient(closest-side,rgb(40_92_210/0.6),transparent)]" />
              <span aria-hidden className="absolute right-6 -bottom-[0.2em] text-[17rem] leading-none font-medium tracking-[-0.06em] text-[#3f78dd]/45">{i + 1}</span>
              <div className="relative flex h-full flex-col p-6 min-[900px]:p-8">
                <h3 className="text-2xl leading-tight font-medium tracking-[-0.03em] min-[900px]:text-[1.75rem]">{s.title}</h3>
                <p className="mt-auto max-w-[min(19rem,62%)] text-[1.0625rem] leading-normal text-pretty text-[#c6d3ea]">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
