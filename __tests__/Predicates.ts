import { describe, expect, it } from '@jest/globals';
import {
  List,
  Map,
  Record,
  Seq,
  Set,
  Stack,
  is,
  isCollection,
  isImmutable,
  isIndexed,
  isKeyed,
  isList,
  isMap,
  isOrdered,
  isRecord,
  isSeq,
  isSet,
  isStack,
  isValueObject,
} from 'immutable';

const brandPredicates: Array<
  [string, string, (value: unknown) => boolean, unknown]
> = [
  ['isCollection', '@@__IMMUTABLE_ITERABLE__@@', isCollection, Map()],
  ['isIndexed', '@@__IMMUTABLE_INDEXED__@@', isIndexed, List()],
  ['isKeyed', '@@__IMMUTABLE_KEYED__@@', isKeyed, Map()],
  ['isList', '@@__IMMUTABLE_LIST__@@', isList, List()],
  ['isMap', '@@__IMMUTABLE_MAP__@@', isMap, Map()],
  ['isOrdered', '@@__IMMUTABLE_ORDERED__@@', isOrdered, List()],
  ['isRecord', '@@__IMMUTABLE_RECORD__@@', isRecord, Record({})()],
  ['isSeq', '@@__IMMUTABLE_SEQ__@@', isSeq, Seq()],
  ['isSet', '@@__IMMUTABLE_SET__@@', isSet, Set()],
  ['isStack', '@@__IMMUTABLE_STACK__@@', isStack, Stack()],
];

function createProxyMock() {
  const mockFunction = () => undefined;
  return new Proxy({}, { get: () => mockFunction });
}

describe.each(brandPredicates)('%s', (name, brand, predicate, genuine) => {
  it('accepts genuine, own, and inherited literal true brands', () => {
    expect(predicate(genuine)).toBe(true);
    expect(predicate({ [brand]: true })).toBe(true);
    expect(predicate(Object.create({ [brand]: true }))).toBe(true);
  });

  it('rejects missing and non-boolean brands', () => {
    expect(predicate(null)).toBe(false);
    expect(predicate({})).toBe(false);
    for (const value of [
      undefined,
      false,
      0,
      '',
      1,
      'true',
      new Boolean(true),
      () => undefined,
    ]) {
      expect(predicate({ [brand]: value })).toBe(false);
    }
  });

  it('rejects arbitrary truthy Proxy properties', () => {
    const mock = createProxyMock();
    const unknownSymbol = Symbol('unknown');
    expect(Reflect.get(mock, unknownSymbol)).toBe(
      Reflect.get(mock, 'anotherUnknownKey')
    );
    expect(typeof Reflect.get(mock, unknownSymbol)).toBe('function');
    expect(predicate(mock)).toBe(false);
  });
});

describe('isImmutable', () => {
  it('behaves as advertised', () => {
    expect(isImmutable([])).toBe(false);
    expect(isImmutable({})).toBe(false);
    expect(isImmutable(Map())).toBe(true);
    expect(isImmutable(List())).toBe(true);
    expect(isImmutable(Set())).toBe(true);
    expect(isImmutable(Stack())).toBe(true);
    expect(isImmutable(Map().asMutable())).toBe(true);
  });
});

describe('isValueObject', () => {
  it('behaves as advertised', () => {
    expect(isValueObject(null)).toBe(false);
    expect(isValueObject(123)).toBe(false);
    expect(isValueObject('abc')).toBe(false);
    expect(isValueObject([])).toBe(false);
    expect(isValueObject({})).toBe(false);
    expect(isValueObject(Map())).toBe(true);
    expect(isValueObject(List())).toBe(true);
    expect(isValueObject(Set())).toBe(true);
    expect(isValueObject(Stack())).toBe(true);
    expect(isValueObject(Map().asMutable())).toBe(true);
  });

  it('works on custom types', () => {
    class MyValueType {
      v: number;

      constructor(val: number) {
        this.v = val;
      }

      equals(other: MyValueType) {
        return Boolean(other && this.v === other.v);
      }

      hashCode() {
        return this.v;
      }
    }

    expect(isValueObject(new MyValueType(123))).toBe(true);
    expect(is(new MyValueType(123), new MyValueType(123))).toBe(true);
    expect(Set().add(new MyValueType(123)).add(new MyValueType(123)).size).toBe(
      1
    );
  });
});
