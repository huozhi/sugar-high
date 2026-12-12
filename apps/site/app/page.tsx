import CodeWall from './code-wall'
import LiveEditor from './live-editor'
import InstallBanner from './components/install-banner'
import HeroAnimation from './components/code-animation'
import Benchmarks from './components/benchmarks'
import SizeLabel from './components/size-label'
import { SyntaxThemeProvider } from './syntax-theme-context'
import { ProductNav } from './product-nav'

export default function Page() {
  return (
    <>
      <ProductNav />
      <SyntaxThemeProvider>
        <CodeWall>
          <div className="header">
            <h1>
              <span className="big-title">Sugar High</span>
            </h1>
            <HeroAnimation />
            <SizeLabel />
          </div>
        </CodeWall>
        <LiveEditor languageSwitcher className="live-editor-section--home" />
        <InstallBanner />
      </SyntaxThemeProvider>
      <Benchmarks />
    </>
  )
}
