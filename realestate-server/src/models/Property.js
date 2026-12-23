import { DataTypes } from 'sequelize'
import { sequelize } from '../config/database.js'

export const PROPERTY_TYPES = [
  'villa',
  'penthouse',
  'apartment',
  'farmhouse',
  'plot',
  'commercial',
]

export const PROPERTY_PURPOSES = ['sale', 'rent']

export const PROPERTY_STATUSES = ['available', 'sold', 'rented']

export const Property = sequelize.define(
  'Property',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    slug: {
      type: DataTypes.STRING(220),
      allowNull: false,
      unique: true,
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    priceInr: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
    },
    propertyType: {
      type: DataTypes.ENUM(...PROPERTY_TYPES),
      allowNull: false,
    },
    purpose: {
      type: DataTypes.ENUM(...PROPERTY_PURPOSES),
      allowNull: false,
    },
    city: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    locality: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    areaSqft: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    bedrooms: {
      type: DataTypes.TINYINT.UNSIGNED,
      allowNull: false,
      defaultValue: 0,
    },
    bathrooms: {
      type: DataTypes.TINYINT.UNSIGNED,
      allowNull: false,
      defaultValue: 0,
    },
    amenities: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    isFeatured: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    isPublished: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    status: {
      type: DataTypes.ENUM(...PROPERTY_STATUSES),
      allowNull: false,
      defaultValue: 'available',
    },
  },
  {
    tableName: 'properties',
    indexes: [
      {
        name: 'idx_properties_public',
        fields: ['is_published', 'status', 'purpose', 'property_type'],
      },
      {
        name: 'idx_properties_location',
        fields: ['city', 'locality'],
      },
      {
        name: 'idx_properties_price',
        fields: ['price_inr'],
      },
      {
        name: 'idx_properties_featured',
        fields: ['is_published', 'is_featured'],
      },
      {
        name: 'idx_properties_created',
        fields: ['created_at'],
      },
    ],
  },
)
