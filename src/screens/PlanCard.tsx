import { Pressable, Text, View } from 'react-native';

import { useApp } from '../app/AppContext';
import { CheckBox, tap } from '../components/controls';
import { ProgressBar } from '../components/indicators';
import { Card } from '../components/Surface';
import { dailyPlan, type PlanItemId } from '../core/dailyPlan';
import type { Routine } from '../core/stretches';
import { makeStyles, roundedNumbers, spacing, type, useTheme } from '../theme';

const useStyles = makeStyles((t) => ({
  card: { gap: spacing.sm },
  head: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  title: { ...type.title3, fontWeight: '700', color: t.colors.label },
  count: { ...type.subheadline, ...roundedNumbers, color: t.colors.secondaryLabel },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm, minHeight: 44 },
  text: { flex: 1, gap: 2 },
  itemTitle: { ...type.callout, fontWeight: '600', color: t.colors.label },
  itemDone: { color: t.colors.secondaryLabel },
  reason: { ...type.footnote, color: t.colors.secondaryLabel },
  chevron: { ...type.title3, color: t.colors.tertiaryLabel },
  pressed: { opacity: 0.6 },
  all: { ...type.subheadline, color: t.colors.green, fontWeight: '600' },
}));

/**
 * El plan de hoy (ORI): el objetivo, una sesión con meta propia, una rutina y
 * la lección. Las dos últimas se abren al tocarlas; las otras se cumplen solas.
 */
export function PlanCard({ onStretch, onLesson }: { onStretch: (routine: Routine) => void; onLesson: () => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const { monitor, labs } = useApp();
  const { settings } = monitor;
  const plan = dailyPlan({
    history: monitor.history,
    stretches: monitor.stretchLog,
    goalMinutes: settings.dailyGoalMinutes,
    profile: settings.activeProfile,
    lessonReadOn: monitor.lessonReadOn,
    stretchesAvailable: labs.active && settings.labsStretches,
    now: Date.now(),
  });

  const action = (id: PlanItemId): (() => void) | null => {
    if (id === 'rutina' && plan.routine) return () => onStretch(plan.routine!);
    if (id === 'leccion') return onLesson;
    return null;
  };

  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <Text style={styles.title} accessibilityRole="header">
          Tu plan de hoy
        </Text>
        <Text style={styles.count}>
          {plan.done} de {plan.items.length}
        </Text>
      </View>
      <ProgressBar progress={plan.done / plan.items.length} color={plan.done === plan.items.length ? colors.green : colors.tint} height={6} />
      {plan.items.map((item) => {
        const open = action(item.id);
        return (
          <Pressable
            key={item.id}
            disabled={!open}
            onPress={() => {
              tap('light');
              open?.();
            }}
            accessible
            accessibilityRole={open ? 'button' : undefined}
            accessibilityLabel={`${item.title}. ${item.reason}${item.done ? ' Hecho.' : ''}`}
            style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
            <CheckBox checked={item.done} accessibilityLabel={item.title} color={colors.green} size={24} />
            <View style={styles.text}>
              <Text style={[styles.itemTitle, item.done && styles.itemDone]}>{item.title}</Text>
              <Text style={styles.reason}>{item.reason}</Text>
            </View>
            {open ? <Text style={styles.chevron}>›</Text> : null}
          </Pressable>
        );
      })}
      {plan.done === plan.items.length ? <Text style={styles.all}>Plan completo. Mañana, otro.</Text> : null}
    </Card>
  );
}
