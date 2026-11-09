const db = require('../config/db');
const bcrypt = require('bcrypt'); // Cần cho việc mã hóa mật khẩu

exports.updateUserProfile = async (req, res) => {
    const userId = req.user.id;
    // Lấy tất cả các trường cần cập nhật từ req.body
    const { firstName, lastName, email, street, city, country, password } = req.body; 

    try {
        // 1. CHUẨN BỊ MẢNG ĐỘNG CHO LỆNH SET
        const updateFields = [];
        const updateValues = [];

        // Kiểm tra và thêm vào mảng chỉ những trường có giá trị
        if (firstName) { updateFields.push('First_name = ?'); updateValues.push(firstName); }
        if (lastName) { updateFields.push('Last_name = ?'); updateValues.push(lastName); }
        if (email) { updateFields.push('Email = ?'); updateValues.push(email); } // 
        if (street) { updateFields.push('Street = ?'); updateValues.push(street); }
        if (city) { updateFields.push('City = ?'); updateValues.push(city); }
        if (country) { updateFields.push('Country = ?'); updateValues.push(country); }
        
        // 2. Xử lý MẬT KHẨU (Nếu có thay đổi)
        if (password !== undefined && password !== null && password !== '') {
            if (typeof password !== 'string' || password.length < 6) {
                return res.status(400).json({ error: "Mật khẩu mới phải có ít nhất 6 ký tự." });
            }
            if (Buffer.byteLength(password, 'utf8') > 72) {
                return res.status(400).json({ error: "Mật khẩu quá dài (tối đa 72 byte)." });
            }
            const hashedPassword = await bcrypt.hash(password, 10);
            updateFields.push('Encrypted_password = ?'); 
            updateValues.push(hashedPassword);
        }
        
        // Kiểm tra nếu không có dữ liệu nào để cập nhật
        if (updateFields.length === 0) {
            return res.status(400).json({ error: "Không có dữ liệu hợp lệ để cập nhật." });
        }
        
        // 3. XÂY DỰNG CÂU LỆNH SQL HOÀN CHỈNH
        // Nối các trường trong mảng updateFields bằng ', ' để tạo chuỗi SET
        const sql = `UPDATE User SET ${updateFields.join(', ')} WHERE User_ID = ?`;
        
        // 4. Thêm User ID vào cuối mảng values
        updateValues.push(userId); 

        const [result] = await db.query(sql, updateValues);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Không tìm thấy người dùng để cập nhật." });
        }

        res.status(200).json({ message: "Cập nhật thông tin thành công!" });

    } catch (error) {
        console.error('Error updating user profile:', error);
        
        if (error.errno === 1062) {
            // Kiểm tra xem lỗi có phải do email trùng không
            if (error.sqlMessage && error.sqlMessage.includes('Email')) {
                return res.status(409).json({ error: "Email này đã được sử dụng bởi tài khoản khác." });
            }
            return res.status(409).json({ error: "Lỗi trùng lặp dữ liệu (Unique Key)." });
        }
        
        res.status(500).json({ error: 'Lỗi server nội bộ khi cập nhật hồ sơ.' });
    }
};


