import { TableContainer } from '../../components/ui'
import { number, rubric, totalScore } from './model'

export function ScoresTable({ scores }: { scores: number[] }) {
  return (
    <TableContainer label="Puntajes por rubro, tabla desplazable">
      <table className="data-table">
        <caption>Puntaje por rubro de evaluación</caption>
        <thead>
          <tr>
            <th scope="col">Rubro</th>
            <th scope="col">Obtenido</th>
            <th scope="col">Máximo</th>
          </tr>
        </thead>
        <tbody>
          {rubric.map(([label, max], i) => (
            <tr key={label}>
              <th scope="row">
                <span className="rubric-number">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {label}
              </th>
              <td>{number(scores[i])}</td>
              <td className="ui-muted">{max}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            <td>{number(totalScore(scores))}</td>
            <td>100</td>
          </tr>
        </tfoot>
      </table>
    </TableContainer>
  )
}
