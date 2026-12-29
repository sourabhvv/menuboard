import { Branch } from '../models/Branch.js'
import { Table } from '../models/Table.js'
import { User } from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'
import { publicRestaurant, publicUser } from './authService.js'
import { clean, duplicateMessage, normalizePhone } from '../utils/text.js'

const INDIAN_MOBILE_RE = /^(?:\+91|91|0)?[6-9]\d{9}$/
const PINCODE_RE = /^\d{6}$/
const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/
const FSSAI_RE = /^\d{14}$/

export async function updateRestaurant(restaurant, body) {
  const name = clean(body.name, 80)
  const displayName = clean(body.displayName, 80)
  const restaurantType = clean(body.restaurantType, 60)
  const cuisineType = clean(body.cuisineType, 160)
  const foodType = clean(body.foodType, 20)

  const address = clean(body.address, 160)
  const city = clean(body.city, 80)
  const state = clean(body.state, 80)
  const pincode = clean(body.pincode, 10)
  const country = clean(body.country || 'India', 80)

  const phone = normalizePhone(body.phone)
  const alternateMobile = body.alternateMobile ? normalizePhone(body.alternateMobile) : ''
  const whatsappNumber = body.whatsappNumber ? normalizePhone(body.whatsappNumber) : ''
  const businessEmail = clean(body.businessEmail, 160).toLowerCase()

  const ownerName = clean(body.ownerName, 80)
  const gstRegistrationStatus = clean(body.gstRegistrationStatus || 'Unregistered', 20)
  const gstin = clean(body.gstin, 20).toUpperCase()
  const gstRegistrationType = clean(body.gstRegistrationType, 60)
  const fssaiNumber = clean(body.fssaiNumber, 20).replace(/\s+/g, '')
  const fssaiLicenceType = clean(body.fssaiLicenceType, 60)

  const operatingDays = Array.isArray(body.operatingDays)
    ? body.operatingDays.map((d) => clean(d, 15)).filter(Boolean)
    : []
  const openingTime = clean(body.openingTime, 10)
  const closingTime = clean(body.closingTime, 10)

  const currency = clean(body.currency || 'INR', 10)
  const menuLanguage = clean(body.menuLanguage || 'English', 40)
  const taxConfiguration = clean(body.taxConfiguration, 60)

  if (name.length < 2) throw new ApiError(400, 'Enter the restaurant name')
  if (displayName.length < 2) throw new ApiError(400, 'Enter the display name')
  if (!restaurantType) throw new ApiError(400, 'Select the restaurant type')
  if (!cuisineType) throw new ApiError(400, 'Enter the cuisine type')
  if (!['Veg', 'Non-Veg', 'Both'].includes(foodType)) {
    throw new ApiError(400, 'Select a valid food type (Veg, Non-Veg, or Both)')
  }

  if (!address) throw new ApiError(400, 'Enter Address Line 1')
  if (!city) throw new ApiError(400, 'Enter the city')
  if (!state) throw new ApiError(400, 'Enter the state')
  if (!PINCODE_RE.test(pincode)) throw new ApiError(400, 'Enter a valid 6-digit Indian PIN code')
  if (!country) throw new ApiError(400, 'Enter the country')

  if (!INDIAN_MOBILE_RE.test(phone)) {
    throw new ApiError(400, 'Enter a valid 10-digit Indian primary mobile number')
  }
  if (alternateMobile && !INDIAN_MOBILE_RE.test(alternateMobile)) {
    throw new ApiError(400, 'Enter a valid 10-digit Indian alternate mobile number')
  }
  if (whatsappNumber && !INDIAN_MOBILE_RE.test(whatsappNumber)) {
    throw new ApiError(400, 'Enter a valid 10-digit Indian WhatsApp number')
  }
  if (businessEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(businessEmail)) {
    throw new ApiError(400, 'Enter a valid business email')
  }

  if (!ownerName) throw new ApiError(400, 'Enter the owner name')
  if (!['Registered', 'Unregistered'].includes(gstRegistrationStatus)) {
    throw new ApiError(400, 'Select GST registration status')
  }
  if (gstRegistrationStatus === 'Registered') {
    if (!GSTIN_RE.test(gstin)) {
      throw new ApiError(400, 'Enter a valid 15-character GSTIN')
    }
    if (!gstRegistrationType) {
      throw new ApiError(400, 'Select the GST registration type')
    }
  }
  if (!FSSAI_RE.test(fssaiNumber)) {
    throw new ApiError(400, 'Enter a valid 14-digit FSSAI registration number')
  }
  if (!fssaiLicenceType) {
    throw new ApiError(400, 'Select the FSSAI licence type')
  }

  if (operatingDays.length === 0) throw new ApiError(400, 'Select at least one operating day')
  if (!openingTime) throw new ApiError(400, 'Enter the opening time')
  if (!closingTime) throw new ApiError(400, 'Enter the closing time')

  if (!currency) throw new ApiError(400, 'Select a currency')
  if (!menuLanguage) throw new ApiError(400, 'Select a menu language')
  if (!taxConfiguration) throw new ApiError(400, 'Select a tax configuration')

  restaurant.name = name
  restaurant.displayName = displayName
  restaurant.logoUrl = clean(body.logoUrl, 500)
  restaurant.coverImageUrl = clean(body.coverImageUrl, 500)
  restaurant.description = clean(body.description, 1000)
  restaurant.restaurantType = restaurantType
  restaurant.cuisineType = cuisineType
  restaurant.foodType = foodType
  restaurant.yearEstablished = clean(body.yearEstablished, 10)

  restaurant.address = address
  restaurant.addressLine2 = clean(body.addressLine2, 160)
  restaurant.city = city
  restaurant.state = state
  restaurant.pincode = pincode
  restaurant.country = country
  restaurant.googleMapsLocation = clean(body.googleMapsLocation, 500)
  restaurant.landmark = clean(body.landmark, 160)

  restaurant.phone = phone
  restaurant.alternateMobile = alternateMobile
  restaurant.businessEmail = businessEmail
  restaurant.whatsappNumber = whatsappNumber
  restaurant.websiteUrl = clean(body.websiteUrl, 300)
  restaurant.instagramUrl = clean(body.instagramUrl, 300)
  restaurant.facebookUrl = clean(body.facebookUrl, 300)

  restaurant.legalBusinessName = clean(body.legalBusinessName, 160)
  restaurant.businessOwnershipType = clean(body.businessOwnershipType, 60)
  restaurant.ownerName = ownerName
  restaurant.panNumber = clean(body.panNumber, 20).toUpperCase()
  restaurant.gstRegistrationStatus = gstRegistrationStatus
  restaurant.gstin = gstRegistrationStatus === 'Registered' ? gstin : ''
  restaurant.gstRegistrationType = gstRegistrationStatus === 'Registered' ? gstRegistrationType : ''
  restaurant.fssaiNumber = fssaiNumber
  restaurant.fssaiLicenceType = fssaiLicenceType
  restaurant.fssaiExpiryDate = clean(body.fssaiExpiryDate, 20)
  restaurant.tradeLicenceNumber = clean(body.tradeLicenceNumber, 60)
  restaurant.fssaiCertificateUrl = clean(body.fssaiCertificateUrl, 500)

  restaurant.operatingDays = operatingDays
  restaurant.openingTime = openingTime
  restaurant.closingTime = closingTime
  restaurant.weeklyOff = clean(body.weeklyOff, 60)
  restaurant.lunchTiming = clean(body.lunchTiming, 60)
  restaurant.dinnerTiming = clean(body.dinnerTiming, 60)
  restaurant.averagePreparationTime = clean(body.averagePreparationTime, 30)
  restaurant.holidaySchedule = clean(body.holidaySchedule, 300)

  restaurant.currency = currency
  restaurant.menuLanguage = menuLanguage
  restaurant.dineInEnabled = Boolean(body.dineInEnabled)
  restaurant.takeawayEnabled = Boolean(body.takeawayEnabled)
  restaurant.homeDeliveryEnabled = Boolean(body.homeDeliveryEnabled)
  restaurant.tableReservationEnabled = Boolean(body.tableReservationEnabled)
  restaurant.onlineOrderingEnabled = Boolean(body.onlineOrderingEnabled)
  restaurant.serviceChargeEnabled = Boolean(body.serviceChargeEnabled)
  restaurant.packagingChargeEnabled = Boolean(body.packagingChargeEnabled)
  restaurant.taxConfiguration = taxConfiguration

  restaurant.accountHolderName = clean(body.accountHolderName, 100)
  restaurant.bankName = clean(body.bankName, 100)
  restaurant.accountNumber = clean(body.accountNumber, 40)
  restaurant.ifscCode = clean(body.ifscCode, 20).toUpperCase()
  restaurant.upiId = clean(body.upiId, 100)
  restaurant.paymentQrCodeUrl = clean(body.paymentQrCodeUrl, 500)
  restaurant.cashPaymentEnabled = body.cashPaymentEnabled !== undefined ? Boolean(body.cashPaymentEnabled) : true
  restaurant.upiPaymentEnabled = body.upiPaymentEnabled !== undefined ? Boolean(body.upiPaymentEnabled) : true
  restaurant.cardPaymentEnabled = Boolean(body.cardPaymentEnabled)

  restaurant.primaryBrandColor = clean(body.primaryBrandColor, 20)
  restaurant.secondaryBrandColor = clean(body.secondaryBrandColor, 20)
  restaurant.tagline = clean(body.tagline, 160)
  restaurant.galleryImages = Array.isArray(body.galleryImages)
    ? body.galleryImages.map((u) => clean(u, 500)).filter(Boolean)
    : typeof body.galleryImages === 'string'
      ? body.galleryImages.split(',').map((u) => clean(u, 500)).filter(Boolean)
      : []
  restaurant.googleBusinessProfileUrl = clean(body.googleBusinessProfileUrl, 300)
  restaurant.youtubeUrl = clean(body.youtubeUrl, 300)

  try {
    await restaurant.save()
  } catch (error) {
    const message = duplicateMessage(error)
    if (message) throw new ApiError(409, message)
    throw error
  }
  return publicRestaurant(restaurant)
}

