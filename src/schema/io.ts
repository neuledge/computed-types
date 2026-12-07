import FunctionType, { FunctionParameters } from './FunctionType';
import { IsAsync, Primitive, ResolvedValue } from './utils';

type SchemaOptionalKeys<S> = Exclude<
  {
    [K in keyof S]: [S[K]] extends [FunctionType]
      ? [] extends Parameters<S[K]>
        ? K
        : never
      : [undefined] extends [S[K]]
        ? K
        : never;
  }[keyof S],
  undefined
>;

type SchemaRequiredKeys<S> = Exclude<keyof S, SchemaOptionalKeys<S>>;

type SchemaKeysObject<S> = {
  [K in keyof S & SchemaRequiredKeys<S>]: K;
} & {
  [K in keyof S & SchemaOptionalKeys<S>]?: K;
};

export type SchemaParameters<S> = [S] extends [FunctionType]
  ? Parameters<S>
  : [S] extends [Primitive]
    ? [S]
    : [S] extends [RegExp]
      ? [string]
      : [S] extends [Array<any>] // eslint-disable-line @typescript-eslint/no-explicit-any
        ? [
            {
              [K in keyof S]: SchemaParameters<S[K]>[0];
            },
          ]
        : [S] extends [object]
          ? [{ [K in keyof SchemaKeysObject<S>]: SchemaParameters<S[K]>[0] }]
          : [unknown] extends [S]
            ? [unknown]
            : never;

export type SchemaInput<S> = SchemaParameters<S>[0];

type SchemaResolveTypeUndefinedKeys<S> = Exclude<
  {
    [K in keyof S]: [S[K]] extends [FunctionType]
      ? [undefined] extends [ResolvedValue<ReturnType<S[K]>>]
        ? K
        : never
      : [undefined] extends [S[K]]
        ? K
        : never;
  }[keyof S],
  undefined
>;

type SchemaResolveTypeNonUndefinedKeys<S> = Exclude<
  keyof S,
  SchemaResolveTypeUndefinedKeys<S>
>;

type SchemaResolveTypeKeys<S> = {
  [K in keyof S & SchemaResolveTypeNonUndefinedKeys<S>]: K;
} & {
  [K in keyof S & SchemaResolveTypeUndefinedKeys<S>]?: K;
};

export type SchemaResolveType<S> = S extends FunctionType
  ? ResolvedValue<ReturnType<S>>
  : S extends Primitive
    ? S
    : S extends RegExp
      ? string
      : [S] extends [Array<any>] // eslint-disable-line @typescript-eslint/no-explicit-any
        ? { [K in keyof S]: SchemaResolveType<S[K]> }
        : S extends object
          ? { [K in keyof SchemaResolveTypeKeys<S>]: SchemaResolveType<S[K]> }
          : unknown extends S
            ? unknown
            : never;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type RemoveAsync<T> = T extends PromiseLike<any> ? never : T;

type IsSchemaAsync<S> = S extends FunctionType
  ? IsAsync<ReturnType<S>>
  : S extends object
    ? S extends RegExp
      ? false
      : { [K in keyof S]: IsSchemaAsync<S[K]> }[keyof S]
    : IsAsync<S>;

export type SchemaReturnType<S, R = SchemaResolveType<S>> =
  unknown extends IsSchemaAsync<S>
    ? PromiseLike<R> | R
    : true extends IsSchemaAsync<S>
      ? PromiseLike<R>
      : R;

export type SchemaValidatorFunction<S> = FunctionType<
  SchemaReturnType<S>,
  SchemaParameters<S>
>;

export type MergeSchemaParameters<P extends FunctionParameters> = [P] extends [
  never,
]
  ? [never]
  : [P] extends [[]]
    ? []
    : [P] extends [[unknown]]
      ? [P[0]]
      : [P] extends [[unknown?]]
        ? [P[0]?]
        : P;
