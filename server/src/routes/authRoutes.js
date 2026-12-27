import { Router } from 'express'
import { authenticate } from '../authentication/authenticate.js'
import {
  confirmPasswordReset,
  currentUser,
  loginUser,
  logoutUser,
  registerUser,
  requestPasswordReset,
  updateCurrentUser,
  updatePassword,
} from '../controllers/authController.js'

export const authRouter = Router()

authRouter.post('/register', registerUser)
authRouter.post('/login', loginUser)
authRouter.post('/logout', logoutUser)
authRouter.post('/forgot-password', requestPasswordReset)
authRouter.post('/reset-password', confirmPasswordReset)
authRouter.get('/me', authenticate, currentUser)
authRouter.patch('/me', authenticate, updateCurrentUser)
authRouter.patch('/password', authenticate, updatePassword)
