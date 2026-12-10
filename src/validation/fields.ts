export const FIELD_NAMES = ['principal', 'annualRate', 'tenure'] as const

export type FieldName = (typeof FIELD_NAMES)[number]

export type FieldErrors = Partial<Record<FieldName, string>>
