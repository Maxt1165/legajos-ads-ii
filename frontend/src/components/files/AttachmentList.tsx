import { useState } from 'react'
import { shortDate } from '../../lib/format'
import { ActionLink, Button, ButtonGroup, Panel } from '../ui'
import type { PreviewFile } from './FilePreview'
import { FilePreview } from './FilePreview'
type VersionedFile = PreviewFile & { id: string; version: number; date: string }

export function AttachmentList({ files }: { files: VersionedFile[] }) {
  const [preview, setPreview] = useState<VersionedFile | null>(null)
  return <div className="ui-stack">
    {files.map(file => <div className="dashboard-row" key={file.id}>
      <div>
        <strong>{file.name}</strong>
        <p className="ui-muted">Versión {file.version} · {shortDate(file.date.slice(0, 10))}</p>
      </div>
      <ButtonGroup label={`Acciones de ${file.name}`}>
        <Button variant="secondary" onClick={() => setPreview(file)}>Previsualizar</Button>
        <ActionLink variant="ghost" href={file.content} download={file.name}>Descargar</ActionLink>
      </ButtonGroup>
    </div>)}
    {preview && <Panel className="ui-stack" aria-label={`Vista previa de ${preview.name}`}>
      <div className="section-heading">
        <strong>{preview.name}
        </strong>
        <Button variant="ghost" onClick={() => setPreview(null)}>Cerrar vista previa</Button>
      </div>
      <FilePreview file={preview} />
    </Panel>}
  </div>
}

