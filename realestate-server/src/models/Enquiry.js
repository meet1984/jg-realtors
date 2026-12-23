import { DataTypes } from 'sequelize'
import { sequelize } from '../config/database.js'

export const ENQUIRY_SOURCES = ['property_detail', 'contact_page']
export const ENQUIRY_STATUSES = ['new', 'contacted']

export const Enquiry = sequelize.define(
  'Enquiry',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    propertyId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      references: {
        model: 'properties',
        key: 'id',
      },
      onDelete: 'SET NULL',
    },
    propertyTitleSnapshot: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    name: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(180),
      allowNull: true,
      validate: {
        isEmail: true,
      },
    },
    phone: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },
    preferredDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    source: {
      type: DataTypes.ENUM(...ENQUIRY_SOURCES),
      allowNull: false,
      defaultValue: 'contact_page',
    },
    status: {
      type: DataTypes.ENUM(...ENQUIRY_STATUSES),
      allowNull: false,
      defaultValue: 'new',
    },
  },
  {
    tableName: 'enquiries',
    indexes: [
      {
        name: 'idx_enquiries_status_created',
        fields: ['status', 'created_at'],
      },
      {
        name: 'idx_enquiries_property',
        fields: ['property_id'],
      },
    ],
  },
)
