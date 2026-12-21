// src/widgets/widget-task-handler.tsx — widget olaylarını (eklendi, güncelle,
// yeniden boyutlandı, tıklandı) karşılar. index.js içinde kaydedilir.
import React from 'react';
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { MediumWordWidget, SmallWordWidget } from './WordWidgets';
import { getWidgetLocale, loadWidgetState } from './widgetData';
import { pushDigestToWatch } from './wearSync';

export const WIDGET_NAMES = ['LexisWordSmall', 'LexisWordMedium'] as const;

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  const { widgetInfo, widgetAction, renderWidget } = props;

  switch (widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED': {
      // Eklenme/periyodik güncellemede önbellek günü değiştiyse yeniden çeker.
      const [state, locale] = await Promise.all([
        loadWidgetState(widgetAction === 'WIDGET_ADDED'),
        getWidgetLocale(),
      ]);
      // Saati de güncel tut (uygulama açılmasa bile ~30 dk'da bir). Hata olursa widget etkilenmesin.
      pushDigestToWatch(state, locale).catch(() => {});
      renderWidget(
        widgetInfo.widgetName === 'LexisWordMedium' ? (
          <MediumWordWidget state={state} locale={locale} />
        ) : (
          <SmallWordWidget state={state} locale={locale} />
        ),
      );
      break;
    }
    default:
      // WIDGET_DELETED, WIDGET_CLICK (tıklamalar OPEN_URI ile uygulamayı açar)
      break;
  }
}
