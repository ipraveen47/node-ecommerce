const adminOnly = async(req, res, next) => {
    if(req.user.admin !== 'admin'){
        return res.status(403).json({
            message: 'Admin access required'
        })
    }

    next();
}

export default adminOnly;