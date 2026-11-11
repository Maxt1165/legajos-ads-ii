import { ActionLink } from '../ui'

export type PreviewFile = { name: string; content: string }
export function FilePreview({ file }: { file: PreviewFile }) {
  return file.content.startsWith('data:image/')
    ? <img className="max-h-96 max-w-full object-contain" src={file.content} alt={`Documento ${file.name}`} />
    : <object className="file-preview" data={file.content} type="application/pdf" aria-label={file.name}>
      <p>Descarga el archivo para visualizar este PDF. <ActionLink variant="ghost" href={file.content} download={file.name}>Descargar documento</ActionLink></p>
    </object>
}