exports.deleteUserAccount = async (req, res) => {
    const userId = req.user.id; // Lấy ID user từ Token
    let connection;

    try {
        // 1. BẮT ĐẦU TRANSACTION
        connection = await db.getConnection(); 
        await connection.beginTransaction(); 

        // 2. [CLEANUP] Xóa các bản ghi phụ thuộc (Phải xóa CHILD trước PARENT)
        // Xóa các bảng phụ thuộc trực tiếp vào User_ID
        await connection.query("DELETE FROM Review WHERE Buyer_ID = ?", [userId]);
        await connection.query("DELETE FROM Search_History WHERE Buyer_ID = ?", [userId]);
        await connection.query("DELETE FROM Browsing_History WHERE Buyer_ID = ?", [userId]);
        await connection.query("DELETE FROM Wishlist WHERE Buyer_ID = ?", [userId]); 
        await connection.query("DELETE FROM User_Phone WHERE User_ID = ?", [userId]);
        
        // Xóa các bản ghi ORDER và phụ thuộc (Order_Detail, Order_Coupon, Order_Payment)
        const [orderResult] = await connection.query("SELECT Order_ID FROM `Order` WHERE Buyer_ID = ?", [userId]);
        
        if (orderResult.length > 0) {
            const idsToDelete = orderResult.map(row => row.Order_ID);
            
            // Xóa các record tham chiếu đến Order_ID
            await connection.query(`DELETE FROM Order_Detail WHERE Order_ID IN (?)`, [idsToDelete]);
            await connection.query(`DELETE FROM Order_Coupon WHERE Order_ID IN (?)`, [idsToDelete]);
            await connection.query(`DELETE FROM Order_Payment WHERE Order_ID IN (?)`, [idsToDelete]);
            
            // Xóa Order Header
            await connection.query(`DELETE FROM \`Order\` WHERE Buyer_ID = ?`, [userId]); 
        }

        // Xóa record khỏi bảng Cart_Item và Buyer
        const [cartResult] = await connection.query("SELECT Cart_ID FROM Buyer WHERE User_ID = ?", [userId]);
        if (cartResult.length > 0) {
            const cartId = cartResult[0].Cart_ID;
            await connection.query("DELETE FROM Cart_Item WHERE Cart_ID = ?", [cartId]);
        }
        
        // Xóa các record ở bảng Vai trò và Buyer (cần xóa Buyer/Admin trước User)
        await connection.query("DELETE FROM Administrator WHERE User_ID = ?", [userId]);
        await connection.query("DELETE FROM Buyer WHERE User_ID = ?", [userId]); 
        
        // 2. DELETE BẢNG CHÍNH (User)
        const [result] = await connection.query("DELETE FROM User WHERE User_ID = ?", [userId]);
        
        if (result.affectedRows === 0) {
            await connection.rollback();
            return res.status(404).json({ error: "Không tìm thấy tài khoản để xóa." });
        }
        
        // 3. COMMIT
        await connection.commit();
        res.status(200).json({ message: "Tài khoản và tất cả dữ liệu liên quan đã được xóa thành công." });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error during User Account Deletion Transaction:', error);
        res.status(500).json({ error: 'Lỗi giao dịch xóa tài khoản nội bộ.' });
    } finally {
        if (connection) connection.release();
    }
};

exports.updatePhoneNumber = async (req, res) => {
    const userId = req.user.id;
    const oldNumber = req.params.oldNumber; // Lấy SĐT cũ từ tham số đường dẫn
    const { newNumber } = req.body;        // Lấy SĐT mới từ Body

    if (!newNumber) {
        return res.status(400).json({ error: 'Thiếu số điện thoại mới.' });
    }
    
    let connection;

    try {
        // 1. BẮT ĐẦU TRANSACTION (Đảm bảo 2 lệnh xóa và thêm thành công cùng lúc)
        connection = await db.getConnection(); 
        await connection.beginTransaction();

        // 2. [DELETE] Xóa record cũ (vì không thể UPDATE PK)
        const [delResult] = await connection.query(
            'DELETE FROM User_Phone WHERE User_ID = ? AND Phone_number = ?', 
            [userId, oldNumber]
        );

        if (delResult.affectedRows === 0) {
            await connection.rollback();
            return res.status(404).json({ error: 'Không tìm thấy số điện thoại cũ để cập nhật.' });
        }

        // 3. [INSERT] Chèn record mới
        await connection.query(
            'INSERT INTO User_Phone (User_ID, Phone_number) VALUES (?, ?)', 
            [userId, newNumber]
        );

        // 4. COMMIT
        await connection.commit();
        res.status(200).json({ message: `Cập nhật số điện thoại từ ${oldNumber} sang ${newNumber} thành công!` });

    } catch (error) {
        if (connection) await connection.rollback(); // ROLLBACK nếu có lỗi (ví dụ: số mới đã tồn tại)

        if (error.errno === 1062) { // Lỗi trùng lặp số mới (Duplicate entry)
             return res.status(409).json({ error: 'Số điện thoại mới này đã tồn tại.' });
        }
        console.error('Error updating phone number:', error);
        res.status(500).json({ error: 'Lỗi giao dịch cập nhật số điện thoại nội bộ.' });
    } finally {
        if (connection) connection.release(); // Luôn giải phóng kết nối
    }
};

