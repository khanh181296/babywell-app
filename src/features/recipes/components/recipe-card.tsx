import { router } from 'expo-router'
import { Pressable, View } from 'react-native'

import { Text } from '@/components/ui'
import { cn } from '@/lib/utils'

import { useRecipeText } from '../hooks'
import { CUISINE_STYLE } from '../style'
import type { Recipe } from '../types'
import { EmojiTile } from './emoji-tile'
import { RecipeMeta } from './recipe-meta'

type RecipeCardProps = {
  recipe: Recipe
  /** Extra line under the meta, e.g. "Missing: egg" */
  note?: string
  right?: React.ReactNode
  className?: string
}

/** Row card: emoji tile, name, cuisine and meta */
export function RecipeCard({ recipe, note, right, className }: RecipeCardProps) {
  const { text } = useRecipeText()
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(`/recipe/${recipe.id}`)}
      className={cn(
        'flex-row items-center gap-3 rounded-xl border border-border bg-card p-3 active:scale-[0.98]',
        className,
      )}
    >
      <EmojiTile emoji={recipe.emoji} cuisine={recipe.cuisine} size={64} recipeId={recipe.id} />
      <View className="flex-1 gap-1">
        <Text variant="h3" numberOfLines={2}>
          {CUISINE_STYLE[recipe.cuisine].flag} {text(recipe.name)}
        </Text>
        <RecipeMeta recipe={recipe} />
        {note ? (
          <Text variant="caption" tone="primary" numberOfLines={2}>
            {note}
          </Text>
        ) : null}
      </View>
      {right}
    </Pressable>
  )
}
