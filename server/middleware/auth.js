// Middleware de autenticación
// ⚠️  TEMPORAL: Autenticación básica por compatibilidad
// TODO: Implementar JWT tokens y validación de contraseñas

export const authenticateUser = async (req, res, next) => {
  try {
    // Por ahora, permitimos acceso sin autenticación
    // En producción, aquí se validaría el token JWT
    
    // ⚠️  TEMPORAL: No hay autenticación real
    // TODO: Implementar validación de tokens JWT
    
    // Simular usuario autenticado para desarrollo
    req.user = {
      id: 'temp_user_id',
      username: 'temp_user',
      role: 'Administrador'
    };
    
    next();
  } catch (error) {
    console.error('Error de autenticación:', error);
    res.status(401).json({ 
      message: 'No autorizado' 
    });
  }
};

// Middleware para verificar rol específico
export const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    try {
      // ⚠️  TEMPORAL: No hay validación real de roles
      // TODO: Implementar validación de roles con JWT
      
      if (!req.user) {
        return res.status(401).json({ 
          message: 'Usuario no autenticado' 
        });
      }
      
      if (allowedRoles.includes(req.user.role)) {
        next();
      } else {
        res.status(403).json({ 
          message: 'Acceso denegado. Rol insuficiente.' 
        });
      }
    } catch (error) {
      console.error('Error de autorización:', error);
      res.status(500).json({ 
        message: 'Error del servidor' 
      });
    }
  };
};