export async function listBranches(restaurantId) {
  return Branch.find({ restaurantId }).sort({ isDefault: -1, name: 1 })
}

export async function createBranch(restaurantId, body) {
  const name = clean(body.name, 80)
  if (name.length < 2) throw new ApiError(400, 'Enter a branch name')
  return Branch.create({
    restaurantId,
    name,
    address: clean(body.address, 160),
    isDefault: false,
  })
}

export async function updateBranch(restaurantId, branchId, body) {
  const branch = await Branch.findOne({ _id: branchId, restaurantId })
  if (!branch) throw new ApiError(404, 'Branch not found')
  const name = clean(body.name, 80) || branch.name
  branch.name = name
  if (body.address !== undefined) branch.address = clean(body.address, 160)
  if (Array.isArray(body.floorElements)) {
    branch.floorElements = body.floorElements.slice(0, 60)
  }
  await branch.save()
  return branch
}

export async function deleteBranch(restaurantId, branchId) {
  const branch = await Branch.findOne({ _id: branchId, restaurantId })
  if (!branch) throw new ApiError(404, 'Branch not found')
  if (branch.isDefault) throw new ApiError(400, 'The main branch cannot be deleted')
  const tables = await Table.countDocuments({ branchId: branch._id })
  if (tables > 0) throw new ApiError(409, 'Move or delete this branch’s tables first')
  await branch.deleteOne()
}

