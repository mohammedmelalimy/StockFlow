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