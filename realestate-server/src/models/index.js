import { sequelize } from '../config/database.js'
import { Admin } from './Admin.js'
import { Enquiry } from './Enquiry.js'
import { Property } from './Property.js'
import { PropertyImage } from './PropertyImage.js'

Property.hasMany(PropertyImage, {
  as: 'images',
  foreignKey: 'propertyId',
  onDelete: 'CASCADE',
})

PropertyImage.belongsTo(Property, {
  as: 'property',
  foreignKey: 'propertyId',
})

Property.hasMany(Enquiry, {
  as: 'enquiries',
  foreignKey: 'propertyId',
  onDelete: 'SET NULL',
})

Enquiry.belongsTo(Property, {
  as: 'property',
  foreignKey: 'propertyId',
})

export { sequelize, Admin, Property, PropertyImage, Enquiry }
