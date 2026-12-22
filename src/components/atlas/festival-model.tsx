import { createElement, useCallback, useRef, useState } from 'react';
import { Box, Minus, Plus, ScanLine } from 'lucide-react';
import { useAtlas } from './context';
import { assetUrl, type Text } from '@/data/atlas';

type FestivalModelData = {
  path: string;
  name: Text;
  description: Text;
};

type ModelViewerElement = HTMLElement & { zoom(steps: number): void };

type ViewerState = 'idle' | 'loading' | 'ready' | 'error';

export function FestivalModel({ model }: { model: FestivalModelData }) {
  const { lang, t } = useAtlas();
  const [state, setState] = useState<ViewerState>('idle');
  const viewer = useRef<ModelViewerElement | null>(null);

  const observeViewer = useCallback((element: HTMLElement | null) => {
    if (!element) return;
    viewer.current = element as ModelViewerElement;
    const showError = () => setState('error');
    element.addEventListener('error', showError);
    return () => {
      viewer.current = null;
      element.removeEventListener('error', showError);
    };
  }, []);

  async function openViewer() {
    setState('loading');
    try {
      await import('@google/model-viewer');
      setState('ready');
    } catch {
      setState('error');
    }
  }

  return (
    <section className="festival-model" aria-labelledby="festival-model-title">
      <div className="festival-model-info">
        <h2 id="festival-model-title"><Box size={24}/>{model.name[lang]}</h2>
        <p>{model.description[lang]}</p>
        {state !== 'ready' && (
          <button type="button" className="primary-button" onClick={openViewer} disabled={state === 'loading'}>
            {t(state === 'loading' ? 'loadingModel' : 'openModel')}
          </button>
        )}
        {state === 'error' && <p role="status">{t('modelError')}</p>}
      </div>
      {state === 'ready' && (
        <div
          className="festival-model-stage"
          onWheelCapture={event => {
            if (!event.ctrlKey) event.stopPropagation();
          }}
        >
          {createElement(
            'model-viewer',
            {
              ref: observeViewer,
              src: assetUrl(model.path),
              alt: model.name[lang],
              'camera-controls': '',
              'interaction-prompt': 'none',
              'touch-action': 'pan-y',
              'shadow-intensity': '0.7',
              loading: 'eager',
              ar: '',
              'ar-modes': 'webxr scene-viewer quick-look',
            },
            <button type="button" slot="ar-button" className="primary-button festival-model-ar">
              <ScanLine size={17}/>{t('viewModelInAr')}
            </button>,
          )}
          <div className="festival-model-toolbar">
            <p className="festival-model-hint">{t('modelHint')}</p>
            <div className="festival-model-zoom">
              <button type="button" onClick={() => viewer.current?.zoom(4)} aria-label={t('zoomInModel')}>
                <Plus size={18}/>
              </button>
              <button type="button" onClick={() => viewer.current?.zoom(-4)} aria-label={t('zoomOutModel')}>
                <Minus size={18}/>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
