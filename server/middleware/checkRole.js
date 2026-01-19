module.exports = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json("Brak uprawnień - nie rozpoznano użytkownika.");
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json("Brak dostępu. Wymagana wyższa ranga.");
    }

    next();
  };
};