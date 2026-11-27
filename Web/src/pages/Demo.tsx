"""
Demo Page - Hiển thị tất cả components với animations và Dark Mode
"""

import React, { useState } from 'react';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Card from '../components/Card';

export default function DemoPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100 dark:from-[var(--bg-primary)] dark:to-[var(--bg-secondary)] p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="text-center space-y-4 animate-fade-in">
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-[var(--text-primary)]">
            WEARSY Components Demo
          </h1>
          <p className="text-neutral-600 dark:text-[var(--text-secondary)] max-w-xl mx-auto">
            Bộ components với Tailwind CSS, animations mượt mà và Dark Mode support
          </p>
        </header>

        {/* Buttons Section */}
        <section className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-[var(--text-primary)] mb-4">
            🎨 Button Components
          </h2>
          
          <div className="flex flex-wrap gap-4 justify-center animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            {/* Primary Button */}
            <Button variant="primary" size="sm">Primary Small</Button>
            <Button variant="primary" size="md">Primary Medium</Button>
            <Button variant="primary" size="lg">Primary Large</Button>
            
            {/* Secondary Button */}
            <Button variant="secondary" size="sm">Secondary Small</Button>
            <Button variant="secondary" size="md">Secondary Medium</Button>
            <Button variant="secondary" size="lg">Secondary Large</Button>
            
            {/* Ghost Button */}
            <Button variant="ghost" size="sm">Ghost Small</Button>
            <Button variant="ghost" size="md">Ghost Medium</Button>
            <Button variant="ghost" size="lg">Ghost Large</Button>
          </div>
        </section>

        {/* Cards Section */}
        <section className="animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-[var(--text-primary)] mb-4">
            📇 Card Components
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            {/* Card with Icon */}
            <Card title="Product Card" description="Một sản phẩm mẫu với icon và hover effect">
              <p>Đây là nội dung của card. Hover để xem hiệu ứng mượt mà.</p>
            </Card>

            {/* Card without Icon */}
            <Card title="Simple Card" description="Card đơn giản không có icon">
              <p>Nội dung cơ bản cho card.</p>
            </Card>
          </div>
        </section>

        {/* Modal Section */}
        <section className="animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-[var(--text-primary)] mb-4">
            🪟 Modal Component
          </h2>
          
          <div className="flex flex-wrap gap-4 justify-center animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
            <Button variant="primary" size="lg" onClick={() => setIsModalOpen(true)} icon={
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
            }>
              Open Modal
            </Button>
          </div>
        </section>

        {/* Dark Mode Toggle */}
        <section className="animate-fade-in-up" style={{ animationDelay: '0.7s' }}>
          <button
            onClick={() => document.documentElement.classList.toggle('dark')}
            className="flex items-center gap-3 px-6 py-3 rounded-lg bg-white dark:bg-[var(--bg-card)] border border-neutral-200 dark:border-white/10 hover:shadow-md transition-all duration-300 animate-fade-in-up"
            style={{ animationDelay: '0.8s' }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              {document.documentElement.classList.contains('dark') ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
              )}
            </svg>
            <span className="font-medium">Toggle Dark Mode</span>
          </button>
        </section>

      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Welcome to WEARSY"
      >
        <div className="space-y-4">
          <p className="text-neutral-600 dark:text-[var(--text-secondary)]">
            Đây là modal demo với:
          </p>
          <ul className="list-disc list-inside space-y-2 text-sm text-neutral-700 dark:text-[var(--text-muted)]">
            <li>Smooth fade & scale animations</li>
            <li>Backdrop blur effect</li>
            <li>Focus trap khi mở</li>
            <li>Keyboard navigation (Escape để đóng)</li>
            <li>Click outside để đóng</li>
          </ul>
        </div>
      </Modal>
    </div>
  );
}
