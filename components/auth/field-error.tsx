export function FieldError({ message }: { message?: string }) { return message ? <p role="alert" className="mt-1.5 text-xs text-rose-300">{message}</p> : null; }
