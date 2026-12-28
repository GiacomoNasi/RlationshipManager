// This file is required for Expo/React Native SQLite migrations - https://orm.drizzle.team/quick-sqlite/expo

import journal from './meta/_journal.json';
import m0000 from './0000_lovely_mockingbird.sql';
import m0001 from './0001_yielding_stature.sql';
import m0002 from './0002_robust_taskmaster.sql';
import m0003 from './0003_cuddly_abomination.sql';

export default {
  journal,
  migrations: {
    m0000,
    m0001,
    m0002,
    m0003,
  },
};