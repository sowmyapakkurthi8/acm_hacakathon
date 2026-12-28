import React from "react";

interface RichTextProps {
  content: string;
}

const renderInline = (text: string, keyPrefix: string): React.ReactNode[] => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-[#16221C]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{part}</React.Fragment>;
  });
};

export function RichText({ content }: RichTextProps) {
  const lines = content.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];
  let blockIndex = 0;

  const flushList = () => {
    if (listItems.length === 0) {
      return;
    }
    const items = listItems;
    const currentIdx = blockIndex++;
    blocks.push(
      <ul
        key={`list-${currentIdx}`}
        className="my-3 space-y-2 pl-5 list-disc marker:text-[#1B4D3E]/70"
      >
        {items.map((item, idx) => (
          <li
            key={`li-${currentIdx}-${idx}`}
            className="text-[15px] leading-[1.65] text-[#24342C] pl-1"
          >
            {renderInline(item, `li-${currentIdx}-${idx}`)}
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushList();
      continue;
    }

    if (line.startsWith("- ") || line.startsWith("* ")) {
      listItems.push(line.slice(2).trim());
      continue;
    }

    const numberedMatch = line.match(/^\d+\.\s+(.+)$/);
    if (numberedMatch) {
      listItems.push(numberedMatch[1].trim());
      continue;
    }

    flushList();
    const currentIdx = blockIndex++;

    const isBoldHeading =
      line.startsWith("**") && line.endsWith("**") && !line.slice(2, -2).includes("**");

    if (isBoldHeading) {
      blocks.push(
        <h4
          key={`h-${currentIdx}`}
          className="mt-4 mb-1.5 text-[15px] font-semibold text-[#16221C]"
        >
          {line.slice(2, -2)}
        </h4>
      );
    } else {
      blocks.push(
        <p
          key={`p-${currentIdx}`}
          className="my-2.5 text-[15px] leading-[1.68] text-[#24342C] first:mt-0 last:mb-0"
        >
          {renderInline(line, `p-${currentIdx}`)}
        </p>
      );
    }
  }

  flushList();

  return <div className="max-w-[70ch]">{blocks}</div>;
}
