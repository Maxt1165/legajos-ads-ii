import test from 'node:test'
import assert from 'node:assert/strict'
import {
  canReviewEvidence,
  evaluationIssues,
  finalReportIssues,
  latestValidation,
  number,
  recommendationAllowed,
  initialWorkspace,
  loadWorkspace,
  reportHtml,
  rubric,
  studentEvaluationItems,
  teachers,
  totalScore,
} from '../src/features/evaluation/model.ts'
import type { Report } from '../src/features/evaluation/model.ts'

test('los máximos suman 100 y los ejemplos respetan cada rubro', () => {
  assert.equal(
    rubric.reduce((sum, [, max]) => sum + max, 0),
    100,
  )
  for (const teacher of teachers) {
    assert.equal(teacher.scores.length, rubric.length)
    teacher.scores.forEach((score, index) => {
      assert.ok(score >= 0 && score <= rubric[index][1])
    })
  }
  assert.equal(totalScore(teachers[0].scores), 77.1)
  assert.equal(totalScore(teachers[1].scores), 50)
})

test('el umbral distingue 54.99 de 55 y suma centésimas sin ruido binario', () => {
  assert.ok(totalScore([25, 10, 10, 9.99]) < 55)
  assert.equal(totalScore([25, 10, 10, 10]), 55)
  assert.equal(totalScore([0.1, 0.2]), 0.3)
})

test('la recuperación local tolera datos ilegibles, incompletos y versiones ajenas', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  try {
    for (const raw of [
      '{',
      '{"version":2}',
      '{"version":1,"validations":[],"recommendations":[],"reports":[{}]}',
    ]) {
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: { getItem: () => raw },
      })
      const loaded = loadWorkspace()
      assert.deepEqual(loaded.workspace, initialWorkspace)
      assert.ok(loaded.notice)
    }
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: { getItem: () => JSON.stringify(initialWorkspace) },
    })
    assert.deepEqual(loadWorkspace(), {
      workspace: initialWorkspace,
      notice: '',
    })
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('Storage unavailable')
      },
    })
    assert.ok(loadWorkspace().notice)
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else Reflect.deleteProperty(globalThis, 'localStorage')
  }
})

test('la serialización HTML escapa texto libre y respeta las secciones opcionales', () => {
  const report: Report = {
    id: 'INF-TEST',
    teacherId: teachers[0].id,
    teacherName: teachers[0].name,
    category: teachers[0].category,
    department: teachers[0].department,
    process: teachers[0].process,
    kind: 'final',
    title: '<script>ejemplo</script>',
    createdAt: '2026-10-15T09:00:00-05:00',
    complete: true,
    scores: [...teachers[0].scores],
    includeDetails: true,
    includeValidation: true,
    recommendation: {
      id: 'REC-TEST',
      teacherId: teachers[0].id,
      kind: 'ratificar',
      reason: '<b>fundamento</b> & evidencia',
      createdAt: '2026-10-15T09:00:00-05:00',
    },
    validations: [
      {
        title: '<img src=x>',
        status: 'Observado',
        justification: 'Revisar <referencia>',
      },
    ],
  }
  const html = reportHtml(report)
  assert.ok(html.includes('&lt;script&gt;ejemplo&lt;/script&gt;'))
  assert.ok(html.includes('&lt;b&gt;fundamento&lt;/b&gt; &amp; evidencia'))
  assert.ok(html.includes('&lt;img src=x&gt;'))
  assert.ok(!html.includes('<script>'))
  assert.equal((html.match(/<tr>/g) ?? []).length, 12)
  const summary = reportHtml({
    ...report,
    kind: 'resumen',
    includeDetails: false,
    includeValidation: false,
    recommendation: null,
  })
  assert.ok(!summary.includes('<table>'))
  assert.ok(!summary.includes('<h2>Revisión documental</h2>'))
  assert.ok(summary.includes('Pendiente de emisión'))
})

test('el detalle por ítem coincide con los once puntajes de la consulta docente', () => {
  assert.equal(studentEvaluationItems.length, rubric.length)
  studentEvaluationItems.forEach((items, index) => {
    assert.equal(
      totalScore(items.map((item) => item.points)),
      teachers[0].scores[index],
    )
  })
})

test('no redondea a 55 valores de más de dos decimales ni notación científica', () => {
  assert.equal(totalScore([54.999]), 54.999)
  assert.equal(totalScore([54.99, 0.005]), 54.995)
  assert.ok(totalScore([54.99, 0.005]) < 55)
  assert.equal(totalScore([54.99, 1e-7]), 54.9900001)
  assert.equal(number(54.999), '54.999')
})

