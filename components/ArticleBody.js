import { mediaUrl } from '@/lib/media';

// Renders Tiptap JSON secara aman: hanya node/mark yang didukung, tanpa HTML mentah.
function safeHref(href) {
  try {
    const u = new URL(href, 'https://example.invalid');
    if (['http:', 'https:', 'mailto:', 'tel:'].includes(u.protocol)) return href;
  } catch {}
  return null;
}

function renderMarks(text, marks = [], key) {
  let node = text;
  marks.forEach((mark, i) => {
    const k = `${key}-m${i}`;
    switch (mark.type) {
      case 'bold': node = <strong key={k}>{node}</strong>; break;
      case 'italic': node = <em key={k}>{node}</em>; break;
      case 'strike': node = <s key={k}>{node}</s>; break;
      case 'code': node = <code key={k}>{node}</code>; break;
      case 'link': {
        const href = safeHref(mark.attrs?.href);
        if (href) {
          const external = /^https?:/i.test(href);
          node = (
            <a key={k} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              {node}
            </a>
          );
        }
        break;
      }
      default:
    }
  });
  return node;
}

function renderChildren(children = [], keyPrefix) {
  return children.map((child, i) => renderNode(child, `${keyPrefix}-${i}`));
}

function renderNode(node, key) {
  if (!node) return null;
  switch (node.type) {
    case 'text':
      return <span key={key} style={{ display: 'contents' }}>{renderMarks(node.text, node.marks, key)}</span>;
    case 'paragraph':
      return <p key={key}>{renderChildren(node.content, key)}</p>;
    case 'heading': {
      const level = Math.min(Math.max(node.attrs?.level || 2, 2), 4);
      const Tag = `h${level}`;
      return <Tag key={key}>{renderChildren(node.content, key)}</Tag>;
    }
    case 'bulletList':
      return <ul key={key}>{renderChildren(node.content, key)}</ul>;
    case 'orderedList':
      return <ol key={key}>{renderChildren(node.content, key)}</ol>;
    case 'listItem':
      return <li key={key}>{renderChildren(node.content, key)}</li>;
    case 'blockquote':
      return <blockquote key={key}>{renderChildren(node.content, key)}</blockquote>;
    case 'horizontalRule':
      return <hr key={key} />;
    case 'hardBreak':
      return <br key={key} />;
    case 'codeBlock':
      return <pre key={key}><code>{renderChildren(node.content, key)}</code></pre>;
    case 'image': {
      const path = node.attrs?.path;
      const src = path ? mediaUrl(path) : null;
      if (!src) return null;
      return (
        <figure key={key}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={node.attrs?.alt || ''} loading="lazy" width={node.attrs?.width || undefined} height={node.attrs?.height || undefined} />
        </figure>
      );
    }
    default:
      return null;
  }
}

export default function ArticleBody({ content }) {
  if (!content || content.type !== 'doc') return null;
  return <div className="prose">{renderChildren(content.content, 'n')}</div>;
}
