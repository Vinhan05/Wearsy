/**
 * Demo Page
 * 
 * Showcase all UI components with animations and dark mode support.
 */

import { Button } from "../components/ui/button"
import { Card } from "../components/ui/card"
import { Modal } from "../components/ui/modal"

// Design tokens imported as CSS variables
const colors = {
  primary: "var(--color-primary-600)",
  background: "var(--color-background-50)",
  foreground: "var(--color-foreground-900)",
  muted: "var(--color-muted-400)",
}

export default function DemoPage() {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border/20 sticky top-0 backdrop-blur-sm bg-background/80">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">UI Components Demo</h1>
          <Button 
            variant="outline" 
            onClick={() => setModalOpen(true)}
            className="gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4m0 4h.01" />
            </svg>
            Open Modal
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-12">
        {/* Buttons Section */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold mb-8">Buttons</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
          </div>
        </section>

        {/* Cards Section */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold mb-8">Cards</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card hoverEffect={true}>
              <CardContent className="space-y-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold">Hover Effect</h3>
                <p className="text-muted-foreground">Cards with smooth hover animations lift and glow.</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-4">
                <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-secondary">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold">Regular Card</h3>
                <p className="text-muted-foreground">Standard card with subtle border styling.</p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Modal Section */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold mb-8">Modal</h2>
          <Button 
            variant="outline" 
            onClick={() => setModalOpen(true)}
            className="gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 3H5a2 2 0 0 0-2 2v9m2-1h6m6 0a2 2 0 0 1 2 2v3.24A2 2 0 0 1 17.28 17H19a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2v-2a2 2 0 0 1-2-2H7.28A2 2 0 0 1 5 19V17a2 2 0 0 1 2-2h6" />
            </svg>
            Open Modal
          </Button>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/20 py-8">
        <div className="container mx-auto px-6 text-center text-muted-foreground">
          <p>Built with Tailwind CSS & Design Tokens</p>
        </div>
      </footer>

      {/* Modal */}
      <Modal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)}
        title="Welcome to the Modal"
      >
        <div className="space-y-4">
          <p>This modal demonstrates smooth animations and keyboard accessibility.</p>
          <Button onClick={() => setModalOpen(false)}>Close</Button>
        </div>
      </Modal>
    </div>
  )
}

function useState<T>(initial: T): [T, (v: T | ((prev: T) => T)) => void] {
  let state = initial
  return [(state), (v => { state = v; })]
}
