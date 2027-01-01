import results from '../../../../docs/benchmark-results.json'
import './benchmarks.css'

const kib = (bytes: number) => bytes / 1024
const sizes = results.bundles.languageSets[results.bundles.languageSets.length - 1]
const typescript = results.bundles.tsx.find(bundle => bundle.engine === 'sugar-high')!

/** Every library with its value, smallest first, and how many times the Sugar High value it is. */
function rank(valueOf: (engine: string) => number) {
  const own = valueOf('sugar-high')
  return results.engines
    .map(engine => ({ ...engine, value: valueOf(engine.id), ratio: valueOf(engine.id) / own }))
    .sort((a, b) => a.value - b.value)
}

const charts = [
  {
    id: 'size',
    title: 'Size',
    detail: `${sizes.languages.length} shared languages, gzip`,
    unit: 'KiB',
    rows: rank(id => kib(sizes.results.find(bundle => bundle.engine === id)!.gzip)),
  },
  {
    id: 'time',
    title: 'Speed',
    detail: '100 KiB of TypeScript',
    unit: 'ms',
    rows: rank(id => results.browser.results.find(row => row.engine === id && row.targetKiB === 100)!.milliseconds),
  },
]
export default function Benchmarks() {
  return (
    <section className="benchmarks" id="benchmarks" aria-labelledby="benchmarks-title">
      <h2 id="benchmarks-title">Benchmark</h2>
      <div className="benchmarks__charts">
        {charts.map(({ id, title, detail, unit, rows }) => (
          <table className="benchmarks__chart" key={id}>
            <caption>{title} <span>{detail}</span></caption>
            <thead className="benchmarks__sr-only">
              <tr>
                <th scope="col">Library</th>
                <td />
                <th scope="col">{unit}</th>
                <th scope="col">Compared with Sugar High</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row.id} data-engine={row.id}>
                  <th scope="row">
                    {row.label} <span className="benchmarks__version">{row.version}</span>
                  </th>
                  <td className="benchmarks__bar" aria-hidden="true">
                    <span style={{ width: `${row.value / rows[rows.length - 1].value * 100}%` }} />
                  </td>
                  <td className="benchmarks__value">{row.value.toFixed(2)} {unit}</td>
                  <td className="benchmarks__ratio">{row.id === 'sugar-high' ? '' : `${row.ratio.toFixed(1)}×`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>
      <p className="benchmarks__note">
        Shorter is better. Sugar High with only TypeScript and JSX is {kib(typescript.gzip).toFixed(2)}&nbsp;KiB.
      </p>
      <a className="benchmarks__methodology" href="https://github.com/huozhi/sugar-high/blob/main/docs/BENCHMARK.md">Methodology ↗</a>
    </section>
  )
}
