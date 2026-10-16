import type { WidgetTaskHandlerProps } from 'react-native-android-widget'

import { localize } from '@/features/recipes'
import { i18n, isSupportedLanguage } from '@/lib/i18n'

import { dailyPick } from './pick'
import { TodayWidget } from './today-widget'

/** Runs headless when Android asks the widget to (re)draw */
export async function widgetTaskHandler({ widgetAction, renderWidget }: WidgetTaskHandlerProps) {
  if (widgetAction === 'WIDGET_DELETED') return
  const recipe = dailyPick(new Date())
  const language = isSupportedLanguage(i18n.language) ? i18n.language : 'en'
  renderWidget(
    <TodayWidget
      title={i18n.t('widget.title')}
      emoji={recipe?.emoji ?? '🍽️'}
      name={recipe ? localize(recipe.name, language) : 'MealSpin'}
      hint={i18n.t('widget.tap')}
    />,
  )
}
