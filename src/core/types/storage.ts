export interface StorageKeyParams {
  key: string;
}

export interface StorageSetParams extends StorageKeyParams {
  value: unknown;
}

export interface StorageStoreParams<Value> extends StorageKeyParams {
  emptyValue: Value;
  isValid: (value: unknown) => value is Value;
}

export interface StorageStoreSaveParams<Value> {
  value: Value;
}
