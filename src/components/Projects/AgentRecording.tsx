export function AgentRecording() {
  return (
    <section
      id="lab"
      aria-labelledby="lab-title"
      className="mt-10 grid scroll-mt-24 gap-6 border-y border-border py-8 lg:grid-cols-[1fr_56%] lg:items-center lg:gap-12 lg:py-12"
    >
      <div>
        <p className="font-mono text-sm text-ring">Lab replay · 21 seconds</p>
        <h2
          id="lab-title"
          className="mt-3 text-balance text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          What happens when one bot goes offline?
        </h2>
        <p id="lab-description" className="mt-4 max-w-prose leading-relaxed text-muted-foreground">
          I built this replay from selected console lines and test results. I ran Agent Core with
          PostgreSQL, simulated Rocket.Chat accounts and scripted replies.
        </p>
        <details className="mt-2 leading-relaxed">
          <summary className="w-fit cursor-pointer py-3 font-medium underline underline-offset-4">
            Read the transcript
          </summary>
          <p className="text-muted-foreground">
            <a
              className="underline underline-offset-4 hover:text-foreground"
              href="https://github.com/Canepro/agent-core/blob/cecd3ba1c07aee7556ebb3e89ef9533f617a42bd/tools/cli/agents.test.ts#L177-L213"
            >
              In the console test
            </a>
            , Twin appears alongside Peer. Twin starts with two sample skills and a documentation
            search tool. In revision 2, I remove the lookup skill and keep the other skill and
            search tool.
          </p>
          <p className="mt-3 text-muted-foreground">
            In a separate test, Alpha and Beta each answer once in the same thread. I ask Beta a
            follow-up. Its history includes its own answer. It leaves out Alpha's answer. A slash
            command gets a third reply. When Alpha goes offline, Beta keeps listening and delivers
            its fourth reply.
          </p>
          <a
            href="/media/agent-core-console.txt"
            className="mt-2 inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ring"
          >
            View the original console output
          </a>
        </details>
      </div>
      <video
        aria-labelledby="lab-title"
        aria-describedby="lab-description"
        width="1280"
        height="720"
        className="w-full rounded-lg border border-border"
        controls
        playsInline
        preload="none"
        poster="/media/agent-core-lab.webp"
      >
        <source src="/media/agent-core-lab.webm" type="video/webm" />
        <source src="/media/agent-core-lab.mp4" type="video/mp4" />
        <a href="/media/agent-core-lab.mp4">Download the replay</a>
      </video>
    </section>
  );
}
