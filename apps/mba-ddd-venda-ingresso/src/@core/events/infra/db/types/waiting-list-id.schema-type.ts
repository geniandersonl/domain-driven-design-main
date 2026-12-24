import { Type } from '@mikro-orm/core';
import { WaitingListId } from '../../../domain/entities/waiting-list.entity';

export class WaitingListIdSchemaType extends Type<WaitingListId, string> {
  convertToDatabaseValue(valueObject: WaitingListId | undefined | null): string {
    return valueObject instanceof WaitingListId
      ? valueObject.value
      : (valueObject as string);
  }

  convertToJSValue(value: string): WaitingListId {
    return !value ? (value as any) : new WaitingListId(value);
  }

  getColumnType(): string {
    return 'varchar(36)';
  }
}