test('la edición documental respeta la fase y las muestras finalizadas son coherentes', () => {
  assert.equal(canReviewEvidence(teachers[0]), false)
  assert.equal(canReviewEvidence(teachers[2]), true)
  assert.deepEqual(evaluationIssues(teachers[0], initialWorkspace), [])
  assert.deepEqual(evaluationIssues(teachers[1], initialWorkspace), [])
  assert.ok(evaluationIssues(teachers[2], initialWorkspace).length)
  const changed = {
    ...initialWorkspace,
    validations: [
      ...initialWorkspace.validations,
      {
        id: 'VAL-NUEVA',
        evidenceId: 'D-001-02',
        verdict: 'aprobado' as const,
        justification: 'Revisión posterior',
        createdAt: '2026-10-15T10:00:00-05:00',
      },
    ],
  }
  assert.ok(evaluationIssues(teachers[0], changed).length)
})

test('una evidencia rechazada antes del cierre no se confunde con revisión pendiente', () => {
  const reviewed = {
    ...initialWorkspace,
    validations: initialWorkspace.validations.map((item) =>
      item.evidenceId === 'D-001-02'
        ? { ...item, verdict: 'rechazado' as const }
        : item,
    ),
  }
  assert.deepEqual(evaluationIssues(teachers[0], reviewed), [])
})

test('recomendación y promoción no se conceden solo por un puntaje o por abrir el formulario', () => {
  assert.equal(recommendationAllowed(teachers[0], 'proponer-promocion'), true)
  assert.equal(recommendationAllowed(teachers[1], 'ratificar'), false)
  assert.equal(recommendationAllowed(teachers[1], 'no-ratificar'), true)
  assert.equal(recommendationAllowed(teachers[2], 'no-ratificar'), false)
  assert.equal(
    recommendationAllowed(
      { ...teachers[0], promotionEligible: false },
      'proponer-promocion',
    ),
    false,
  )
})

test('el informe final requiere evaluación coherente y recomendación vigente del mismo docente', () => {
  assert.ok(finalReportIssues(teachers[0], initialWorkspace).length)
  const current = {
    ...initialWorkspace,
    recommendations: [
      {
        id: 'REC-ACTUAL',
        teacherId: teachers[0].id,
        kind: 'ratificar' as const,
        reason: 'Evaluación concluida',
        createdAt: '2026-10-15T09:00:00-05:00',
      },
    ],
  }
  assert.deepEqual(finalReportIssues(teachers[0], current), [])
  assert.ok(
    finalReportIssues(
      { ...teachers[0], evaluatedAt: '2026-10-15T12:00:00-05:00' },
      current,
    ).length,
  )
  assert.ok(finalReportIssues(teachers[1], current).length)
  const changed = {
    ...current,
    validations: [
      ...current.validations,
      {
        id: 'VAL-TARDIA',
        evidenceId: 'D-001-02',
        verdict: 'observado' as const,
        justification: 'Cambio posterior',
        createdAt: '2026-10-15T10:00:00-05:00',
      },
    ],
  }
  assert.ok(finalReportIssues(teachers[0], changed).length)
})

test('la actualización de datos precargados conserva el historial guardado y sus informes', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const legacy = {
    ...initialWorkspace,
    validations: [
      {
        ...initialWorkspace.validations[0],
        justification: 'Evidencia de muestra revisada antes del cierre de la evaluación.',
      },
      {
        id: 'VAL-LEGACY',
        evidenceId: 'D-001-02',
        verdict: 'observado' as const,
        justification: 'Observación previa que se conserva',
        createdAt: '2026-10-15T11:00:00-05:00',
      },
    ],
  }
  try {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: { getItem: () => JSON.stringify(legacy) },
    })
    const loaded = loadWorkspace().workspace
    assert.ok(loaded.validations.some((item) => item.id === 'VAL-LEGACY'))
    assert.equal(
      loaded.validations.find((item) => item.id === 'VAL-MUESTRA-01')?.justification,
      'Documentación revisada antes del cierre de la evaluación.',
    )
    assert.equal(
      loaded.validations.find((item) => item.id === 'VAL-LEGACY')?.justification,
      'Observación previa que se conserva',
    )
    assert.deepEqual(loaded.reports, legacy.reports)
    assert.equal(latestValidation(loaded, 'D-001-02')?.verdict, 'observado')
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else Reflect.deleteProperty(globalThis, 'localStorage')
  }
})
