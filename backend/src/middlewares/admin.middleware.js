const { supabase } = require('../config/supabase');

module.exports = async (req, res, next) => {
  try {
    const { data: profile, error } = await supabase
      .from('users')
      .select('role')
      .eq('id', req.user.id)
      .single();

    if (error || !profile || profile.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    next();
  } catch (error) {
    next(error);
  }
};

