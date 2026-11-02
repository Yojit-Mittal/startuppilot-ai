export type SecurityAuditItem = {
  area: 'OWASP Top 10' | 'Authentication' | 'Authorization' | 'Injection' | 'XSS' | 'CSRF' | 'SSRF' | 'Broken access control' | 'Secrets management';
  control: string;
  owner: 'middleware' | 'server-actions' | 'services' | 'database' | 'configuration';
};

export const securityAuditChecklist: SecurityAuditItem[] = [
  { area: 'OWASP Top 10', control: 'Validate all server-action and API payloads with Zod schemas.', owner: 'server-actions' },
  { area: 'Authentication', control: 'Validate Supabase tokens with getUser before trusting session state.', owner: 'server-actions' },
  { area: 'Authorization', control: 'Enforce workspace roles and project permissions on every mutation.', owner: 'services' },
  { area: 'Injection', control: 'Use Prisma query builders or parameterized raw SQL only.', owner: 'database' },
  { area: 'XSS', control: 'Apply CSP and sanitize untrusted text before rendering diagnostic output.', owner: 'middleware' },
  { area: 'CSRF', control: 'Reject unsafe cross-origin requests in middleware.', owner: 'middleware' },
  { area: 'SSRF', control: 'Disallow user-controlled server fetch destinations in production services.', owner: 'services' },
  { area: 'Broken access control', control: 'Protect dashboard and admin prefixes before route handlers execute.', owner: 'middleware' },
  { area: 'Secrets management', control: 'Validate required production environment variables and redact sensitive logs.', owner: 'configuration' },
];
