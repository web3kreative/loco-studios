import { BUSINESS_STEPS, LOGIN } from "@/lib/content";
import { Button } from "./ui";

export function Business() {
  return (
    <section id="business" className="py-10 min-[900px]:py-14">
      <div className="shell">
        <div className="glass grid gap-12 rounded-[32px] p-6 py-10 min-[900px]:grid-cols-[1fr_1.1fr] min-[900px]:gap-20 min-[900px]:p-14">
          <div className="flex flex-col items-start">
            <h2 className="title max-w-[12ch]">Got something to promote?</h2>
            <p className="lede mt-5 max-w-[25rem]">Give Zerra’s creators something to compete on. The team finds them, runs the campaign, and shows you what it did.</p>
            <Button href={LOGIN} className="mt-8">Request a campaign</Button>
          </div>
          <ol className="min-[900px]:self-center">
            {BUSINESS_STEPS.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[2.25rem_1fr] border-t border-white/12 py-6 first:border-0 first:pt-0 last:pb-0">
                <span aria-hidden className="text-xl leading-7 text-sky tabular-nums">{i + 1}</span>
                <div>
                  <h3 className="text-xl leading-7 font-medium tracking-[-0.02em]">{s.title}</h3>
                  <p className="mt-1.5 leading-normal text-pretty text-mist">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
