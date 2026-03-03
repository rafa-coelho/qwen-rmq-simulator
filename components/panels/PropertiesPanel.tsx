'use client';

import React, { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Node, ExchangeType, Binding } from '@/state/types';

interface PropertiesPanelProps {
  node: Node | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<Node>) => void;
  onAddBinding: (nodeId: string, binding: Binding) => void;
  onRemoveBinding: (nodeId: string, bindingId: string) => void;
  onUpdateBinding: (nodeId: string, bindingId: string, updates: Partial<Binding>) => void;
}

export function PropertiesPanel({
  node,
  isOpen,
  onClose,
  onUpdate,
  onAddBinding,
  onRemoveBinding,
  onUpdateBinding,
}: PropertiesPanelProps) {
  const t = useTranslations('properties');
  const [localNode, setLocalNode] = useState<Node | null>(node);
  const [newBinding, setNewBinding] = useState<{ routingKey: string; headers: Record<string, string> }>({
    routingKey: '',
    headers: {},
  });
  const [newHeaderKey, setNewHeaderKey] = useState('');
  const [newHeaderValue, setNewHeaderValue] = useState('');

  useEffect(() => {
    setLocalNode(node);
  }, [node]);

  if (!isOpen || !localNode) return null;

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalNode({ ...localNode, name: e.target.value });
  };

  const handleNameBlur = () => {
    onUpdate(localNode.id, { name: localNode.name });
  };

  const handleExchangeTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const exchangeType = e.target.value as ExchangeType;
    setLocalNode({ ...localNode, exchangeType } as Node);
    onUpdate(localNode.id, { exchangeType } as Partial<Node>);
  };

  const handleAutoAckChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const autoAck = e.target.checked;
    setLocalNode({ ...localNode, autoAck } as Node);
    onUpdate(localNode.id, { autoAck } as Partial<Node>);
  };

  const handleAddBinding = () => {
    if (newBinding.routingKey || Object.keys(newBinding.headers).length > 0) {
      onAddBinding(localNode.id, {
        id: `binding-${Date.now()}`,
        routingKey: newBinding.routingKey,
        headers: Object.keys(newBinding.headers).length > 0 ? newBinding.headers : undefined,
      });
      setNewBinding({ routingKey: '', headers: {} });
    }
  };

  const handleAddHeader = () => {
    if (newHeaderKey && newHeaderValue) {
      setNewBinding({
        ...newBinding,
        headers: { ...newBinding.headers, [newHeaderKey]: newHeaderValue },
      });
      setNewHeaderKey('');
      setNewHeaderValue('');
    }
  };

  const isExchange = localNode.type === 'exchange';
  const isConsumer = localNode.type === 'consumer';

  return (
    <div className="absolute top-4 right-4 z-20 w-80 bg-gray-800/95 backdrop-blur-sm rounded-lg shadow-2xl border border-gray-700 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700">
        <h3 className="text-white font-semibold">{t('title')}</h3>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white transition-colors"
        >
          ✕
        </button>
      </div>

      {/* Content */}
      <div className="p-4 max-h-[70vh] overflow-y-auto">
        {/* Name */}
        <div className="mb-4">
          <label className="block text-xs text-gray-400 mb-1">{t('name')}</label>
          <input
            type="text"
            value={localNode.name}
            onChange={handleNameChange}
            onBlur={handleNameBlur}
            className="w-full bg-gray-700 text-white px-3 py-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Exchange Type */}
        {isExchange && (
          <div className="mb-4">
            <label className="block text-xs text-gray-400 mb-1">{t('type')}</label>
            <select
              value={(localNode as any).exchangeType || 'direct'}
              onChange={handleExchangeTypeChange}
              className="w-full bg-gray-700 text-white px-3 py-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="direct">Direct</option>
              <option value="fanout">Fanout</option>
              <option value="topic">Topic</option>
              <option value="headers">Headers</option>
            </select>
          </div>
        )}

        {/* Auto ACK */}
        {isConsumer && (
          <div className="mb-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={(localNode as any).autoAck || false}
                onChange={handleAutoAckChange}
                className="w-4 h-4 rounded bg-gray-700 border-gray-600 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-white">{t('autoAck')}</span>
            </label>
          </div>
        )}

        {/* Bindings for Exchange */}
        {isExchange && (
          <div className="mt-6">
            <h4 className="text-sm text-gray-300 font-medium mb-2">{t('bindings')}</h4>
            
            {/* Existing bindings */}
            <div className="space-y-2 mb-3">
              {(localNode as any).bindings?.map((binding: Binding) => (
                <div
                  key={binding.id}
                  className="flex items-center justify-between bg-gray-700/50 rounded-md px-3 py-2"
                >
                  <div>
                    <div className="text-sm text-white font-mono">{binding.routingKey || '(empty)'}</div>
                    {binding.headers && (
                      <div className="text-xs text-gray-400">
                        {Object.entries(binding.headers).map(([k, v]) => `${k}: ${v}`).join(', ')}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => onRemoveBinding(localNode.id, binding.id)}
                    className="text-red-400 hover:text-red-300 text-sm"
                  >
                    ✕
                  </button>
                </div>
              ))}
              {(localNode as any).bindings?.length === 0 && (
                <p className="text-xs text-gray-500">{t('noBindings')}</p>
              )}
            </div>

            {/* Add binding */}
            {(localNode as any).exchangeType !== 'headers' ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder={t('routingKey')}
                  value={newBinding.routingKey}
                  onChange={(e) => setNewBinding({ ...newBinding, routingKey: e.target.value })}
                  className="flex-1 bg-gray-700 text-white px-3 py-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={handleAddBinding}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  {t('add')}
                </button>
              </div>
            ) : (
              <div>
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
                {Object.keys(newBinding.headers).length > 0 && (
                  <button
                    onClick={handleAddBinding}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
                  >
                    {t('addBinding')}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Queue info */}
        {localNode.type === 'queue' && (
          <div className="mt-4">
            <div className="text-sm text-gray-400">
              Messages: <span className="text-white font-medium">{(localNode as any).messages?.length || 0}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
