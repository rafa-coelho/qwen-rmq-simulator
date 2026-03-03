'use client';

import React from 'react';
import { useTranslations } from 'next-intl';

interface ToolbarProps {
  onAddNode: (type: 'producer' | 'exchange' | 'queue' | 'consumer') => void;
  onOpenTemplates: () => void;
  onGridToggle: () => void;
  onSnapToggle: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onClearCanvas: () => void;
  gridEnabled: boolean;
  snapEnabled: boolean;
  zoom: number;
}

export function Toolbar({
  onAddNode,
  onOpenTemplates,
  onGridToggle,
  onSnapToggle,
  onZoomIn,
  onZoomOut,
  onResetView,
  onClearCanvas,
  gridEnabled,
  snapEnabled,
  zoom,
}: ToolbarProps) {
  const t = useTranslations('toolbar');

  return (
    <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
      {/* Add nodes */}
      <div className="bg-gray-800/90 backdrop-blur-sm rounded-lg p-2 shadow-xl border border-gray-700">
        <h3 className="text-xs text-gray-400 font-semibold mb-2 px-2">{t('title')}</h3>
        <div className="flex flex-col gap-1">
          <button
            onClick={() => onAddNode('producer')}
            className="flex items-center gap-2 px-3 py-2 bg-producer hover:bg-producer-light text-white rounded-md text-sm font-medium transition-colors"
          >
            <span className="w-4 h-4 rounded-full bg-white/30" />
            {t('addProducer')}
          </button>
          <button
            onClick={() => onAddNode('exchange')}
            className="flex items-center gap-2 px-3 py-2 bg-exchange hover:bg-exchange-light text-white rounded-md text-sm font-medium transition-colors"
          >
            <span className="w-4 h-4 rounded bg-white/30" />
            {t('addExchange')}
          </button>
          <button
            onClick={() => onAddNode('queue')}
            className="flex items-center gap-2 px-3 py-2 bg-queue hover:bg-queue-light text-white rounded-md text-sm font-medium transition-colors"
          >
            <span className="w-4 h-4 rounded-sm bg-white/30" />
            {t('addQueue')}
          </button>
          <button
            onClick={() => onAddNode('consumer')}
            className="flex items-center gap-2 px-3 py-2 bg-consumer hover:bg-consumer-light text-white rounded-md text-sm font-medium transition-colors"
          >
            <span className="w-4 h-4 rounded-full bg-white/30" />
            {t('addConsumer')}
          </button>
        </div>
      </div>

      {/* Templates */}
      <button
        onClick={onOpenTemplates}
        className="bg-purple-600/90 hover:bg-purple-500 backdrop-blur-sm text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-xl border border-purple-500"
      >
        📋 {t('templates')}
      </button>

      {/* View controls */}
      <div className="bg-gray-800/90 backdrop-blur-sm rounded-lg p-2 shadow-xl border border-gray-700">
        <div className="flex flex-col gap-1">
          <button
            onClick={onGridToggle}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              gridEnabled ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {t('grid')}: {gridEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={onSnapToggle}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              snapEnabled ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {t('snap')}: {snapEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Zoom controls */}
      <div className="bg-gray-800/90 backdrop-blur-sm rounded-lg p-2 shadow-xl border border-gray-700">
        <div className="flex flex-col gap-1">
          <button
            onClick={onZoomIn}
            className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white rounded-md text-xs font-medium transition-colors"
          >
            🔍+ {t('zoomIn')}
          </button>
          <button
            onClick={onZoomOut}
            className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white rounded-md text-xs font-medium transition-colors"
          >
            🔍- {t('zoomOut')}
          </button>
          <div className="text-center text-xs text-gray-400 py-1">
            {Math.round(zoom * 100)}%
          </div>
          <button
            onClick={onResetView}
            className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white rounded-md text-xs font-medium transition-colors"
          >
            {t('resetView')}
          </button>
        </div>
      </div>

      {/* Clear canvas */}
      <button
        onClick={onClearCanvas}
        className="bg-red-600/90 hover:bg-red-500 backdrop-blur-sm text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-xl border border-red-500"
      >
        🗑️ {t('clearCanvas')}
      </button>
    </div>
  );
}
