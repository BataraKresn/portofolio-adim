import fs from 'node:fs/promises';
import path from 'node:path';
import type { Core } from '@strapi/strapi';

type JsonObject = Record<string, unknown>;

const SEED_DIR = process.env.STRAPI_SEED_DIR || '/seed';
const SEED_FILES = ['profile.json', 'skills.json', 'experiences.json', 'projects.json', 'certifications.json'];
const SEED_WATCH_ENABLED = (process.env.STRAPI_SEED_WATCH || 'true').toLowerCase() === 'true';
const SEED_WATCH_INTERVAL_MS = Number(process.env.STRAPI_SEED_WATCH_INTERVAL_MS || 15000);

const PROFILE_UID = 'api::profile.profile';
const SKILLS_UID = 'api::skill.skill';
const EXPERIENCES_UID = 'api::experience.experience';
const PROJECTS_UID = 'api::project.project';
const CERTIFICATIONS_UID = 'api::certification.certification';
const TESTIMONIALS_UID = 'api::testimonial.testimonial';

const nowIso = () => new Date().toISOString();
const withPublished = (item: JsonObject): JsonObject => ({ ...item, publishedAt: nowIso() });

const contentTypeExists = (strapi: Core.Strapi, uid: string) => Boolean(strapi.contentTypes?.[uid]);