exports.addPhoneNumber = async (req, res) => {
    const userId = req.user.id;
    const { phoneNumber } = req.body;

    // 1. Kiểm tra đầu vào cơ bản
    if (!phoneNumber) {
        return res.status(400).json({ error: 'Thiếu số điện thoại.' });
    }

    try {
        // 2. INSERT INTO User_Phone (Sử dụng User_ID và Phone_number làm khóa)
        await db.query('INSERT INTO User_Phone (User_ID, Phone_number) VALUES (?, ?)', [userId, phoneNumber]);
        res.status(201).json({ message: 'Thêm số điện thoại thành công!' });
    } catch (error) {
        console.error('Error adding phone:', error);
        
        // 3. Xử lý lỗi trùng lặp (Error 1062)
        if (error.errno === 1062) { 
             return res.status(409).json({ error: 'Số điện thoại này đã tồn tại trong hồ sơ của bạn.' });
        }
        res.status(500).json({ error: 'Lỗi server nội bộ khi thêm số điện thoại.' });
    }
};

exports.deletePhoneNumber = async (req, res) => {
    const userId = req.user.id;
    const phoneNumber = req.params.number; // Số điện thoại cần xóa từ URL

    try {
        // 1. Thực hiện lệnh DELETE (cần cả User_ID và Phone_number để định danh)
        const [result] = await db.query(
            'DELETE FROM User_Phone WHERE User_ID = ? AND Phone_number = ?', 
            [userId, phoneNumber]
        );

        // 2. Kiểm tra kết quả
        if (result.affectedRows === 0) {
            // Nếu không tìm thấy record khớp với cả User_ID và Phone_number
            return res.status(404).json({ error: 'Không tìm thấy số điện thoại này trong hồ sơ.' });
        }

        res.status(200).json({ message: 'Xóa số điện thoại thành công!' });
    } catch (error) {
        console.error('Error deleting phone:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi xóa số điện thoại.' });
    }
};

exports.getUserPhones = async (req, res) => {
    const userId = req.user.id; // Lấy ID người dùng từ Token
    try {
        const [phones] = await db.query('SELECT Phone_number FROM User_Phone WHERE User_ID = ?', [userId]);
        
        // Trả về một mảng chỉ chứa các số điện thoại
        res.status(200).json(phones.map(p => p.Phone_number)); 
    } catch (error) {
        console.error('Error fetching user phones list:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi truy vấn số điện thoại.' });
    }
};

exports.getAllUsers = async (req, res) => {
    try {
        // [QUERY] Lấy danh sách User + Buyer + Admin Info (bao gồm Authority)
        const sql = `
            SELECT 
                U.User_ID, U.Username, U.First_name, U.Last_name, U.Email, U.City,
                
                -- Thông tin Buyer (nếu có)
                B.Loyalty_point, 
                B.Status AS Buyer_Status,
                
                -- Thông tin Admin & Role
                R.Role_name,
                
                -- [THÊM CỘT NÀY] Lấy điểm quyền hạn, nếu không có (User thường) thì set = 0
                CAST(IFNULL(A.Approval_authority, 0) AS UNSIGNED) AS Approval_authority,
                
                -- Cờ kiểm tra Admin
                (CASE WHEN A.User_ID IS NOT NULL THEN 1 ELSE 0 END) AS isAdmin

            FROM User U
            LEFT JOIN Buyer B ON U.User_ID = B.User_ID
            LEFT JOIN Administrator A ON U.User_ID = A.User_ID
            LEFT JOIN Role R ON A.Role_No = R.Role_ID
            
            ORDER BY Approval_authority DESC, U.User_ID ASC -- Sắp xếp Admin to nhất lên đầu
        `;

        const [users] = await db.query(sql);

        const processedUsers = users.map(user => ({
            ...user,
            isAdmin: !!user.isAdmin
        }));

        res.status(200).json(processedUsers);

    } catch (error) {
        console.error('Error fetching all users:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi lấy danh sách người dùng.' });
    }
};

