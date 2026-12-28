import type { CollectionBeforeValidateHook, CollectionConfig } from 'payload'
import { ValidationError } from 'payload'
import { INDUCTEE_MAX_PHOTOS } from '../constants/inductees'
import { admins } from '../access/admins'

const ADDITIONAL_PHOTO_LIMIT = INDUCTEE_MAX_PHOTOS - 1

const enforcePhotoLimit: CollectionBeforeValidateHook = ({ data, req }) => {
  if (!data) return data

  const additional = Array.isArray(data.photos) ? data.photos : []
  if (additional.length > ADDITIONAL_PHOTO_LIMIT) {
    throw new ValidationError({
      collection: 'inductees',
      errors: [
        {
          path: 'photos',
          message: `An inductee can have at most ${INDUCTEE_MAX_PHOTOS} photos, including the primary photo.`,
        },
      ],
      req,
    })
  }

  return data
}

export const Inductees: CollectionConfig = {
  slug: 'inductees',
  labels: {
    singular: 'Inductee',
    plural: 'Inductees',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Homepage',
    description:
      'Individuals honored in the Idoma Hall of Fame. The primary photo is required and used as the fallback image. Each inductee can have up to 4 photos.',
    defaultColumns: ['name', 'category', 'year', '_status', 'updatedAt'],
  },
  defaultSort: '-createdAt',
  access: {
    admin: admins,
    create: admins,
    read: () => true,
    update: admins,
    delete: admins,
  },
  versions: {
    drafts: true,
  },
  hooks: {
    beforeValidate: [enforcePhotoLimit],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'category',
      type: 'select',
      options: [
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
      ],
    },
    {
      name: 'shortDescription',
      type: 'text',
      required: true,
      admin: {
        description: 'Short biography snippet shown on the inductee card and read aloud.',
      },
    },
    {
      name: 'biography',
      type: 'richText',
      admin: {
        description: 'Full autobiography shown on the inductee profile page.',
      },
    },
    {
      name: 'year',
      type: 'number',
      admin: {
        description: 'Year of induction.',
      },
    },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
      required: true,
      filterOptions: {
        mimeType: { contains: 'image' },
      },
      admin: {
        position: 'sidebar',
        description:
          'Required primary portrait. Used as the fallback image on cards, the collage, and the landing carousel.',
      },
    },
    {
      name: 'photos',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      maxRows: ADDITIONAL_PHOTO_LIMIT,
      filterOptions: {
        mimeType: { contains: 'image' },
      },
      admin: {
        description: `Optional additional photos. Combined with the primary photo, an inductee can have at most ${INDUCTEE_MAX_PHOTOS} photos.`,
      },
    },
  ],
}