// src/widgets/WordWidgets.tsx — Android ana ekran widget arayüzleri.
//  - LexisWordSmall  (2x2): günün kelimesi + anlamı
//  - LexisWordMedium (4x2): kelime, anlam, örnek cümle, seri, hızlı quiz kısayolu
// Widget bileşenleri RN View/Text DEĞİL, react-native-android-widget'ın
// FlexWidget/TextWidget'larıdır (yerel Android view'lerine çevrilir).
import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';
import { isRtlLocale, widgetStringsFor } from './widgetStrings';
import type { WidgetState } from './widgetData';

const NAVY = '#071D45';
const BLUE = '#378ADD';
const SOFT = '#CFE0F5';
const MUTED = '#8FA9CF';
const WHITE = '#FFFFFF';

// expo-router: (app) grubu URL'de görünmez -> lexis://dashboard, lexis://quiz
const URI_HOME = 'lexis://dashboard';
const URI_QUIZ = 'lexis://quiz';

interface Props {
  state: WidgetState;
  locale: string;
}

function Message({ text, locale }: { text: string; locale: string }) {
  return (
    <TextWidget
      text={text}
      maxLines={4}
      truncate="END"
      style={{
        fontSize: 13,
        color: SOFT,
        textAlign: isRtlLocale(locale) ? 'right' : 'left',
      }}
    />
  );
}

export function SmallWordWidget({ state, locale }: Props) {
  const s = widgetStringsFor(locale);
  const rtl = isRtlLocale(locale);
  const align = rtl ? 'right' : 'left';

  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: URI_HOME }}
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: NAVY,
        borderRadius: 20,
        padding: 12,
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <TextWidget
        text={s.title}
        maxLines={1}
        truncate="END"
        style={{ fontSize: 10, fontWeight: '700', color: MUTED, textAlign: align }}
      />
      {state.kind === 'word' ? (
        <FlexWidget style={{ width: 'match_parent', flexDirection: 'column' }}>
          <TextWidget
            text={state.data.word}
            maxLines={2}
            truncate="END"
            style={{ fontSize: 22, fontWeight: '800', color: WHITE, textAlign: align }}
          />
          {!!state.data.meaning && (
            <TextWidget
              text={state.data.meaning}
              maxLines={3}
              truncate="END"
              style={{ fontSize: 12, color: SOFT, textAlign: align }}
            />
          )}
        </FlexWidget>
      ) : (
        <Message text={state.kind === 'soon' ? s.soon : s.open} locale={locale} />
      )}
    </FlexWidget>
  );
}

export function MediumWordWidget({ state, locale }: Props) {
  const s = widgetStringsFor(locale);
  const rtl = isRtlLocale(locale);
  const align = rtl ? 'right' : 'left';

  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: URI_HOME }}
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: NAVY,
        borderRadius: 20,
        padding: 14,
        flexDirection: rtl ? 'row-reverse' : 'row',
        alignItems: 'center',
      }}
    >
      <FlexWidget style={{ flex: 1, height: 'match_parent', flexDirection: 'column', justifyContent: 'center' }}>
        <TextWidget
          text={s.title}
          maxLines={1}
          truncate="END"
          style={{ fontSize: 10, fontWeight: '700', color: MUTED, textAlign: align }}
        />
        {state.kind === 'word' ? (
          <FlexWidget style={{ width: 'match_parent', flexDirection: 'column' }}>
            <TextWidget
              text={state.data.word}
              maxLines={1}
              truncate="END"
              style={{ fontSize: 24, fontWeight: '800', color: WHITE, textAlign: align }}
            />
            {!!state.data.meaning && (
              <TextWidget
                text={state.data.meaning}
                maxLines={2}
                truncate="END"
                style={{ fontSize: 13, color: SOFT, textAlign: align }}
              />
            )}
            {!!state.data.example && (
              <TextWidget
                text={state.data.example}
                maxLines={2}
                truncate="END"
                style={{ fontSize: 11, fontStyle: 'italic', color: MUTED, textAlign: align }}
              />
            )}
          </FlexWidget>
        ) : (
          <Message text={state.kind === 'soon' ? s.soon : s.open} locale={locale} />
        )}
      </FlexWidget>

      {state.kind === 'word' && (
        <FlexWidget
          style={{
            width: 96,
            height: 'match_parent',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            marginLeft: rtl ? 0 : 10,
            marginRight: rtl ? 10 : 0,
          }}
        >
          <TextWidget
            text={`🔥 ${state.data.streak}`}
            style={{ fontSize: 20, fontWeight: '800', color: WHITE, textAlign: 'center' }}
          />
          <TextWidget
            text={s.streak(state.data.streak)}
            maxLines={2}
            truncate="END"
            style={{ fontSize: 10, color: MUTED, textAlign: 'center' }}
          />
          <FlexWidget
            clickAction="OPEN_URI"
            clickActionData={{ uri: URI_QUIZ }}
            style={{
              marginTop: 8,
              backgroundColor: BLUE,
              borderRadius: 14,
              paddingVertical: 6,
              paddingHorizontal: 8,
              width: 'match_parent',
              alignItems: 'center',
            }}
          >
            <TextWidget
              text={s.quiz}
              maxLines={1}
              truncate="END"
              style={{ fontSize: 11, fontWeight: '700', color: WHITE, textAlign: 'center' }}
            />
          </FlexWidget>
        </FlexWidget>
      )}
    </FlexWidget>
  );
}
