import mongoose from 'mongoose'

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, unique: true },
    status: { type: String, enum: ['trial', 'active', 'suspended'], default: 'trial' },
    address: { type: String, default: '', maxlength: 160 },
    city: { type: String, default: '', maxlength: 80 },

    // 1. Basic Information
    displayName: { type: String, default: '', trim: true, maxlength: 80 },
    logoUrl: { type: String, default: '', trim: true, maxlength: 500 },
    coverImageUrl: { type: String, default: '', trim: true, maxlength: 500 },
    description: { type: String, default: '', trim: true, maxlength: 1000 },
    restaurantType: { type: String, default: '', trim: true, maxlength: 60 },
    cuisineType: { type: String, default: '', trim: true, maxlength: 160 },
    foodType: { type: String, enum: ['Veg', 'Non-Veg', 'Both', ''], default: 'Both' },
    yearEstablished: { type: String, default: '', trim: true, maxlength: 10 },

    // 2. Address & Location
    addressLine2: { type: String, default: '', trim: true, maxlength: 160 },
    state: { type: String, default: '', trim: true, maxlength: 80 },
    pincode: { type: String, default: '', trim: true, maxlength: 10 },
    country: { type: String, default: 'India', trim: true, maxlength: 80 },
    googleMapsLocation: { type: String, default: '', trim: true, maxlength: 500 },
    landmark: { type: String, default: '', trim: true, maxlength: 160 },

    // 3. Contact Information
    alternateMobile: { type: String, default: '', trim: true, maxlength: 20 },
    businessEmail: { type: String, default: '', trim: true, lowercase: true, maxlength: 160 },
    whatsappNumber: { type: String, default: '', trim: true, maxlength: 20 },
    websiteUrl: { type: String, default: '', trim: true, maxlength: 300 },
    instagramUrl: { type: String, default: '', trim: true, maxlength: 300 },
    facebookUrl: { type: String, default: '', trim: true, maxlength: 300 },

    // 4. Business & Legal Information
    legalBusinessName: { type: String, default: '', trim: true, maxlength: 160 },
    businessOwnershipType: { type: String, default: '', trim: true, maxlength: 60 },
    ownerName: { type: String, default: '', trim: true, maxlength: 80 },
    panNumber: { type: String, default: '', trim: true, uppercase: true, maxlength: 20 },
    gstRegistrationStatus: { type: String, enum: ['Registered', 'Unregistered', ''], default: 'Unregistered' },
    gstin: { type: String, default: '', trim: true, uppercase: true, maxlength: 20 },
    gstRegistrationType: { type: String, default: '', trim: true, maxlength: 60 },
    fssaiNumber: { type: String, default: '', trim: true, maxlength: 20 },
    fssaiLicenceType: { type: String, default: '', trim: true, maxlength: 60 },
    fssaiExpiryDate: { type: String, default: '', trim: true, maxlength: 20 },
    tradeLicenceNumber: { type: String, default: '', trim: true, maxlength: 60 },
    fssaiCertificateUrl: { type: String, default: '', trim: true, maxlength: 500 },

    // 5. Operating Hours
    operatingDays: { type: [String], default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
    openingTime: { type: String, default: '09:00', trim: true, maxlength: 10 },
    closingTime: { type: String, default: '23:00', trim: true, maxlength: 10 },
    weeklyOff: { type: String, default: '', trim: true, maxlength: 60 },
    lunchTiming: { type: String, default: '', trim: true, maxlength: 60 },
    dinnerTiming: { type: String, default: '', trim: true, maxlength: 60 },
    averagePreparationTime: { type: String, default: '', trim: true, maxlength: 30 },
    holidaySchedule: { type: String, default: '', trim: true, maxlength: 300 },

    // 6. Restaurant Preferences
    currency: { type: String, default: 'INR', trim: true, maxlength: 10 },
    menuLanguage: { type: String, default: 'English', trim: true, maxlength: 40 },
    dineInEnabled: { type: Boolean, default: true },
    takeawayEnabled: { type: Boolean, default: true },
    homeDeliveryEnabled: { type: Boolean, default: false },
    tableReservationEnabled: { type: Boolean, default: false },
    onlineOrderingEnabled: { type: Boolean, default: true },
    serviceChargeEnabled: { type: Boolean, default: false },
    packagingChargeEnabled: { type: Boolean, default: false },
    taxConfiguration: { type: String, default: 'GST 5%', trim: true, maxlength: 60 },

    // 7. Bank & Payment Details
    accountHolderName: { type: String, default: '', trim: true, maxlength: 100 },
    bankName: { type: String, default: '', trim: true, maxlength: 100 },
    accountNumber: { type: String, default: '', trim: true, maxlength: 40 },
    ifscCode: { type: String, default: '', trim: true, uppercase: true, maxlength: 20 },
    upiId: { type: String, default: '', trim: true, maxlength: 100 },
    paymentQrCodeUrl: { type: String, default: '', trim: true, maxlength: 500 },
    cashPaymentEnabled: { type: Boolean, default: true },
    upiPaymentEnabled: { type: Boolean, default: true },
    cardPaymentEnabled: { type: Boolean, default: false },

    // 8. Branding & Social Media
    primaryBrandColor: { type: String, default: '', trim: true, maxlength: 20 },
    secondaryBrandColor: { type: String, default: '', trim: true, maxlength: 20 },
    tagline: { type: String, default: '', trim: true, maxlength: 160 },
    galleryImages: { type: [String], default: [] },
    googleBusinessProfileUrl: { type: String, default: '', trim: true, maxlength: 300 },
    youtubeUrl: { type: String, default: '', trim: true, maxlength: 300 },
  },
  { timestamps: true },
)

export const Restaurant = mongoose.model('Restaurant', restaurantSchema)
