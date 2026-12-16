import { buildCutSvg } from "@/lib/cut";

export function CutHeading({ phrase, className = "" }: { phrase: string; className?: string }) {
  const { width, items } = buildCutSvg(phrase);
  return (
    <div className={`my-1 mb-3.5 ${className}`}>
      <svg
        aria-hidden="true"
        className="block h-11 md:h-14 w-auto max-w-full text-[#251477]"
        viewBox={`0 0 ${width} 110`}
        fill="currentColor"
        fillRule="evenodd"
      >
        <g>
          {items.map((it, idx) => (
            <path key={idx} transform={`translate(${it.x} 4)`} d={it.d} />
          ))}
        </g>
      </svg>
    </div>
  );
}
