"use client";

import { Fragment } from "react";
import { ScanlineDialog } from "~/components/scanline-dialog";
import type { BlogBlock, BlogPost, InlineToken } from "~/lib/blog-types";

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

function ordinalDay(day: number) {
  const mod100 = day % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${day}th`;
  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
}

function formatOrdinalDate(iso: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return iso;
  const year = Number(match[1]);
  const month = months[Number(match[2]) - 1];
  const day = Number(match[3]);
  if (!month || !day) return iso;
  return `${month} ${ordinalDay(day)}, ${year}`;
}

function renderInline(tokens: readonly InlineToken[]) {
  return tokens.map((token, i) => {
    switch (token.type) {
      case "text":
        return <Fragment key={i}>{token.text}</Fragment>;
      case "bold":
        return <strong key={i}>{token.text}</strong>;
      case "italic":
        return <em key={i}>{token.text}</em>;
      case "code":
        return <code key={i}>{token.text}</code>;
      case "link": {
        const external =
          token.href.startsWith("http://") || token.href.startsWith("https://");
        return (
          <a
            key={i}
            href={token.href}
            target={external ? "_blank" : undefined}
            rel={external ? "noreferrer" : undefined}
          >
            {token.text}
            {external ? " ↗" : ""}
          </a>
        );
      }
    }
  });
}

function renderBlock(block: BlogBlock, index: number) {
  switch (block.type) {
    case "heading":
      return block.level === 2 ? (
        <h3 key={index}>{renderInline(block.tokens)}</h3>
      ) : (
        <h4 key={index}>{renderInline(block.tokens)}</h4>
      );
    case "paragraph":
      return <p key={index}>{renderInline(block.tokens)}</p>;
    case "blockquote":
      return <blockquote key={index}>{renderInline(block.tokens)}</blockquote>;
    case "list":
      return block.ordered ? (
        <ol key={index}>
          {block.items.map((item, j) => (
            <li key={j}>{renderInline(item)}</li>
          ))}
        </ol>
      ) : (
        <ul key={index}>
          {block.items.map((item, j) => (
            <li key={j}>{renderInline(item)}</li>
          ))}
        </ul>
      );
    case "code":
      return (
        <pre key={index}>
          <code>{block.code}</code>
        </pre>
      );
    case "hr":
      return <hr key={index} />;
  }
}

export function BlogPostModal({
  post,
  onClose,
}: {
  post: BlogPost;
  onClose: () => void;
}) {
  return (
    <ScanlineDialog title={post.title} closeLabel="Close post" onClose={onClose}>
      <article className="blog-modal-body">
        <h2>{post.title}</h2>
        {post.date && (
          <time dateTime={post.date} className="blog-modal-date">
            {formatOrdinalDate(post.date)}
          </time>
        )}
        {post.blocks.map((block, i) => renderBlock(block, i))}
      </article>
    </ScanlineDialog>
  );
}
