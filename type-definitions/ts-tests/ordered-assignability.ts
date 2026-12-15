import { Collection, Map, OrderedMap, OrderedSet, Set } from 'immutable';
import { expect, test } from 'tstyche';

test('ordered collections stay assignable to their base', () => {
  expect<Map<string, number>>().type.toBeAssignableFrom<
    OrderedMap<string, number>
  >();
  expect<Set<string>>().type.toBeAssignableFrom<OrderedSet<string>>();
  expect<Collection.Keyed<string, number>>().type.toBeAssignableFrom<
    OrderedMap<string, number>
  >();
  expect<Collection.Set<string>>().type.toBeAssignableFrom<
    OrderedSet<string>
  >();
});

test('a Set is not assignable to an OrderedSet', () => {
  expect<OrderedSet<string>>().type.not.toBeAssignableFrom<Set<string>>();
});

test('variance is preserved', () => {
  expect<OrderedMap<string, unknown>>().type.toBeAssignableFrom<
    OrderedMap<string, number>
  >();
  expect<OrderedMap<string, number>>().type.not.toBeAssignableFrom<
    OrderedMap<string, unknown>
  >();
  expect<OrderedSet<unknown>>().type.toBeAssignableFrom<OrderedSet<string>>();
  expect<OrderedSet<string>>().type.not.toBeAssignableFrom<
    OrderedSet<unknown>
  >();
});

test('transformations keep the ordered type', () => {
  const om = OrderedMap<string, number>();
  expect(om.map(String)).type.toBe<OrderedMap<string, string>>();
  om.map((value, key, iter) => {
    expect(iter).type.toBe<OrderedMap<string, number>>();
    return iter.get(key, value);
  });
  expect(om.filter((v) => v > 1)).type.toBe<OrderedMap<string, number>>();
  expect(om.set('a', 1)).type.toBe<OrderedMap<string, number>>();
  expect(om.sort()).type.toBe<OrderedMap<string, number>>();
  const os = OrderedSet<string>();
  expect(os.map((v) => v.length)).type.toBe<OrderedSet<number>>();
  os.map((value, _key, iter) => {
    expect(iter).type.toBe<OrderedSet<string>>();
    return iter.has(value);
  });
  expect(os.add('x')).type.toBe<OrderedSet<string>>();
  expect(os.zip(os)).type.toBe<OrderedSet<[string, string]>>();
});
