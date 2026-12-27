import type { DescriptionBlock } from "@/lib/description";

export default function ProductDescription({
  blocks,
}: {
  blocks: DescriptionBlock[];
}) {
  if (!blocks.length) return null;

  return (
    <div className="space-y-4">
      {blocks.map((block, idx) => {
        if (block.type === "heading") {
          return (
            <h3
              key={`h-${idx}`}
              className="pt-2 font-serif text-xl font-semibold tracking-tight text-ink first:pt-0 sm:text-2xl"
            >
              {block.text}
            </h3>
          );
        }

        if (block.type === "list") {
          return (
            <ul key={`l-${idx}`} className="space-y-2.5 pl-1">
              {block.items.map((item, itemIdx) => (
                <li
                  key={`li-${idx}-${itemIdx}`}
                  className="flex items-start gap-3 text-sm leading-relaxed text-ink/85 sm:text-[15px]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-maroon"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p
            key={`p-${idx}`}
            className="text-sm leading-relaxed text-clay sm:text-[15px]"
          >
            {block.text}
          </p>
        );
      })}
    </div>
  );
}
