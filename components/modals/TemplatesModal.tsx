'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { Template } from '@/templates';

interface TemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: Template) => void;
}

export function TemplatesModal({ isOpen, onClose, onSelectTemplate }: TemplatesModalProps) {
  const t = useTranslations('templates');

  const templateList = [
    {
      id: 'work-queue',
      name: t('workQueue'),
      description: t('workQueueDesc'),
      icon: '📦',
    },
    {
      id: 'pubsub',
      name: t('pubSub'),
      description: t('pubSubDesc'),
      icon: '📢',
    },
    {
      id: 'direct-routing',
      name: t('directRouting'),
      description: t('directRoutingDesc'),
      icon: '🎯',
    },
    {
      id: 'topic-routing',
      name: t('topicRouting'),
      description: t('topicRoutingDesc'),
      icon: '🏷️',
    },
    {
      id: 'headers-routing',
      name: t('headersRouting'),
      description: t('headersRoutingDesc'),
      icon: '📋',
    },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-gray-800 rounded-xl shadow-2xl border border-gray-700 w-full max-w-2xl mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">{t('title')}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors text-xl"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto">
          {templateList.map((template) => (
            <button
              key={template.id}
              onClick={() => {
                onSelectTemplate({ id: template.id } as Template);
                onClose();
              }}
              className="flex flex-col items-start p-4 bg-gray-700/50 hover:bg-gray-700 rounded-lg border border-gray-600 hover:border-blue-500 transition-all group text-left"
            >
              <div className="text-3xl mb-2">{template.icon}</div>
              <h3 className="text-white font-semibold group-hover:text-blue-400 transition-colors">
                {template.name}
              </h3>
              <p className="text-gray-400 text-sm mt-1">{template.description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
