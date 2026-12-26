import results from '../../../../docs/benchmark-results.json'
import './benchmarks.css'

const metrics = [
  ...([
    { label: 'TypeScript + JSX', bundles: results.bundles.tsx },
    ...results.bundles.languageSets.map(({ languages, results }) => ({
      label: `${languages.length} languages`,
      bundles: results,
    })),
  ]).map(({ label, bundles }) => ({
    id: label,
    label,
    unit: 'KiB gzip',
    values: results.engines.map(engine => {
      const value = bundles.find(bundle => bundle.engine === engine.id)?.gzip
      return value === undefined ? undefined : value / 1024
    }),
  })),
  {
    id: 'time',
    label: '100 KiB TypeScript',
    unit: 'ms',
    values: results.engines.map(engine =>
      results.results.find(row => row.engine === engine.id && row.targetKiB === 100)?.milliseconds
    ),
  },
]
const maxima = metrics.map(metric => Math.max(0, ...metric.values.map(value => value ?? 0)))

export default function Benchmarks() {
  return (
    <section className="benchmarks" id="benchmarks" aria-labelledby="benchmarks-title">
      <h2 id="benchmarks-title">Benchmark</h2>
      <table className="benchmarks__table">
        <thead>
          <tr>
            <th scope="col"><span className="benchmarks__sr-only">Library</span></th>
            {metrics.map(metric => (
              <th scope="col" key={metric.id}>
                {metric.label} <span className="benchmarks__unit">{metric.unit}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {results.engines.map((engine, index) => (
            <tr key={engine.id} data-engine={engine.id}>
              <th scope="row" title={`${engine.label} ${engine.version}`}>{engine.label}</th>
              {metrics.map((metric, metricIndex) => {
                const value = metric.values[index]
                return (
                  <td key={metric.id}>
                    <div className="benchmarks__measurement">
                      <span className="benchmarks__track" aria-hidden="true">
                        {value !== undefined && <span style={{ width: `${maxima[metricIndex] ? value / maxima[metricIndex] * 100 : 0}%` }} />}
                      </span>
                      <span className="benchmarks__value">{value === undefined ? '—' : value.toFixed(2)}</span>
                    </div>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <a className="benchmarks__methodology" href="https://github.com/huozhi/sugar-high/blob/main/docs/BENCHMARK.md">Methodology ↗</a>
      <div className="benchmarks__explanation">
        <h3>Small parser, just enough context</h3>
        <p>
          Regex matches can misclassify tokens without context. Sugar High’s small parser
          tracks “loose context” for highlighting—far lighter than an abstract syntax
          tree (AST). This helps keep tokens in context while balancing correctness,
          bundle size, and speed.
        </p>
      </div>
    </section>
  )
}