exports.createUserByAdmin = async (req, res) => {
    const { username, password, email, firstName, lastName } = req.body;

    if (!username || !password || !email) {
        return res.status(400).json({ error: "Thiếu thông tin bắt buộc." });
    }

    try {
        // Mã hóa mật khẩu
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert vào bảng User (Trigger sẽ tự sinh User_ID)
        const sql = "INSERT INTO User (Username, Encrypted_password, Email, First_name, Last_name) VALUES (?, ?, ?, ?, ?)";
        await db.query(sql, [username, hashedPassword, email, firstName, lastName]);

        // Mặc định tạo Buyer cho user mới
        // Lấy ID vừa tạo (cần query lại vì ID sinh tự động)
        const [newUser] = await db.query("SELECT User_ID FROM User WHERE Username = ?", [username]);
        const userId = newUser[0].User_ID;

        // Tạo record Buyer mặc định
        await db.query("INSERT INTO Buyer (User_ID, Status) VALUES (?, 'Active')", [userId]);

        res.status(201).json({ message: "Tạo người dùng thành công!", userId });

    } catch (error) {
        console.error('Error creating user:', error);
        if (error.errno === 1062) return res.status(409).json({ error: "Username hoặc Email đã tồn tại." });
        res.status(500).json({ error: 'Lỗi server khi tạo user.' });
    }
};

exports.createUserByAdmin = async (req, res) => {
    const { username, password, email, firstName, lastName, role } = req.body;
    // role: Có thể là 'SuperAdmin', 'UserManager', v.v. hoặc rỗng (Buyer thường)

    if (!username || !password || !email) {
        return res.status(400).json({ error: "Thiếu thông tin bắt buộc (username, password, email)." });
    }

    let connection;
    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        let roleId = null;
        let authority = 1;

        // 1. Logic phân quyền (Role) - Kiểm tra quyền lực trước khi hash và insert
        if (role && role !== 'Buyer') {
            const [roleData] = await connection.query("SELECT Role_ID FROM Role WHERE Role_name = ?", [role]);
            
            if (roleData.length === 0) {
                await connection.rollback();
                return res.status(400).json({ error: `Role '${role}' không tồn tại trong hệ thống.` });
            }
            roleId = roleData[0].Role_ID;

            if (role === 'SuperAdmin') authority = 3;
            else if (role === 'SystemAdmin') authority = 2;

            // Kiểm tra phân cấp quyền: Người tạo phải có cấp bậc cao hơn vai trò muốn gán
            const [adminResult] = await connection.query(
                "SELECT CAST(IFNULL(Approval_authority, 0) AS UNSIGNED) AS requesterLevel FROM Administrator WHERE User_ID = ?",
                [req.user?.id]
            );
            const requesterLevel = adminResult[0]?.requesterLevel || 0;
            const isRequesterSuperAdmin = requesterLevel >= 3;

            if (!isRequesterSuperAdmin && authority >= requesterLevel) {
                await connection.rollback();
                return res.status(403).json({
                    error: "Bạn không có quyền tạo hoặc gán vai trò quản trị có cấp bậc bằng hoặc cao hơn cấp bậc của bạn."
                });
            }
        }

        // 2. Tạo User (Bảng User)
        const hashedPassword = await bcrypt.hash(password, 10);
        await connection.query(
            "INSERT INTO User (Username, Encrypted_password, Email, First_name, Last_name) VALUES (?, ?, ?, ?, ?)",
            [username, hashedPassword, email, firstName || '', lastName || '']
        );

        // 3. Lấy User_ID vừa tạo
        const [newUser] = await connection.query("SELECT User_ID FROM User WHERE Username = ?", [username]);
        const userId = newUser[0].User_ID;

        if (role && role !== 'Buyer') {
            // Insert vào bảng Administrator
            await connection.query(
                "INSERT INTO Administrator (User_ID, Role_No, Approval_authority) VALUES (?, ?, ?)",
                [userId, roleId, authority]
            );
        } else {
            // === TRƯỜNG HỢP TẠO BUYER THƯỜNG ===
            // Trigger trg_Buyer_Insert sẽ lo phần Cart_ID
            await connection.query("INSERT INTO Buyer (User_ID, Status) VALUES (?, 'Active')", [userId]);
        }

        // 4. COMMIT GIAO DỊCH
        await connection.commit();
        res.status(201).json({ message: `Tạo người dùng thành công với vai trò: ${role || 'Buyer'}!`, userId });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error creating user:', error);
        if (error.errno === 1062) return res.status(409).json({ error: "Username hoặc Email đã tồn tại." });
        res.status(500).json({ error: 'Lỗi server khi tạo user.' });
    } finally {
        if (connection) connection.release();
    }
};

