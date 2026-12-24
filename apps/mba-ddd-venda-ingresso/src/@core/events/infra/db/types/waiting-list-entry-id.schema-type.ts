import { Type } from '@mikro-orm/core';
import { WaitingListEntryId } from '../../../domain/entities/waiting-list-entry';

export class WaitingListEntryIdSchemaType extends Type<WaitingListEntryId, string> {
  convertToDatabaseValue(
    valueObject: WaitingListEntryId | undefined | null,
  ): string {
    return valueObject instanceof WaitingListEntryId
      ? valueObject.value
      : (valueObject as string);
  }

  convertToJSValue(value: string): WaitingListEntryId {
    return !value ? (value as any) : new WaitingListEntryId(value);
  }

  getColumnType(): string {
    return 'varchar(36)';
  }
}
