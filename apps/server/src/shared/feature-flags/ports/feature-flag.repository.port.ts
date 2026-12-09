export interface StoredFlag {
  key: string;
  enabled: boolean;
  updatedAt: Date;
}

export abstract class FeatureFlagRepositoryPort {
  abstract findAll(): Promise<StoredFlag[]>;
  abstract findByKey(key: string): Promise<StoredFlag | null>;
  abstract save(key: string, enabled: boolean): Promise<StoredFlag>;
}
