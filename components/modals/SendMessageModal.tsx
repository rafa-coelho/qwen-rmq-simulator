'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Node } from '@/state/types';

interface SendMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (payload: string, routingKey: string, headers: Record<string, string>) => void;
  producers: Node[];
}

export function SendMessageModal({ isOpen, onClose, onSend, producers }: SendMessageModalProps) {
  const t = useTranslations('messages');
  const [selectedProducer, setSelectedProducer] = useState<string>('');
  const [payload, setPayload] = useState('Hello, World!');
  const [routingKey, setRoutingKey] = useState('');
  const [headers, setHeaders] = useState<Record<string, string>>({});
  const [newHeaderKey, setNewHeaderKey] = useState('');
  const [newHeaderValue, setNewHeaderValue] = useState('');

  const handleAddHeader = () => {
    if (newHeaderKey && newHeaderValue) {
      setHeaders({ ...headers, [newHeaderKey]: newHeaderValue });
      setNewHeaderKey('');
      setNewHeaderValue('');
    }
  };

  const handleRemoveHeader = (key: string) => {
    const { [key]: _, ...rest } = headers;
    setHeaders(rest);
  };

  const handleSend = () => {
    if (selectedProducer && payload) {
      onSend(payload, routingKey, headers);
      setPayload('Hello, World!');
      setRoutingKey('');
      setHeaders({});
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-gray-800 rounded-xl shadow-2xl border border-gray-700 w-full max-w-lg mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">{t('send')}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors text-xl"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Producer selection */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">Producer</label>
            <select
              value={selectedProducer}
              onChange={(e) => setSelectedProducer(e.target.value)}
              className="w-full bg-gray-700 text-white px-3 py-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a producer...</option>
              {producers.map((producer) => (
                <option key={producer.id} value={producer.id}>
                  {producer.name}
                </option>
              ))}
            </select>
          </div>

          {/* Payload */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">{t('payload')}</label>
            <textarea
              value={payload}
              onChange={(e) => setPayload(e.target.value)}
              rows={3}
              className="w-full bg-gray-700 text-white px-3 py-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          {/* Routing Key */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">{t('routingKey')}</label>
            <input
              type="text"
              value={routingKey}
              onChange={(e) => setRoutingKey(e.target.value)}
              placeholder="e.g., order.created, user.signup"
              className="w-full bg-gray-700 text-white px-3 py-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Headers */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">{t('headers')}</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                placeholder={t('key')}
                value={newHeaderKey}
                onChange={(e) => setNewHeaderKey(e.target.value)}
                className="flex-1 bg-gray-700 text-white px-3 py-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder={t('value')}
                value={newHeaderValue}
                onChange={(e) => setNewHeaderValue(e.target.value)}
                className="flex-1 bg-gray-700 text-white px-3 py-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleAddHeader}
                className="bg-gray-600 hover:bg-gray-500 text-white px-3 py-2 rounded-md text-sm transition-colors"
              >
                +
              </button>
            </div>
            {Object.keys(headers).length > 0 && (
              <div className="space-y-1">
                {Object.entries(headers).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between bg-gray-700/50 rounded px-2 py-1"
                  >
                    <span className="text-sm text-gray-300">
                      <span className="font-mono text-blue-400">{key}</span>: {value}
                    </span>
                    <button
                      onClick={() => handleRemoveHeader(key)}
                      className="text-red-400 hover:text-red-300 text-sm"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-700">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-300 hover:text-white transition-colors"
          >
            {t('cancel')}
          </button>
          <button
            onClick={handleSend}
            disabled={!selectedProducer || !payload}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-md text-sm font-medium transition-colors"
          >
            {t('sendMessage')}
          </button>
        </div>
      </div>
    </div>
  );
}
