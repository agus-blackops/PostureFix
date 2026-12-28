import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { CheckBox, Segmented } from '../components/controls';
import { ProgressBar } from '../components/indicators';
import { Sheet } from '../components/Sheet';
import { Card } from '../components/Surface';
import {
  CATEGORY_NAMES,
  CHECKLIST,
  LEARN_DISCLAIMER,
  checklistResult,
  lessonsIn,
  type Lesson,
  type LessonCategory,
} from '../core/learn';
import { loadChecklist, saveChecklist } from '../core/settings';
import { makeStyles, spacing, type, useTheme, withAlpha } from '../theme';

type Mode = 'consejos' | 'puesto';

const MODES = [
  { value: 'consejos', label: 'Consejos' },
  { value: 'puesto', label: 'Mi puesto' },
] as const;

const CATEGORIES = Object.keys(CATEGORY_NAMES) as LessonCategory[];

const VERDICTS = {
  empieza: 'Hay margen para mejorar: empieza por el primero que te falta.',
  bien: 'Vas por buen camino. Fíjate en lo que falta.',
  casi: 'Casi perfecto. Te quedan un par de ajustes.',
  completo: 'Tu puesto está muy bien montado. Recuerda moverte igualmente.',
} as const;

const useStyles = makeStyles((t) => ({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { paddingHorizontal: spacing.md, paddingVertical: 7, borderRadius: 999, backgroundColor: t.colors.quaternaryFill },
  chipOn: { backgroundColor: withAlpha(t.colors.tint, 0.16) },
  chipText: { ...type.subheadline, color: t.colors.secondaryLabel },
  chipTextOn: { color: t.colors.tintText, fontWeight: '700' },
  lessons: { gap: spacing.md },
  lesson: { gap: spacing.sm },
  lessonHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  lessonText: { flex: 1, gap: 2 },
  lessonTitle: { ...type.headline, color: t.colors.label },
  lessonSummary: { ...type.footnote, color: t.colors.secondaryLabel },
  body: { ...type.body, color: t.colors.label },
  chevron: { ...type.title3, color: t.colors.tertiaryLabel, width: 18, textAlign: 'center' },
  checkRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, paddingVertical: spacing.sm },
  checkText: { flex: 1, gap: 2 },
  checkLabel: { ...type.callout, color: t.colors.label },
  fix: { ...type.footnote, color: t.colors.secondaryLabel },
  score: { gap: spacing.sm },
  scoreNumber: { ...type.title2, color: t.colors.label },
  verdict: { ...type.subheadline, color: t.colors.secondaryLabel },
  disclaimer: { ...type.caption1, color: t.colors.tertiaryLabel, textAlign: 'center', lineHeight: 17 },
  pressed: { opacity: 0.75 },
}));

/**
 * «Aprende» (2.2): consejos cortos por categorías y la lista de comprobación
 * del puesto. Es gratis: no depende de Labs.
 */
export function LearnSheet({ visible, lesson, onClose }: { visible: boolean; /** La lección con la que se abre. */ lesson?: Lesson; onClose: () => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [mode, setMode] = useState<Mode>('consejos');
  const [category, setCategory] = useState<LessonCategory>('puesto');
  const [open, setOpen] = useState<string | null>(null);
  const [checked, setChecked] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    void loadChecklist().then((stored) => {
      if (!cancelled) setChecked(stored);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Cada vez que se abre, por la lección pedida.
  const wasVisible = useRef(false);
  useEffect(() => {
    if (visible && !wasVisible.current && lesson) {
      setMode('consejos');
      setCategory(lesson.category);
      setOpen(lesson.id);
    }
    wasVisible.current = visible;
  }, [lesson, visible]);

  const toggle = (id: string, next: boolean) => {
    const updated = next ? [...new Set([...checked, id])] : checked.filter((each) => each !== id);
    setChecked(updated);
    void saveChecklist(updated);
  };

  const result = checklistResult(checked);

  return (
    <Sheet visible={visible} title="Aprende" onClose={onClose}>
      <Segmented options={MODES} value={mode} onChange={setMode} accessibilityLabel="Qué quieres ver" />

      {mode === 'consejos' ? (
        <>
          <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel="Categoría">
            {CATEGORIES.map((each) => {
              const on = each === category;
              return (
                <Pressable
                  key={each}
                  onPress={() => {
                    setCategory(each);
                    setOpen(null);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  style={[styles.chip, on && styles.chipOn]}>
                  <Text style={[styles.chipText, on && styles.chipTextOn]}>{CATEGORY_NAMES[each]}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.lessons}>
            {lessonsIn(category).map((lesson) => {
              const expanded = open === lesson.id;
              return (
                <Pressable
                  key={lesson.id}
                  onPress={() => setOpen(expanded ? null : lesson.id)}
                  accessibilityRole="button"
                  accessibilityState={{ expanded }}
                  accessibilityLabel={lesson.title}
                  style={({ pressed }) => pressed && styles.pressed}>
                  <Card style={styles.lesson}>
                    <View style={styles.lessonHead}>
                      <View style={styles.lessonText}>
                        <Text style={styles.lessonTitle}>{lesson.title}</Text>
                        <Text style={styles.lessonSummary}>{lesson.summary}</Text>
                      </View>
                      <Text style={styles.chevron}>{expanded ? '−' : '+'}</Text>
                    </View>
                    {expanded ? lesson.body.map((paragraph) => <Text key={paragraph.slice(0, 24)} style={styles.body}>{paragraph}</Text>) : null}
                  </Card>
                </Pressable>
              );
            })}
          </View>
        </>
      ) : (
        <>
          <Card style={styles.score}>
            <Text style={styles.scoreNumber}>
              {result.done} de {result.total}
            </Text>
            <ProgressBar progress={result.ratio} color={result.verdict === 'completo' ? colors.green : colors.tint} height={8} />
            <Text style={styles.verdict}>{VERDICTS[result.verdict]}</Text>
          </Card>
          <View>
            {CHECKLIST.map((item) => {
              const done = checked.includes(item.id);
              return (
                <Pressable
                  key={item.id}
                  onPress={() => toggle(item.id, !done)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: done }}
                  accessibilityLabel={item.text}
                  style={styles.checkRow}>
                  <CheckBox checked={done} onToggle={(next) => toggle(item.id, next)} accessibilityLabel={item.text} size={24} />
                  <View style={styles.checkText}>
                    <Text style={styles.checkLabel}>{item.text}</Text>
                    {!done ? <Text style={styles.fix}>Si no: {item.fix.charAt(0).toLowerCase() + item.fix.slice(1)}</Text> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </>
      )}

      <Text style={styles.disclaimer}>{LEARN_DISCLAIMER}</Text>
    </Sheet>
  );
}