export async function listStaff(restaurantId) {
  const staff = await User.find({ restaurantId }).sort({ createdAt: 1 })
  return staff.map(publicUser)
}

export async function createStaff(restaurantId, actor, body) {
  const name = clean(body.name, 80)
  const email = clean(body.email, 160).toLowerCase()
  const phone = normalizePhone(body.phone)
  const password = String(body.password || '')
  const role = body.role
  if (!['restaurant_staff', 'kitchen_staff'].includes(role)) {
    throw new ApiError(400, 'Choose a staff or kitchen role')
  }
  if (name.length < 2) throw new ApiError(400, 'Enter a name')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError(400, 'Enter a valid email')
  if (!/^\+?\d{10,15}$/.test(phone)) throw new ApiError(400, 'Enter a valid phone number')
  if (password.length < 8) throw new ApiError(400, 'Password must be at least 8 characters')

  const branchId = body.branchId || actor.branchId
  const branch = await Branch.findOne({ _id: branchId, restaurantId })
  if (!branch) throw new ApiError(400, 'Choose a branch')

  try {
    const user = await User.create({
      name,
      email,
      phone,
      password,
      role,
      restaurantId,
      branchId: branch._id,
    })
    return publicUser(user)
  } catch (error) {
    const message = duplicateMessage(error)
    if (message) throw new ApiError(409, message)
    throw error
  }
}

export async function assertBranch(restaurantId, branchId) {
  const branch = await Branch.findOne({ _id: branchId, restaurantId })
  if (!branch) throw new ApiError(400, 'Choose a branch')
  return branch
}

