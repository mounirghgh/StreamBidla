// Powered by OnSpace.AI
import { memo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { Category } from '@/services/types';

interface CategoryFilterProps {
  categories: Category[];
  selectedId: string;
  onSelect: (id: string) => void;
  showAll?: boolean;
}

function CategoryFilterBase({ categories, selectedId, onSelect, showAll = true }: CategoryFilterProps) {
  const items = showAll
    ? [{ id: 'all', name: 'All', icon: 'view-grid-outline' } as Category, ...categories]
    : categories;

  return (
    <View style={styles.outer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {items.map((cat) => {
          const isSelected = cat.id === selectedId;
          return (
            <Pressable
              key={cat.id}
              onPress={() => onSelect(cat.id)}
              style={({ pressed }) => [styles.chip, isSelected && styles.chipSelected, pressed && styles.pressed]}
            >
              <MaterialCommunityIcons
                name={cat.icon as any}
                size={16}
                color={isSelected ? colors.textOnPrimary : colors.textSubtle}
              />
              <Text style={[styles.label, isSelected && styles.labelSelected]}>{cat.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export const CategoryFilter = memo(CategoryFilterBase);

const styles = StyleSheet.create({
  outer: { minHeight: 56, justifyContent: 'center' },
  content: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  pressed: { opacity: 0.8 },
  label: { ...typography.label, color: colors.textSubtle },
  labelSelected: { color: colors.textOnPrimary },
});
