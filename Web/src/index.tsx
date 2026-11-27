/**
 * WEARSY Components Demo
 * 
 * Manual implementation - no AI slop
 */

import React, { useState } from 'react';
import { Button, Modal, Card } from './index'; // Import our components

// ============================================
 * BUTTON COMPONENTS
 * ============================================

const PrimaryButton = () => (
  <Button variant="primary" size="md">
    Primary Action
  </Button>
);

const SecondaryButton = () => (
  <Button variant="secondary" size="sm">
    Secondary
  </Button>
);

const SuccessButton = ({ isLoading }) => (
  <Button variant="success" size="lg" isLoading={isLoading}>
    {isLoading ? 'Processing...' : 'Submit'}
  </Button>
);

const DangerButton = () => (
  <Button variant="danger" size="md">
    Delete Item
  </Button>
);

// ============================================
 * MODAL COMPONENTS
 * ============================================

const ConfirmModal = ({ isOpen, onClose }) => {
  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose}
      title="Confirm Action"
      size="md"
    >
      <div className="text-slate-600 dark:text-slate-300">
        Are you sure you want to proceed? This action cannot be undone.
      </div>
      <div className="flex gap-3 mt-6">
        <Button variant="primary" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="danger" onClick={() => {
          console.log('Action confirmed');
          onClose();
        }}>
          Confirm
        </Button>
      </div>
    </Modal>
  );
};

const LargeModal = ({ isOpen, onClose }) => (
  <Modal 
    isOpen={isOpen} 
    onClose={onClose}
    title="Large Content"
    size="lg"
  >
    <div className="space-y-4">
      <p className="text-slate-700 dark:text-slate-200">This is a larger modal demonstrating responsive sizing.</p>
      <Button variant="primary" onClick={onClose}>
        Close
      </Button>
    </div>
  </Modal>
);

// ============================================
 * CARD COMPONENTS
 * ============================================

const DefaultCard = () => (
  <Card variant="default">
    <div className="p-6 space-y-4">
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Default Card</h3>
      <p className="text-slate-600 dark:text-slate-300">
        A simple card with subtle border and shadow.
      </p>
    </div>
  </Card>
);

const ElevatedCard = () => (
  <Card variant="elevated">
    <div className="p-6 space-y-4">
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Elevated Card</h3>
      <p className="text-slate-600 dark:text-slate-300">
        A card with gradient background and enhanced shadow.
      </p>
    </div>
  </Card>
);

// ============================================
 * MAIN DEMO PAGE
 * ============================================

export default function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 shadow-sm border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">WEARSY Components</h1>
          <Button variant="primary" onClick={() => setIsModalOpen(true)} size="sm">
            Open Modal
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-12">
        
        {/* Button Section */}
        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Buttons</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <PrimaryButton />
            <SecondaryButton />
            <SuccessButton isLoading={isLoading} onClick={() => setIsLoading(true)} />
            <DangerButton />
          </div>
        </section>

        {/* Card Section */}
        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Cards</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <DefaultCard />
            <ElevatedCard />
          </div>
        </section>

        {/* Modal Demo */}
        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Modal</h2>
          <Button variant="secondary" onClick={() => setIsModalOpen(true)} size="lg">
            {isLoading ? 'Loading...' : 'Click to Open Modal'}
          </Button>
        </section>

      </main>

      {/* Confirm Modal */}
      <ConfirmModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
}
