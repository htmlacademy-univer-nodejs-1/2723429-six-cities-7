import {ClassConstructor, plainToInstance} from 'class-transformer';

type MongooseDocumentLike = {
  toObject(options?: { virtuals?: boolean }): unknown;
};

const isMongooseDocument = (value: unknown): value is MongooseDocumentLike => (
  typeof value === 'object' &&
  value !== null &&
  'toObject' in value &&
  typeof value.toObject === 'function'
);

const toPlainObject = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(toPlainObject);
  }

  if (isMongooseDocument(value)) {
    return value.toObject({ virtuals: true });
  }

  return value;
};

export function generateRandomValue(min: number, max: number, decimalPlaces = 0) {
  return +((Math.random() * (max - min)) + min).toFixed(decimalPlaces);
}

export function getRandomItems<T>(items: readonly T[], count = generateRandomValue(1, items.length)): T[] {
  const shuffledItems = [...items];
  for (let i = shuffledItems.length - 1; i > 0; i--) {
    const j = generateRandomValue(0, i);
    [shuffledItems[i], shuffledItems[j]] = [shuffledItems[j], shuffledItems[i]];
  }
  return shuffledItems.slice(0, count);
}

export function getRandomItem<T>(items: readonly T[]):T {
  return items[generateRandomValue(0, items.length - 1)];
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : '';
}

export function fillDTO<T, V>(dtoClass: ClassConstructor<T>, plainObject: V) {
  return plainToInstance(dtoClass, toPlainObject(plainObject), { excludeExtraneousValues: true });
}

export function createErrorObject(message: string) {
  return {
    error: message,
  };
}
