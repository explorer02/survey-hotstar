'use client';

import { useEffect } from 'react';
import { initPreviewBridge } from '@/lib/previewBridge';

/** Mount once in root layout — enables localhost dev preview with npx cfm-sdk customize */
export function PreviewBridgeInit() {
  useEffect(() => {
    const cleanup = initPreviewBridge();
    return cleanup;
  }, []);
  return null;
}
