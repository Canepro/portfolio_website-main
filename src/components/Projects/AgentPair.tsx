import Image from 'next/image';

export function AgentPair({ docs = false }: { docs?: boolean }) {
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
          className={`absolute bottom-0 left-0 w-[65%] motion-safe:transition-[transform,filter] motion-safe:duration-500 motion-safe:ease-out ${
            docs === (index === 1)
              ? 'z-10 drop-shadow-xl'
              : 'translate-x-[61%] -translate-y-[25%] scale-[.78] brightness-[.65]'
          }`}
        />
      ))}
    </div>
  );
}
