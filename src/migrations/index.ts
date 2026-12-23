import * as migration_20261018_075736_initial_schema from './20261018_075736_initial_schema';
import * as migration_20261223_093302_prod_ready_media_and_submissions from './20261223_093302_prod_ready_media_and_submissions';
import * as migration_20261223_094551_uploadthing_media_keys from './20261223_094551_uploadthing_media_keys';

export const migrations = [
  {
    up: migration_20261018_075736_initial_schema.up,
    down: migration_20261018_075736_initial_schema.down,
    name: '20261018_075736_initial_schema',
  },
  {
    up: migration_20261223_093302_prod_ready_media_and_submissions.up,
    down: migration_20261223_093302_prod_ready_media_and_submissions.down,
    name: '20261223_093302_prod_ready_media_and_submissions',
  },
  {
    up: migration_20261223_094551_uploadthing_media_keys.up,
    down: migration_20261223_094551_uploadthing_media_keys.down,
    name: '20261223_094551_uploadthing_media_keys'
  },
];
