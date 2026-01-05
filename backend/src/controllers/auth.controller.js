const { supabase } = require('../config/supabase');

exports.signup = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    console.log('Signup attempt for:', email);
    
    // Basic validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      console.error('Supabase auth error:', error.message);
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    console.log('User created:', data.user.id);

    // Try to create user profile in public.users table
    try {
      const { error: profileError } = await supabase
        .from('users')
        .insert([{ 
          id: data.user.id, 
          email: data.user.email,
          role: 'user'
        }]);

      if (profileError) {
        console.warn('Note: Could not create user profile (might not exist yet):', profileError.message);
        // Don't fail the signup if profile creation fails
      }
    } catch (profileErr) {
      console.warn('Profile creation warning:', profileErr.message);
    }

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: {
        id: data.user.id,
        email: data.user.email,
        role: 'user'
      },
      session: data.session
    });
  } catch (error) {
    console.error('Signup error:', error);
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    // Get user profile
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .single();

    const userData = profile || {
      id: data.user.id,
      email: data.user.email,
      role: 'user',
      created_at: data.user.created_at
    };

    res.json({
      success: true,
      message: 'Login successful',
      user: userData,
      session: data.session
    });
  } catch (error) {
    next(error);
  }
};

exports.logout = async (req, res, next) => {
  try {
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    next(error);
  }
};

exports.getProfile = async (req, res, next) => {
  try {
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.user.id)
      .single();

    const userData = profile || {
      id: req.user.id,
      email: req.user.email,
      role: 'user'
    };

    res.json({
      success: true,
      user: userData
    });
  } catch (error) {
    next(error);
  }
};
