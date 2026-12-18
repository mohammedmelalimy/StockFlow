import * as authService from '../services/auth.service.js';

// Handle the registration HTTP request
export const register = async (req, res, next) => {
  try {
    // Extract registration data from the request body
    const { name, email, password, companyName } = req.body;

    // Call the registration service
    const user = await authService.register({
      name,
      email,
      password,
      companyName
    });

    // Send a successful registration response
    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: user
    });
  } catch (error) {
    // Forward the error to the error handling middleware
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    // Extract login credentials from the request body
    const { email, password } = req.body;

    // Call the login service
    const result = await authService.login({
      email,
      password
    });

    // Send a successful login response
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result
    });
  } catch (error) {
    // Forward the error to the error handling middleware
    next(error);
  }
};

export const getMe = (req, res) => {
  // Get the authenticated user
  const user = req.user;

  // Return the current user data
  return res.status(200).json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId
    }
  });
};

export const refresh = async (req, res, next) => {
  try {
    const result = await authService.refresh(req.body);

    res.set('Cache-Control', 'no-store');

    return res.status(200).json({
      success: true,
      message: 'Tokens refreshed successfully',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    await authService.logout(req.body);

    return res.status(200).json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    await authService.forgotPassword(req.body);

    return res.status(200).json({
      success: true,
      message: 'If the account exists, an OTP will be sent'
    });
  } catch (error) {
    next(error);
  }
};

export const verifyOTP = async (req, res, next) => {
  try {
    const result = await authService.verifyOTP(req.body);

    res.set('Cache-Control', 'no-store');

    return res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    await authService.resetPassword(req.body);

    return res.status(200).json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    await authService.changePassword(req.user._id, req.body);

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    next(error);
  }
};