const readSeedFile = async <T>(fileName: string, fallback: T): Promise<T> => {
  try {
    const fullPath = path.join(SEED_DIR, fileName);
    const raw = await fs.readFile(fullPath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

const upsertCollectionBy = async (
  strapi: Core.Strapi,
  uid: string,
  items: JsonObject[],
  uniqueWhere: (item: JsonObject) => Record<string, unknown>
) => {
  let created = 0;
  let updated = 0;

  for (const item of items) {
    const payload = withPublished(item);
    const where = uniqueWhere(item);
    const existing = await strapi.db.query(uid).findOne({ where });

    if (existing?.id) {
      await strapi.db.query(uid).update({ where: { id: existing.id }, data: payload });
      updated += 1;
    } else {
      await strapi.db.query(uid).create({ data: payload });
      created += 1;
    }
  }

  return { created, updated };
};

const ensurePublicReadPermissions = async (strapi: Core.Strapi, uids: string[]) => {
  const db = strapi.db.connection;
  const publicRole = await db('up_roles').select('id').where({ type: 'public' }).first();

  if (!publicRole?.id) {
    strapi.log.warn('[permissions] Public role not found, skipping permission setup');
    return;
  }

  let created = 0;
  let linked = 0;

  const actions = uids.flatMap((uid) => [`${uid}.find`, `${uid}.findOne`]);

  for (const action of actions) {
    let permission = await db('up_permissions').select('id').where({ action }).first();

    if (!permission?.id) {
      const inserted = await db('up_permissions')
        .insert({ action, created_at: nowIso(), updated_at: nowIso(), published_at: nowIso() })
        .returning('id');

      const insertedId = Array.isArray(inserted) ? Number((inserted[0] as { id: number }).id ?? inserted[0]) : Number(inserted);
      permission = { id: insertedId };
      created += 1;
    }

    const relation = await db('up_permissions_role_lnk')
      .select('id')
      .where({ permission_id: permission.id, role_id: publicRole.id })
      .first();

    if (!relation?.id) {
      await db('up_permissions_role_lnk').insert({ permission_id: permission.id, role_id: publicRole.id });
      linked += 1;
    }
  }

  strapi.log.info(`[permissions] Public read actions ensured -> created: ${created}, linked: ${linked}`);
};

const getSeedSignature = async () => {
  const signatures = await Promise.all(
    SEED_FILES.map(async (fileName) => {
      try {
        const stat = await fs.stat(path.join(SEED_DIR, fileName));
        return `${fileName}:${stat.mtimeMs}:${stat.size}`;
      } catch {
        return `${fileName}:missing`;
      }
    })
  );

  return signatures.join('|');
};

const syncSeedAndPermissions = async (
  strapi: Core.Strapi,
  options: { autoSeed: boolean; autoPublicPermissions: boolean; reason: 'startup' | 'watch' }
) => {
  const { autoSeed, autoPublicPermissions, reason } = options;
  const readableUids = [PROFILE_UID, SKILLS_UID, EXPERIENCES_UID, PROJECTS_UID, CERTIFICATIONS_UID, TESTIMONIALS_UID].filter((uid) =>
    contentTypeExists(strapi, uid)
  );

  if (reason === 'watch') {
    strapi.log.info('[seed-watch] change detected, syncing seed files...');
  }

  if (autoSeed && contentTypeExists(strapi, PROFILE_UID)) {
    const profile = await readSeedFile<JsonObject>('profile.json', {});
    if (Object.keys(profile).length > 0) {
      const existing = await strapi.db.query(PROFILE_UID).findOne({ where: {} });
      if (existing?.id) {
        await strapi.db.query(PROFILE_UID).update({ where: { id: existing.id }, data: withPublished(profile) });
        strapi.log.info('[seed] profile updated');
      } else {
        await strapi.db.query(PROFILE_UID).create({ data: withPublished(profile) });
        strapi.log.info('[seed] profile created');
      }
    }
  } else if (autoSeed) {
    strapi.log.warn('[seed] content type not found: api::profile.profile');
  }

  if (autoSeed && contentTypeExists(strapi, SKILLS_UID)) {
    const skills = await readSeedFile<JsonObject[]>('skills.json', []);
    const result = await upsertCollectionBy(strapi, SKILLS_UID, skills, (item) => ({ name: item.name }));
    strapi.log.info(`[seed] skills -> created: ${result.created}, updated: ${result.updated}`);
  } else if (autoSeed) {
    strapi.log.warn('[seed] content type not found: api::skill.skill');
  }

  if (autoSeed && contentTypeExists(strapi, EXPERIENCES_UID)) {
    const experiences = await readSeedFile<JsonObject[]>('experiences.json', []);
    const result = await upsertCollectionBy(strapi, EXPERIENCES_UID, experiences, (item) => ({
      company: item.company,
      role: item.role,
      startDate: item.startDate,
    }));
    strapi.log.info(`[seed] experiences -> created: ${result.created}, updated: ${result.updated}`);
  } else if (autoSeed) {
    strapi.log.warn('[seed] content type not found: api::experience.experience');
  }

  if (autoSeed && contentTypeExists(strapi, PROJECTS_UID)) {
    const projects = await readSeedFile<JsonObject[]>('projects.json', []);
    const result = await upsertCollectionBy(strapi, PROJECTS_UID, projects, (item) => ({ slug: item.slug }));
    strapi.log.info(`[seed] projects -> created: ${result.created}, updated: ${result.updated}`);
  } else if (autoSeed) {
    strapi.log.warn('[seed] content type not found: api::project.project');
  }

  if (autoSeed && contentTypeExists(strapi, CERTIFICATIONS_UID)) {
    const certifications = await readSeedFile<JsonObject[]>('certifications.json', []);
    const result = await upsertCollectionBy(strapi, CERTIFICATIONS_UID, certifications, (item) => ({
      title: item.title,
      issuer: item.issuer,
      date: item.date,
    }));
    strapi.log.info(`[seed] certifications -> created: ${result.created}, updated: ${result.updated}`);
  } else if (autoSeed) {
    strapi.log.warn('[seed] content type not found: api::certification.certification');
  }

  if (autoPublicPermissions && readableUids.length > 0) {
    await ensurePublicReadPermissions(strapi, readableUids);
  } else if (!autoPublicPermissions) {
    strapi.log.info('[permissions] STRAPI_AUTO_PUBLIC_PERMISSIONS is disabled, skipping public permissions setup');
  }
};

export default {
  register() {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    const autoSeed = (process.env.STRAPI_AUTO_SEED || 'true').toLowerCase() === 'true';
    const autoPublicPermissions = (process.env.STRAPI_AUTO_PUBLIC_PERMISSIONS || 'true').toLowerCase() === 'true';
    let lastSeedSignature = '';
    let syncInProgress = false;

    try {
      await syncSeedAndPermissions(strapi, { autoSeed, autoPublicPermissions, reason: 'startup' });
      lastSeedSignature = await getSeedSignature();

      if (SEED_WATCH_ENABLED && autoSeed) {
        const intervalRef = setInterval(async () => {
          if (syncInProgress) return;

          const currentSignature = await getSeedSignature();
          if (currentSignature === lastSeedSignature) return;

          syncInProgress = true;
          try {
            await syncSeedAndPermissions(strapi, { autoSeed, autoPublicPermissions, reason: 'watch' });
            lastSeedSignature = currentSignature;
          } catch (watchError) {
            strapi.log.error(`[seed-watch] sync failed: ${(watchError as Error).message}`);
          } finally {
            syncInProgress = false;
          }
        }, SEED_WATCH_INTERVAL_MS);

        intervalRef.unref();
        strapi.log.info(`[seed-watch] enabled, polling every ${SEED_WATCH_INTERVAL_MS}ms`);
      }
    } catch (error) {
      strapi.log.error(`[seed] import failed: ${(error as Error).message}`);
    }
  },
};
