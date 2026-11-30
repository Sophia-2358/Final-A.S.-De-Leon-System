// ==========================================
// AUTH MIDDLEWARE
// ==========================================

export const requireOwner = (req, res, next) => {
    if (!req.session || !req.session.user) {
        return res.status(401).json({ success: false, message: 'You are not logged in.' });
    }
    if (req.session.user.role !== 'owner') {
        return res.status(403).json({ success: false, message: 'Owner access only.' });
    }
    next();
};

export const requireEmployee = (req, res, next) => {
    if (!req.session || !req.session.user) {
        return res.status(401).json({ success: false, message: 'You are not logged in.' });
    }
    if (req.session.user.role !== 'employee') {
        return res.status(403).json({ success: false, message: 'Employee access only.' });
    }
    next();
};

export const requireAuth = (req, res, next) => {
    if (!req.session || !req.session.user) {
        return res.status(401).json({ success: false, message: 'You are not logged in.' });
    }
    next();
};
