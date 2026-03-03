'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';

export default function LearnPage() {
  const t = useTranslations('learn');
  const tSections = useTranslations('learn.sections');

  const sections = [
    {
      key: 'introduction',
      icon: '📚',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      key: 'producer',
      icon: '📤',
      color: 'from-purple-500 to-pink-500',
    },
    {
      key: 'exchange',
      icon: '🔄',
      color: 'from-yellow-500 to-orange-500',
    },
    {
      key: 'queue',
      icon: '📦',
      color: 'from-cyan-500 to-blue-500',
    },
    {
      key: 'consumer',
      icon: '📥',
      color: 'from-pink-500 to-rose-500',
    },
    {
      key: 'bindings',
      icon: '🔗',
      color: 'from-green-500 to-emerald-500',
    },
    {
      key: 'ack',
      icon: '✅',
      color: 'from-indigo-500 to-purple-500',
    },
    {
      key: 'dlq',
      icon: '⚰️',
      color: 'from-gray-500 to-slate-500',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Header */}
      <header className="border-b border-gray-700 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-2xl">🐰</Link>
            <h1 className="text-xl font-bold text-white">{t('title')}</h1>
          </div>
          <Link
            href="/"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-md text-sm font-medium transition-colors"
          >
            ← Back to Simulator
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            {t('title')}
          </h2>
          <p className="text-xl text-gray-400">
            {t('subtitle')}
          </p>
        </div>
      </section>

      {/* Content Sections */}
      <section className="py-12 px-4">
        <div className="max-w-4xl mx-auto space-y-8">
          {sections.map((section) => (
            <article
              key={section.key}
              className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 overflow-hidden hover:border-gray-600 transition-colors"
            >
              <div className={`h-2 bg-gradient-to-r ${section.color}`} />
              <div className="p-8">
                <div className="flex items-start gap-4">
                  <div className="text-4xl">{section.icon}</div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-white mb-4">
                      {tSections(`${section.key}.title`)}
                    </h3>
                    <p className="text-gray-300 leading-relaxed">
                      {tSections(`${section.key}.content`)}
                    </p>
                    
                    {/* Exchange types subsection */}
                    {section.key === 'exchange' && (
                      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-gray-700/50 rounded-lg p-4">
                          <h4 className="font-semibold text-yellow-400 mb-2">🎯 Direct</h4>
                          <p className="text-sm text-gray-400">
                            {tSections('exchange.types.direct')}
                          </p>
                        </div>
                        <div className="bg-gray-700/50 rounded-lg p-4">
                          <h4 className="font-semibold text-yellow-400 mb-2">📢 Fanout</h4>
                          <p className="text-sm text-gray-400">
                            {tSections('exchange.types.fanout')}
                          </p>
                        </div>
                        <div className="bg-gray-700/50 rounded-lg p-4">
                          <h4 className="font-semibold text-yellow-400 mb-2">🏷️ Topic</h4>
                          <p className="text-sm text-gray-400">
                            {tSections('exchange.types.topic')}
                          </p>
                        </div>
                        <div className="bg-gray-700/50 rounded-lg p-4">
                          <h4 className="font-semibold text-yellow-400 mb-2">📋 Headers</h4>
                          <p className="text-sm text-gray-400">
                            {tSections('exchange.types.headers')}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* ACK types subsection */}
                    {section.key === 'ack' && (
                      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-gray-700/50 rounded-lg p-4">
                          <h4 className="font-semibold text-green-400 mb-2">⚡ Auto ACK</h4>
                          <p className="text-sm text-gray-400">
                            {tSections('ack.autoAck')}
                          </p>
                        </div>
                        <div className="bg-gray-700/50 rounded-lg p-4">
                          <h4 className="font-semibold text-blue-400 mb-2">🖐 Manual ACK</h4>
                          <p className="text-sm text-gray-400">
                            {tSections('ack.manualAck')}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Quick Reference */}
      <section className="py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-r from-blue-900/50 to-purple-900/50 rounded-2xl border border-blue-700/50 p-8">
            <h3 className="text-2xl font-bold text-white mb-6">📖 Quick Reference</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-blue-400 mb-3">Exchange Routing Patterns</h4>
                <ul className="space-y-2 text-gray-300 text-sm">
                  <li className="flex items-center gap-2">
                    <span className="text-yellow-400">•</span>
                    <strong>Direct:</strong> Exact routing key match
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-yellow-400">•</span>
                    <strong>Fanout:</strong> Broadcast to all queues
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-yellow-400">•</span>
                    <strong>Topic:</strong> Wildcard patterns (* and #)
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-yellow-400">•</span>
                    <strong>Headers:</strong> Header key/value matching
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-purple-400 mb-3">Best Practices</h4>
                <ul className="space-y-2 text-gray-300 text-sm">
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    Use durable queues for important messages
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    Implement manual ACK for critical processing
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    Configure DLQ for failed messages
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    Set appropriate prefetch counts
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-700 py-8 px-4 mt-12">
        <div className="max-w-4xl mx-auto text-center text-gray-500 text-sm">
          <p>RabbitMQ Visual Simulator - Educational Tool</p>
          <p className="mt-2">
            Built with Next.js, TypeScript, and ❤️
          </p>
        </div>
      </footer>
    </div>
  );
}
