/**
 * Demo Page
 *
 * Showcase all UI components with animations and dark mode support.
 */

import { useState } from "react"
import { Button, Card, Modal } from "@/components/ui"

export default function DemoPage() {
  const [darkMode, setDarkMode] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <div className={`min-h-screen ${darkMode ? "bg-slate-950" : "bg-slate-50"}`}>
      {/* Header */}
      <header className="border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">UI Components Demo</h1>
          <Button
            variant={darkMode ? "outline" : "default"}
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? "Light Mode" : "Dark Mode"}
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-12">
        {/* Buttons Section */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8">Buttons</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button>Default</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
          </div>
        </section>

        {/* Loading Button */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8">Loading State</h2>
          <Button loading={true} size="lg" onClick={() => {}}>Clicking...</Button>
        </section>

        {/* Cards Section */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8">Cards</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card hoverEffect={true}>
              <CardHeader>
                <CardTitle>Analytics Dashboard</CardTitle>
                <CardDescription>View your metrics and insights</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">Total Revenue</span>
                  <span className="font-semibold text-primary">$12,345</span>
                </div>
                <Button variant="outline" className="w-full">View Details</Button>
              </CardContent>
            </Card>

            <Card hoverEffect={true}>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Your latest transactions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">Payment received</span>
                  <span className="font-semibold text-green-500">+$1,200</span>
                </div>
                <Button variant="outline" className="w-full">See All</Button>
              </CardContent>
            </Card>

            <Card hoverEffect={true}>
              <CardHeader>
                <CardTitle>Settings</CardTitle>
                <CardDescription>Manage your preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">Email notifications</span>
                  <span className="w-10 h-5 bg-primary rounded-full relative cursor-pointer">
                    <span className="absolute right-1 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full" />
                  </span>
                </div>
                <Button variant="outline" className="w-full">Edit Settings</Button>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Modal Section */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8">Modal</h2>
          <Button size="lg" onClick={() => setModalOpen(true)}>
            Open Modal
          </Button>
        </section>

        {/* Modal Content */}
        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Confirmation">
          <div className="space-y-4">
            <p className="text-muted-foreground">Are you sure you want to proceed?</p>
            <Button variant="destructive" onClick={() => setModalOpen(false)}>
              Confirm
            </Button>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
          </div>
        </Modal>
      </main>
    </div>
  )
}
