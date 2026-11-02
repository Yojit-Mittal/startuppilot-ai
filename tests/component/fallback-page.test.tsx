import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FallbackPage } from '@/components/system';

describe('FallbackPage', () => {
  it('renders accessible fallback content', () => {
    const html = renderToStaticMarkup(<FallbackPage statusCode={403} title="Access denied" description="Permission required." actionHref="/dashboard" actionLabel="Back" />);
    expect(html).toContain('Access denied');
    expect(html).toContain('Permission required.');
    expect(html).toContain('/dashboard');
  });
});
