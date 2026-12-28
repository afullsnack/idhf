import * as migration_20260924_082305 from './20260924_082305';
import * as migration_20260924_100000 from './20260924_100000';
import * as migration_20260924_100500 from './20260924_100500';
import * as migration_20260926_102100_hero_slide_video_countdown from './20260926_102100_hero_slide_video_countdown';
import * as migration_20261017_130000_events_hide_ctas_registrations from './20261017_130000_events_hide_ctas_registrations';
import * as migration_20261226_120000_inductees_short_description from './20261226_120000_inductees_short_description';
import * as migration_20261226_120500_inductees_short_description_fix from './20261226_120500_inductees_short_description_fix';
import * as migration_20261226_121000_inductees_short_description_text from './20261226_121000_inductees_short_description_text';
import * as migration_20261226_121500_inductees_category_enum_extend from './20261226_121500_inductees_category_enum_extend';
import * as migration_20261226_122000_inductees_version_category_enum from './20261226_122000_inductees_version_category_enum';
import * as migration_20261227_124416_inductees_additional_photos from './20261227_124416_inductees_additional_photos';
import * as migration_20261228_193200_inductees_biography from './20261228_193200_inductees_biography';

export const migrations = [
  {
    up: migration_20260924_082305.up,
    down: migration_20260924_082305.down,
    name: '20260924_082305',
  },
  {
    up: migration_20260924_100000.up,
    down: migration_20260924_100000.down,
    name: '20260924_100000',
  },
  {
    up: migration_20260924_100500.up,
    down: migration_20260924_100500.down,
    name: '20260924_100500',
  },
  {
    up: migration_20260926_102100_hero_slide_video_countdown.up,
    down: migration_20260926_102100_hero_slide_video_countdown.down,
    name: '20260926_102100_hero_slide_video_countdown',
  },
  {
    up: migration_20261017_130000_events_hide_ctas_registrations.up,
    down: migration_20261017_130000_events_hide_ctas_registrations.down,
    name: '20261017_130000_events_hide_ctas_registrations',
  },
  {
    up: migration_20261226_120000_inductees_short_description.up,
    down: migration_20261226_120000_inductees_short_description.down,
    name: '20261226_120000_inductees_short_description',
  },
  {
    up: migration_20261226_120500_inductees_short_description_fix.up,
    down: migration_20261226_120500_inductees_short_description_fix.down,
    name: '20261226_120500_inductees_short_description_fix',
  },
  {
    up: migration_20261226_121000_inductees_short_description_text.up,
    down: migration_20261226_121000_inductees_short_description_text.down,
    name: '20261226_121000_inductees_short_description_text',
  },
  {
    up: migration_20261226_121500_inductees_category_enum_extend.up,
    down: migration_20261226_121500_inductees_category_enum_extend.down,
    name: '20261226_121500_inductees_category_enum_extend',
  },
  {
    up: migration_20261226_122000_inductees_version_category_enum.up,
    down: migration_20261226_122000_inductees_version_category_enum.down,
    name: '20261226_122000_inductees_version_category_enum',
  },
  {
    up: migration_20261227_124416_inductees_additional_photos.up,
    down: migration_20261227_124416_inductees_additional_photos.down,
    name: '20261227_124416_inductees_additional_photos'
  },
  {
    up: migration_20261228_193200_inductees_biography.up,
    down: migration_20261228_193200_inductees_biography.down,
    name: '20261228_193200_inductees_biography',
  },
];
