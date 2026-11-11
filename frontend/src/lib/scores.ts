export function totalScore(scores: number[]) {
  // Sumar los decimales expresados sin redondear cada ítem ni el umbral de 55.
  const parts = scores.map((value) => {
    if (!Number.isFinite(value)) throw new RangeError('Puntaje no finito')
    const [coefficient, exponent = '0'] = value.toString().split('e')
    const [whole, fraction = ''] = coefficient.split('.')
    return {
      units: BigInt(whole + fraction),
      places: fraction.length - Number(exponent),
    }
  })
  const places = Math.max(0, ...parts.map((part) => part.places))
  const units = parts.reduce(
    (sum, part) => sum + part.units * 10n ** BigInt(places - part.places),
    0n,
  )
  return Number(`${units}e-${places}`)
}
