const db = require('../config/db');
const { verifyAccessToken } = require('../services/tokenService');

exports.verifyToken = async (req, res, next) => { // chỉ có mình thông tin student
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ error: 'Unauthorized: No token provided' });
    }

    const parts = authHeader.trim().split(/\s+/);
    if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer' || !parts[1]) {
        return res.status(401).json({ error: 'Unauthorized: Invalid token format' });
    }

    let decoded;
    try {
        decoded = verifyAccessToken(parts[1]);
    } catch (err) {
        if (err.code === 'JWT_SECRET_CONFIGURATION') {
            console.error('JWT configuration error:', err.message);
            return res.status(500).json({ code: 'CONFIGURATION_ERROR', error: err.message });
        }
        return res.status(401).json({ error: 'Unauthorized: Invalid token' });
    }

    if (typeof decoded.id !== 'string' || decoded.id.length === 0) {
        return res.status(401).json({ error: 'Unauthorized: Invalid token' });
    }

    req.user = decoded;
    return next();
};

exports.checkAdmin = async (req, res, next) => {
    // User ID đã được gắn vào req.user.id sau khi chạy verifyToken
    const userId = req.user.id; 

    try {
        // 1. [TRUY VẤN ĐA BẢNG] Lấy Role_name bằng cách JOIN Administrator và Role
        const sql = `
            SELECT R.Role_name
            FROM Administrator A
            JOIN Role R ON A.Role_No = R.Role_ID
            WHERE A.User_ID = ?
        `;

        const [result] = await db.query(sql, [userId]);

        // 2. Kiểm tra user này có trong bảng Admin không
        if (result.length === 0) {
            // Nếu không phải admin, trả về lỗi 403 (Không có quyền)
            return res.status(403).json({ error: "Forbidden: You do not have administrator privileges." });
        }

        const roleName = result[0].Role_name;
        
        // 3. Gắn Role_name vào request để các hàm tiếp theo sử dụng
        req.user.role = roleName; 

        // 4. Cho phép đi tiếp (Nếu là Admin)
        next(); 

    } catch (error) {
        console.error('Error during role check:', error);
        return res.status(500).json({ error: 'Lỗi kiểm tra vai trò nội bộ.' });
    }
};

exports.checkPermission = (allowedRoles) => {
    // 1. CHUẨN HÓA VAI TRÒ ĐẦU VÀO (Fix lỗi Casing)
    // Biến ['SuperAdmin', 'Manager'] thành ['superadmin', 'manager']
    const normalizedRoles = allowedRoles.map(role => role.toLowerCase()); 

    // Và trả về một hàm Middleware thực sự
    return async (req, res, next) => {
        const userId = req.user.id; 

        try {
            // 1. [TRUY VẤN] Lấy vai trò của User
            const [result] = await db.query(`
                SELECT R.Role_name
                FROM Administrator A
                JOIN Role R ON A.Role_No = R.Role_ID
                WHERE A.User_ID = ?`, [userId]
            );

            // 2. Kiểm tra user có trong bảng Admin không (là Buyer thì chặn)
            if (result.length === 0) {
                return res.status(403).json({ error: "Forbidden: Administrative role required." });
            }

            // 3. Chuẩn hóa vai trò của user từ DB
            const userRole = result[0].Role_name.toLowerCase();
            
            // 4. [KIỂM TRA QUYỀN] So sánh vai trò của User với DANH SÁCH ĐÃ CHUẨN HÓA
            if (!normalizedRoles.includes(userRole)) { 
                return res.status(403).json({ error: "Forbidden: Insufficient privileges for this action." });
            }

            // 5. Cho đi tiếp
            req.user.role = userRole; 
            next(); 

        } catch (error) {
            console.error('Error during permission check:', error);
            return res.status(500).json({ error: 'Lỗi kiểm tra vai trò nội bộ.' });
        }
    };
};

exports.checkHierarchy = async (req, res, next) => {
    const requesterId = req.user.id; // ID của người đang thực hiện lệnh (Admin)
    const targetId = req.params.id;  // ID của người bị tác động (User bị xóa/sửa)

    // 1. Chặn tự tác động lên chính mình (để tránh lỗi logic hoặc tự xóa nhầm)
    if (requesterId === targetId) {
        return res.status(403).json({ error: "Bạn không thể thực hiện hành động quản trị này lên chính mình." });
    }

    try {
        // 2. Truy vấn lấy điểm quyền hạn (Approval_authority) của cả 2 người
        // Sử dụng CAST để chuyển đổi VARCHAR sang Số để so sánh chính xác
        // Nếu không tìm thấy trong bảng Administrator (là User thường), coi như điểm = 0
        const sql = `
            SELECT 
                (SELECT CAST(IFNULL(Approval_authority, 0) AS UNSIGNED) FROM Administrator WHERE User_ID = ?) AS RequesterLevel,
                (SELECT CAST(IFNULL(Approval_authority, 0) AS UNSIGNED) FROM Administrator WHERE User_ID = ?) AS TargetLevel
        `;

        const [result] = await db.query(sql, [requesterId, targetId]);
        const { RequesterLevel, TargetLevel } = result[0];

        console.log(`Hierarchy Check: Requester(${RequesterLevel}) vs Target(${TargetLevel})`);

        // 3. QUY TẮC: Người ra lệnh phải có cấp bậc CAO HƠN (>) người bị tác động
        // (Ví dụ: Level 3 xóa được Level 2, nhưng Level 2 không xóa được Level 2 hoặc 3)
        if (RequesterLevel > TargetLevel) {
            next(); // Hợp lệ -> Cho đi tiếp vào Controller
        } else {
            return res.status(403).json({ 
                error: `Quyền hạn không đủ. Cấp bậc của bạn (${RequesterLevel}) phải cao hơn người bị tác động (${TargetLevel}).` 
            });
        }

    } catch (error) {
        console.error('Error checking hierarchy:', error);
        return res.status(500).json({ error: 'Lỗi server khi kiểm tra cấp bậc.' });
    }
};