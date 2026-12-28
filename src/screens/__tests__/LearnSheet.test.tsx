jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { CHECKLIST, LESSONS } from '../../core/learn';
import { ThemeProvider } from '../../theme';
import { LearnSheet } from '../LearnSheet';

const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };

/** Todo el texto visible, con los trozos de cada <Text> unidos. */
function text(tree: ReactTestRenderer): string {
  const parts: string[] = [];
  const walk = (node: unknown): void => {
    if (typeof node === 'string') parts.push(node);
    else if (Array.isArray(node)) node.forEach(walk);
    else if (node && typeof node === 'object') walk((node as { children?: unknown }).children);
  };
  walk(tree.toJSON());
  return parts.join('');
}

async function render(visible = true): Promise<ReactTestRenderer> {
  let tree!: ReactTestRenderer;
  await act(async () => {
    tree = create(
      <SafeAreaProvider initialMetrics={METRICS}>
        <ThemeProvider mode="light">
          <LearnSheet visible={visible} onClose={() => undefined} />
        </ThemeProvider>
      </SafeAreaProvider>
    );
  });
  return tree;
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('LearnSheet (smoke)', () => {
  it('se abre con los consejos de la primera categoría y el aviso', async () => {
    const tree = await render();
    const out = text(tree);
    expect(out).toContain('Aprende');
    expect(out).toContain(LESSONS.find((lesson) => lesson.category === 'puesto')!.title);
    expect(out).toContain('no un consejo médico');
  });

  it('la lista de comprobación recupera lo guardado', async () => {
    await AsyncStorage.setItem('posturefix.checklist.v1', JSON.stringify(['pies', 'luz']));
    const tree = await render();
    const radios = tree.root.findAll((node) => node.props.accessibilityRole === 'radio' && node.props.accessibilityLabel === 'Mi puesto');
    expect(radios.length).toBeGreaterThan(0);
    await act(async () => {
      radios[0].props.onPress();
    });
    const out = text(tree);
    expect(out).toContain(`2 de ${CHECKLIST.length}`);
  });

  it('no revienta con la hoja cerrada', async () => {
    const tree = await render(false);
    expect(tree.toJSON()).not.toBeNull();
  });
});
