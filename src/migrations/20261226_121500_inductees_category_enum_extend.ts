import { MigrateUpArgs } from '@payloadcms/db-postgres'

const NEW_CATEGORIES = [
  'Paramount Traditional Rulers',
  'Pioneers of Noble Feats',
  'Excellence in Theology and Spiritual Leadership',
  'Academia and Intellectual Achievement',
  'Science, Technology, Engineering and Innovation',
  'Medicine, Health and Public Health',
  'Public Administration and Political Leadership',
  'Military, Defence and Security',
  'Diplomacy and International Service',
  'Journalism, Media and Public Communication',
  'Sports, Entertainment and Culture',
  'Friends of Idoma',
  'Lifetime Achievement',
]

function addEnumValues(typeName: string): string {
  return NEW_CATEGORIES.map(
    (c) => `ALTER TYPE "${typeName}" ADD VALUE '${c}';`,
  ).join('\n')
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(addEnumValues('enum_inductees_category'))
  await db.execute(addEnumValues('enum__inductees_v_version_category'))
}

export async function down(): Promise<void> {
  // PostgreSQL does not support removing enum values; no-op on down.
}
