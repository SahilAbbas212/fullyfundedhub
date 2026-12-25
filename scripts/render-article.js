import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Match the public article's Markdown rendering; raw HTML remains disabled.
export function renderArticle(content) {
  const markdown = String(content || '').replace(/^# [^\n]+\n/, '');
  return renderToStaticMarkup(
    React.createElement(ReactMarkdown, {
      remarkPlugins: [remarkGfm],
      components: { h1: ({children}) => React.createElement('h2', null, children) },
    }, markdown),
  );
}