exports.updateUserByAdmin = async (req, res) => {
    const userId = req.params.id;
    const { firstName, lastName, email, city, country, status } = req.body; // status là trạng thái Buyer (Active/Banned)

    try {
        // 1. Cập nhật bảng User
        const sqlUser = `UPDATE User SET First_name = ?, Last_name = ?, Email = ?, City = ?, Country = ? WHERE User_ID = ?`;
        await db.query(sqlUser, [firstName, lastName, email, city, country, userId]);

        // 2. Cập nhật trạng thái Buyer (Nếu có gửi lên)
        if (status) {
            await db.query("UPDATE Buyer SET Status = ? WHERE User_ID = ?", [status, userId]);
        }

        res.status(200).json({ message: "Cập nhật thông tin người dùng thành công!" });

    } catch (error) {
        console.error('Error updating user:', error);
        res.status(500).json({ error: 'Lỗi server khi cập nhật user.' });
    }
};

exports.deleteUserByAdmin = async (req, res) => {
    const userId = req.params.id;
    let connection;

    try {
        // 1. BẮT ĐẦU TRANSACTION
        connection = await db.getConnection();
        await connection.beginTransaction();

        console.log(`Starting deletion process for User: ${userId}`);

        // 2. LẤY THÔNG TIN CẦN THIẾT
        // 2.1. Lấy Cart_ID nếu user là Buyer
        const [buyerInfo] = await connection.query(
            "SELECT Cart_ID FROM Buyer WHERE User_ID = ?", 
            [userId]
        );
        const cartId = buyerInfo.length > 0 ? buyerInfo[0].Cart_ID : null;

        // 2.2. Lấy danh sách Wishlist_ID
        const [wishlists] = await connection.query(
            "SELECT Wishlist_ID FROM Wishlist WHERE Buyer_ID = ?", 
            [userId]
        );

        // 2.3. Lấy danh sách Order_ID
        const [orders] = await connection.query(
            "SELECT Order_ID FROM `Order` WHERE Buyer_ID = ?", 
            [userId]
        );

        console.log(`Found: Cart(${cartId}), Wishlists(${wishlists.length}), Orders(${orders.length})`);

        // 3. XÓA THEO THỨ TỰ PHÂN CẤP (CHILD → PARENT)

        // 3.1. XÓA BOOK_WISHLIST (con của Wishlist)
        if (wishlists.length > 0) {
            const wishlistIds = wishlists.map(w => w.Wishlist_ID);
            const placeholders = wishlistIds.map(() => '?').join(',');
            await connection.query(
                `DELETE FROM Book_Wishlist WHERE Wishlist_ID IN (${placeholders})`,
                wishlistIds
            );
            console.log(`Deleted Book_Wishlist for ${wishlistIds.length} wishlists`);
        }

        // 3.2. XÓA WISHLIST
        await connection.query("DELETE FROM Wishlist WHERE Buyer_ID = ?", [userId]);
        console.log(`Deleted Wishlist entries`);

        // 3.3. XÓA ORDER-RELATED TABLES (con của Order)
        if (orders.length > 0) {
            const orderIds = orders.map(o => o.Order_ID);
            const placeholders = orderIds.map(() => '?').join(',');

            // Order_Detail
            await connection.query(
                `DELETE FROM Order_Detail WHERE Order_ID IN (${placeholders})`,
                orderIds
            );

            // Order_Coupon
            await connection.query(
                `DELETE FROM Order_Coupon WHERE Order_ID IN (${placeholders})`,
                orderIds
            );

            // Order_Shipping
            await connection.query(
                `DELETE FROM Order_Shipping WHERE Order_ID IN (${placeholders})`,
                orderIds
            );

            // Order_Payment
            await connection.query(
                `DELETE FROM Order_Payment WHERE Order_ID IN (${placeholders})`,
                orderIds
            );

            console.log(`Deleted Order-related tables for ${orderIds.length} orders`);
        }

        // 3.4. XÓA ORDER
        await connection.query("DELETE FROM `Order` WHERE Buyer_ID = ?", [userId]);
        console.log(`Deleted Orders`);

        // 3.5. XÓA CART_ITEM (nếu có Cart_ID)
        if (cartId) {
            await connection.query("DELETE FROM Cart_Item WHERE Cart_ID = ?", [cartId]);
            console.log(`Deleted Cart_Item for Cart: ${cartId}`);
        }

        // 3.6. XÓA CÁC BẢNG KHÁC LIÊN QUAN ĐẾN BUYER
        await connection.query("DELETE FROM Review WHERE Buyer_ID = ?", [userId]);
        await connection.query("DELETE FROM Search_History WHERE Buyer_ID = ?", [userId]);
        await connection.query("DELETE FROM Browsing_History WHERE Buyer_ID = ?", [userId]);
        console.log(`Deleted Review, Search_History, Browsing_History`);

        // 3.7. XÓA BUYER
        await connection.query("DELETE FROM Buyer WHERE User_ID = ?", [userId]);
        console.log(`Deleted Buyer record`);

        // 3.8. XÓA ADMINISTRATOR (nếu có)
        await connection.query("DELETE FROM Administrator WHERE User_ID = ?", [userId]);
        console.log(`Deleted Administrator record (if exists)`);

        // 3.9. XÓA USER_PHONE
        await connection.query("DELETE FROM User_Phone WHERE User_ID = ?", [userId]);
        console.log(`Deleted User_Phone`);

        // 3.10. CUỐI CÙNG, XÓA USER
        const [result] = await connection.query("DELETE FROM User WHERE User_ID = ?", [userId]);

        if (result.affectedRows === 0) {
            await connection.rollback();
            return res.status(404).json({ error: "Không tìm thấy User để xóa." });
        }

        console.log(`Successfully deleted User: ${userId}`);

        // 4. COMMIT
        await connection.commit();
        res.status(200).json({ 
            message: "Xóa User và tất cả dữ liệu liên quan thành công!",
            userId: userId 
        });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error deleting user:', error);
        res.status(500).json({ 
            error: 'Lỗi xóa User nội bộ.',
            details: error.message 
        });
    } finally {
        if (connection) connection.release();
    }
};