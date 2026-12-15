import Image from 'next/image';

export function AgentPair() {
  return (
    <div aria-hidden="true" className="relative isolate mx-auto aspect-[1.55] w-full max-w-xl">
      {['/images/agent-core.webp', '/images/agent-docs.webp'].map((src, index) => (
        <Image
          key={src}
          src={src}
          width={650}
          height={572}
          alt=""
          unoptimized
          className={`absolute bottom-0 left-0 w-[65%] ${
            index === 0
              ? 'z-10 drop-shadow-xl'
              : 'translate-x-[61%] -translate-y-[25%] scale-[.78] brightness-[.65]'
          }`}
        />
      ))}
    </div>
  );
}
