import { describe, expect, it } from '@jest/globals';
import fc from 'fast-check';
import { List, Range, Repeat, Seq, Stack } from 'immutable';

describe('pairwise', () => {
  it('keeps the collection type and makes overlapping Lists', () => {
    const pairs = List([1, 2, 3, 4]).pairwise();
    expect(List.isList(pairs)).toBe(true);
    expect(pairs.every(List.isList)).toBe(true);
    expect(pairs.toJS()).toEqual([
      [1, 2],
      [2, 3],
      [3, 4],
    ]);
    const stack = Stack([1, 2, 3]).pairwise();
    expect(Stack.isStack(stack)).toBe(true);
    expect(stack.toJS()).toEqual([
      [1, 2],
      [2, 3],
    ]);
  });

  it('never pads empty or singleton inputs', () => {
    for (const values of [[], [undefined]]) {
      expect(List(values).pairwise().size).toBe(0);
      const pairs = Seq(values).pairwise();
      expect(pairs.size).toBe(0);
      expect(pairs.toArray()).toEqual([]);
    }
    expect(Seq([1, undefined, 3]).pairwise().toJS()).toEqual([
      [1, undefined],
      [undefined, 3],
    ]);
  });

  it('pulls just the needed values from a single-use iterator', () => {
    const source = [1, 2, 3, 4].values();
    const pairs = Seq.Indexed(source).pairwise();
    expect(pairs.size).toBeUndefined();
    expect(pairs.take(2).toJS()).toEqual([
      [1, 2],
      [2, 3],
    ]);
    expect(source.next().value).toBe(4);
  });

  it('keeps independent cursors and stays done after the last pair', () => {
    const pairs = Seq(['a', 'b', 'c']).pairwise();
    const first = pairs.values();
    const second = pairs.entries();
    expect(first.next().value).toEqual(List(['a', 'b']));
    expect(second.next().value).toEqual([0, List(['a', 'b'])]);
    expect(first.next().value).toEqual(List(['b', 'c']));
    expect(first.next().done).toBe(true);
    expect(first.next().done).toBe(true);
    expect(second.next().value).toEqual([1, List(['b', 'c'])]);
  });

  it('keeps each pair in source order when iterating backwards', () => {
    const expected = [
      [1, List([2, 3])],
      [0, List([1, 2])],
    ];
    for (const source of [Seq([1, 2, 3]), Seq([1, 2, 3]).filter(() => true)]) {
      const pairs = source.pairwise();
      expect(pairs.findLastIndex((pair) => pair.first() === 1)).toBe(0);
      expect([...pairs.toKeyedSeq().reverse().entries()]).toEqual(expected);
      expect(pairs.reverse().toJS()).toEqual([
        [2, 3],
        [1, 2],
      ]);
    }
    const once = Seq.Indexed([1, 2, 3].values()).pairwise();
    expect([...once.toKeyedSeq().reverse().entries()]).toEqual(expected);
  });

  it('can read from the end of a single-use sequence of unknown size', () => {
    const pairs = Seq.Indexed([1, 2, 3, 4].values()).pairwise();
    expect(pairs.last()).toEqual(List([3, 4]));
    expect(pairs.get(-2)).toEqual(List([2, 3]));
    expect(pairs.get(-4)).toBeUndefined();
  });

  it('can take a finite prefix of an infinite sequence', () => {
    const pairs = Range(0, Infinity).pairwise();
    expect(pairs.size).toBe(Infinity);
    expect(pairs.first()).toEqual(List([0, 1]));
    expect(pairs.get(-1)).toBeUndefined();
    expect(Range(0, Infinity).interpose(-1).pairwise().first()).toEqual(
      List([0, -1])
    );
    expect(pairs.take(2).toJS()).toEqual([
      [0, 1],
      [1, 2],
    ]);
    expect(Repeat('x').pairwise().take(1).toJS()).toEqual([['x', 'x']]);
  });

  it('matches adjacent indices, including across List node boundaries', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer(), { minLength: 33, maxLength: 96 }),
        (values) => {
          const expected = values.slice(1).map((v, i) => [values[i], v]);
          expect(List(values).pairwise().toJS()).toEqual(expected);
          expect(Seq(values).pairwise().reverse().toJS()).toEqual(
            expected.reverse()
          );
        }
      )
    );
  });
});
