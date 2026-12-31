import { Collection, List, Map, Range, Seq, Stack } from 'immutable';
import { expect, test } from 'tstyche';

test('pairwise preserves the indexed collection and element types', () => {
  expect(List([1, 2]).pairwise()).type.toBe<List<List<number>>>();
  expect(Stack(['a', 'b']).pairwise()).type.toBe<Stack<List<string>>>();
  expect(Range(0, 4).pairwise()).type.toBe<Seq.Indexed<List<number>>>();
  expect(Collection.Indexed([1, 'x']).pairwise()).type.toBe<
    Collection.Indexed<List<number | string>>
  >();
  expect(Map().pairwise()).type.toRaiseError();
});
