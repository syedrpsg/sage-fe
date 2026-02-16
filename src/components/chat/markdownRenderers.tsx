import type { Components } from 'react-markdown'
import SQLBlock from './SQLBlock'

/**
 * Shared ReactMarkdown component overrides for AI response rendering.
 * Used by both MessageBubble (saved messages) and Chat (streaming text).
 */
export const markdownComponents: Components = {
  // Emoji-prefixed paragraphs become styled section headers
  p({ children }) {
    const first = Array.isArray(children) ? children[0] : children
    const text = typeof first === 'string' ? first : ''
    const isEmojiHeader = /^[\p{Emoji_Presentation}\p{Extended_Pictographic}]/u.test(text.trim())

    if (isEmojiHeader) {
      return (
        <div className="mt-5 mb-2 pb-1.5 border-b border-gray-100 font-semibold text-gray-900">
          {children}
        </div>
      )
    }
    return <p>{children}</p>
  },

  // Headings with sage-colored left border accents
  h1({ children }) {
    return (
      <h1 className="text-xl font-bold text-gray-900 mt-6 mb-3 pl-3 border-l-4 border-sage-600">
        {children}
      </h1>
    )
  },
  h2({ children }) {
    return (
      <h2 className="text-lg font-bold text-gray-900 mt-5 mb-2 pl-3 border-l-3 border-sage-500">
        {children}
      </h2>
    )
  },
  h3({ children }) {
    return (
      <h3 className="text-base font-semibold text-gray-800 mt-4 mb-2 pl-3 border-l-2 border-gray-300">
        {children}
      </h3>
    )
  },

  // Bold text — slightly darker
  strong({ children }) {
    return <strong className="font-semibold text-gray-900">{children}</strong>
  },

  // Blockquote — blue-tinted callout
  blockquote({ children }) {
    return (
      <blockquote className="my-3 pl-4 pr-3 py-2 border-l-4 border-blue-300 bg-blue-50/50 rounded-r-lg text-gray-700 [&>p]:my-1">
        {children}
      </blockquote>
    )
  },

  // Lists — better spacing and bullet color
  ul({ children }) {
    return (
      <ul className="my-2 pl-5 space-y-1 list-disc marker:text-gray-400">
        {children}
      </ul>
    )
  },
  ol({ children }) {
    return (
      <ol className="my-2 pl-5 space-y-1 list-decimal marker:text-gray-400">
        {children}
      </ol>
    )
  },
  li({ children }) {
    return <li className="pl-1 leading-relaxed">{children}</li>
  },

  // Horizontal rule — styled section divider
  hr() {
    return <hr className="my-6 border-t-2 border-gray-100" />
  },

  // Links — sage-colored, open in new tab
  a({ href, children }) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sage-600 hover:text-sage-700 hover:underline transition-colors"
      >
        {children}
      </a>
    )
  },

  // Code blocks — keep existing SQL detection
  code({ className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || '')
    const codeString = String(children).replace(/\n$/, '')

    if (match && match[1] === 'sql') {
      return <SQLBlock code={codeString} />
    }

    if (!className) {
      return <code {...props}>{children}</code>
    }

    return (
      <code className={className} {...props}>
        {children}
      </code>
    )
  },

  // Table — keep existing styling
  table({ children }) {
    return (
      <div className="overflow-x-auto my-3 border border-gray-200 rounded-lg">
        <table className="w-full text-sm">{children}</table>
      </div>
    )
  },
  thead({ children }) {
    return <thead className="bg-gray-50">{children}</thead>
  },
  th({ children }) {
    return (
      <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 whitespace-nowrap">
        {children}
      </th>
    )
  },
  td({ children }) {
    const text = String(children ?? '')
    const pctMatch = text.match(/^([+-]?\d+\.?\d*)%$/)
    let colorClass = 'text-gray-700'
    if (pctMatch) {
      const val = parseFloat(pctMatch[1])
      if (val > 0) colorClass = 'text-green-600 font-medium'
      else if (val < 0) colorClass = 'text-red-600 font-medium'
    }
    if (/good|excellent/i.test(text)) colorClass = 'text-green-600 font-medium'
    if (/poor|critical|bad/i.test(text)) colorClass = 'text-red-600 font-medium'
    if (/average|moderate|ok/i.test(text)) colorClass = 'text-amber-600 font-medium'

    return (
      <td className={`px-4 py-2.5 whitespace-nowrap ${colorClass}`}>
        {children}
      </td>
    )
  },
  tr({ children }) {
    return <tr className="border-b border-gray-100 hover:bg-gray-50/50">{children}</tr>
  },
}
