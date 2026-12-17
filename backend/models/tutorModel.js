import mongoose from 'mongoose'

const tutorSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  email:       { type: String, required: true, unique: true },
  password:    { type: String, required: true },
  image:       { type: String, required: true },
  subject:     { type: String, required: true },
  degree:      { type: String, required: true },
  institution: { type: String, default: '' },
  country:     { type: String, default: '' },
  experience:  { type: Number, required: true },
  expertise:   { type: String, default: '' },     
  languages:   { type: [String], default: [] },   
  about:       { type: String, required: true },
  fees:        { type: Number, required: true },
  available:   { type: Boolean, default: true },
  address:     { type: Object, default: {} },
  rating:      { type: Number, default: 0 },    
  students:    { type: Number, default: 0 },
  date:        { type: Number, required: true },
  slots_booked: { type: Object, default: {} },

  // new fields
  isActive:    { type: Boolean, default: true },  
  reviewCount: { type: Number, default: 0 },   
}, { minimize: false })

const tutorModel = mongoose.models.tutor || mongoose.model('tutor', tutorSchema)

export default tutorModel