import { oriMark } from '../oriMark';

describe('oriMark', () => {
  it('sin inclinación la espalda es una línea recta', () => {
    const { head, spine } = oriMark(0);
    expect(head.x).toBe(50);
    expect(spine).toBe('M50 41 C50 51 50 62 50 74');
  });

  it('se curva con la inclinación y no se pasa de la forma encorvada', () => {
    expect(oriMark(0.5).spine).not.toBe(oriMark(0).spine);
    expect(oriMark(5)).toEqual(oriMark(1));
    expect(oriMark(-2)).toEqual(oriMark(0));
    expect(oriMark(NaN)).toEqual(oriMark(0));
  });
});
