import CodeWall from './code-wall'
import LiveEditor from './live-editor'
import InstallBanner from './components/install-banner'
import HeroAnimation from './components/code-animation'
import Benchmarks from './components/benchmarks'
import StreamingDemo from './components/streaming-demo'
import TerminalDemo from './components/terminal-demo'
import SizeLabel from './components/size-label'
import { SyntaxThemeProvider } from './syntax-theme-context'

export default function Page() {
  return (
    <>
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
      <TerminalDemo />
      <StreamingDemo />
      <Benchmarks />
    </>
  )
}
