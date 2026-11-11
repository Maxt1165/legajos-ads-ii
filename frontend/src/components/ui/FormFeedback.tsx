import { Notice } from './Notice'

export function FormFeedback({ error, message }: { error?: string; message?: string }) {
  return <>{error && <Notice tone="danger">{error}</Notice>}{!error && message && <Notice tone="success">{message}</Notice>}</>
}
